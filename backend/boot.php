<?php
declare(strict_types=1);
require_once __DIR__.'/seed.php';
date_default_timezone_set('Asia/Tehran');
define('ROOT',dirname(__DIR__));
define('DATA',getenv('TPP_HOME') ?: ROOT.'/storage');
const STATES = ['new','review','quoted','done','closed'];
const ART = ['white','ribbed','cylinder','candle','flame','color','spot','e14','e27','gauge','metal','parts','factory','assembly'];

function numbers(string $s):string {
    return str_replace(preg_split('//u','۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩',-1,PREG_SPLIT_NO_EMPTY),str_split('01234567890123456789'),$s);
}
function encode(mixed $value):string {
    return json_encode($value,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
}
function db():PDO {
    static $db;
    if($db) return $db;
    foreach([DATA,DATA.'/sessions',DATA.'/files'] as $dir) {
        if(!is_dir($dir) && !mkdir($dir,0700,true) && !is_dir($dir)) throw new RuntimeException('Storage unavailable');
    }
    $db = new PDO('sqlite:'.DATA.'/tpp.sqlite',null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
    $db->exec('PRAGMA busy_timeout=5000');
    if($db->query('PRAGMA user_version')->fetchColumn() == 0){
        $db->exec('BEGIN IMMEDIATE');
        try {
            if($db->query('PRAGMA user_version')->fetchColumn()==0){
                $db->exec("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, hash TEXT, version INTEGER DEFAULT 1);
                    CREATE TABLE content(id INTEGER PRIMARY KEY, kind TEXT, slug TEXT, data TEXT, active INTEGER, changed TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(kind,slug));
                    CREATE TABLE leads(id INTEGER PRIMARY KEY, code TEXT UNIQUE, kind TEXT, phone TEXT, name TEXT, items TEXT, description TEXT, attachment TEXT, status TEXT DEFAULT 'new', reply TEXT DEFAULT '', note TEXT DEFAULT '', created TEXT DEFAULT CURRENT_TIMESTAMP, changed TEXT DEFAULT CURRENT_TIMESTAMP);
                    CREATE INDEX lead_status ON leads(status,created);
                    CREATE TABLE uploads(id TEXT PRIMARY KEY, type TEXT, name TEXT, private INTEGER);
                    CREATE TABLE throttle(k TEXT PRIMARY KEY, hits INTEGER, expires INTEGER);
                    PRAGMA user_version=1;");
                $all=initial_data();
                $stmt=$db->prepare('INSERT INTO content(kind,slug,data,active) VALUES(?,?,?,?)');
                $stmt->execute(['settings','main',encode($all['settings']),1]);
                foreach(['products','posts'] as $kind) foreach($all[$kind] as $entry) $stmt->execute([$kind,$entry['slug'],encode($entry),1]);
            }
            $db->exec('COMMIT');
        } catch(Throwable $e){$db->exec('ROLLBACK');throw $e;}
    }
    return $db;
}
function query(string $sql,array $params=[]):PDOStatement {
    $q=db()->prepare($sql);
    $q->execute($params);
    return $q;
}
function row(string $sql,array $params=[]):array|false {return query($sql,$params)->fetch();}
function listing(string $kind,bool $hidden=false):array {
    $res=query("SELECT * FROM content WHERE kind=?".($hidden?'':' AND active=1')." ORDER BY id",[$kind]);
    $list=[];
    foreach($res as $record) $list[]=array_merge(json_decode($record['data'],true),['id'=>(int)$record['id'],'active'=>(bool)$record['active'],'updated'=>$record['changed']]);
    return $list;
}
function store():array {
    return ['settings'=>listing('settings')[0],'products'=>listing('products'),'posts'=>listing('posts')];
}
function startSession():void {
    db();
    session_save_path(DATA.'/sessions');
    session_name('tpp_sid');
    ini_set('session.use_strict_mode','1');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/','httponly'=>true,'secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off','samesite'=>'Lax']);
    session_start();
    $_SESSION['csrf']??=bin2hex(random_bytes(24));
}
function currentAdmin():bool {
    if(empty($_SESSION['admin']) || ($_SESSION['seen']??0)<time()-3600) return false;
    $user=row('SELECT version FROM users WHERE id=?',[$_SESSION['admin']]);
    if(!$user || $user['version']!==$_SESSION['version'])return false;
    $_SESSION['seen']=time();
    return true;
}
function respond(array $obj,int $code=200):never {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo encode($obj);
    exit;
}
function fail(string $msg,int $code=422):never {respond(['error'=>$msg],$code);}
function requiredAdmin():void { if(!currentAdmin()) fail('برای ادامه دوباره وارد پنل شوید.',401); }
function limit(string $operation,int $max,int $seconds):void {
    $k=hash('sha256',$operation.':'.($_SERVER['REMOTE_ADDR']??'local'));
    $now=time();
    query('DELETE FROM throttle WHERE expires <= ?',[$now]);
    query('INSERT INTO throttle(k,hits,expires) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET hits=hits+1',[$k,$now+$seconds]);
    if(row('SELECT hits FROM throttle WHERE k=?',[$k])['hits']>$max) fail('تعداد تلاش‌ها زیاد است. کمی بعد دوباره امتحان کنید.',429);
}
function field(array $data,string $key,int $max=150,bool $required=true):string {
    if(isset($data[$key])&&!is_string($data[$key])&&!is_numeric($data[$key])) fail('مقدار واردشده معتبر نیست.');
    $s=trim((string)($data[$key]??''));
    if($required && $s==='')fail('لطفاً قسمت‌های الزامی را تکمیل کنید.');
    if(mb_strlen($s)>$max || !mb_check_encoding($s,'UTF-8'))fail('طول یا قالب یکی از مقدارها معتبر نیست.');
    return $s;
}
function mobile(array $r):string {
    $s=preg_replace('/[\s-]/u','',numbers(field($r,'phone',25)));
    $s=preg_replace('/^(?:\+98|0098)/','0',$s);
    if(!preg_match('/^09[0-9]{9}$/D',$s))fail('شماره همراه ۱۱ رقمی وارد کنید.');
    return $s;
}
function upload(bool $private):?string {
    $file=$_FILES['file']??null;
    if(!$file || $file['error']===UPLOAD_ERR_NO_FILE) return null;
    if($file['error']!==UPLOAD_ERR_OK || $file['size']>5*1024*1024)fail('حداکثر حجم فایل ۵ مگابایت است.');
    $mime=(new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    $formats=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
    if($private)$formats['application/pdf']='pdf';
    if(!isset($formats[$mime]))fail('نوع فایل پشتیبانی نمی‌شود.');
    if(str_starts_with($mime,'image/')){
        $size=@getimagesize($file['tmp_name']);
        if(!$size || $size[0]*$size[1]>30000000 || $size['mime']!==$mime)fail('تصویر معتبر نیست یا ابعاد آن بیش از حد بزرگ است.');
    }
    $id=bin2hex(random_bytes(20));
    if(!move_uploaded_file($file['tmp_name'],DATA.'/files/'.$id))fail('ذخیره فایل انجام نشد.',500);
    try {query('INSERT INTO uploads VALUES(?,?,?,?)',[$id,$mime,'tpp-'.substr($id,0,8).'.'.$formats[$mime],(int)$private]);}
    catch(Throwable $e){unlink(DATA.'/files/'.$id);throw $e;}
    return $id;
}
function sendFile(string $id):never {
    $u=row('SELECT * FROM uploads WHERE id=?',[$id]);
    if(!$u || !is_file(DATA.'/files/'.$id))fail('فایل پیدا نشد.',404);
    if($u['private'])requiredAdmin();
    else header('Cache-Control: public, max-age=604800, immutable');
    header('Content-Type: '.$u['type']);
    header("Content-Security-Policy: default-src 'none'; sandbox");
    header('Content-Disposition: '.($u['private']?'attachment':'inline').'; filename="'.$u['name'].'"');
    readfile(DATA.'/files/'.$id);
    exit;
}
