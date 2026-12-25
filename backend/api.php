<?php
declare(strict_types=1);

function leadItems(array $data):array {
    $items=$data['items']??null;
    if(!is_array($items)||count($items)<1||count($items)>20)fail('بین یک تا ۲۰ ردیف انتخاب کنید.');
    $catalog=array_column(listing('products'),null,'id');
    $result=[];
    foreach($items as $item){
        if(!is_array($item))fail('ردیف درخواست نامعتبر است.');
        $p=$catalog[field($item,'id',10)]??null;
        if(!$p)fail('یکی از مدل‌ها دیگر موجود نیست. دوباره انتخاب کنید.');
        $qty=numbers(field($item,'qty',10));
        if(!preg_match('/^[1-9]\d{0,7}$/D',$qty))fail('تعداد معتبر برای هر قطعه وارد کنید.');
        $watts=numbers(field($item,'watts',4,false));
        if($p['watts']!=='' && !in_array($watts,explode('،',$p['watts']),true))fail('توان با مدل انتخاب‌شده سازگار نیست.');
        $result[]=['id'=>$p['id'],'sku'=>$p['sku'],'title'=>$p['title'],'watts'=>$p['watts']!==''?$watts:'','base'=>$p['base'],'qty'=>(int)$qty];
    }
    return $result;
}
function leads():array {
    $records=query("SELECT * FROM leads ORDER BY id DESC")->fetchAll();
    foreach($records as &$r)$r['items']=json_decode($r['items'],true);
    return $records;
}
function cleanContent(string $kind,array $d):array {
    if($kind==='settings'){
        $s=[];
        foreach(['name','phone','email','hours','address','aboutTitle','about','tagline','accent','heroText'] as $k){
            $s[$k]=field($d,$k,$k==='about'?3000:($k==='address'?450:180),!in_array($k,['phone','email','hours','address']));
        }
        if($s['email']!==''&&!filter_var($s['email'],FILTER_VALIDATE_EMAIL))fail('ایمیل اشتباه است.');
        if($s['phone']!==''&&!preg_match('/^[0-9+() -]{5,25}$/D',numbers($s['phone'])))fail('شماره تماس معتبر نیست.');
        if(!is_array($d['faq']??null)||count($d['faq'])>25)fail('فهرست پرسش‌ها نامعتبر است.');
        $s['faq']=[];
        foreach($d['faq'] as $f){
            if(!is_array($f))fail('قالب پرسش صحیح نیست.');
            $s['faq'][]=[field($f,'0',250),field($f,'1',1200)];
        }
        return $s;
    }
    $slug=field($d,'slug',80);
    if(!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D',$slug))fail('شناسهٔ نشانی باید شامل حروف کوچک انگلیسی، عدد یا خط تیره باشد.');
    $img=field($d,'image',100);
    if(!in_array($img,ART,true)&&!(preg_match('/^[a-f0-9]{40}$/D',$img)&&row('SELECT id FROM uploads WHERE id=? AND private=0',[$img])))fail('تصویر معتبر نیست.');
    $item=['slug'=>$slug,'title'=>field($d,'title'),'image'=>$img,'active'=>($d['active']??false)===true];
    if($kind==='products'){
        $w=preg_replace('/[\s,،]+/u','،',numbers(field($d,'watts',100,false)));
        if($w!==''&&!preg_match('/^[1-9][0-9]{0,3}(،[1-9][0-9]{0,3})*$/uD',$w))fail('توان‌ها را با ویرگول جدا کنید.');
        $item+=['family'=>field($d,'family',80),'watts'=>$w,'base'=>field($d,'base',30),'sku'=>field($d,'sku',40),'description'=>field($d,'description',4000)];
    } else $item+=['category'=>field($d,'category',80),'body'=>field($d,'body',30000)];
    return $item;
}
function api(string $path):never {
    header('Cache-Control: no-store');
    startSession();
    $method=$_SERVER['REQUEST_METHOD'];
    if($method==='GET'){
        if(preg_match('~^/api/files/([a-f0-9]{40})$~D',$path,$m))sendFile($m[1]);
        if($path==='/api/site')respond(store()+['csrf'=>$_SESSION['csrf'],'admin'=>currentAdmin()]);
        if($path==='/api/admin'){
            requiredAdmin();
            respond(['products'=>listing('products',true),'posts'=>listing('posts',true),'leads'=>leads(),'settings'=>listing('settings')[0]]);
        }
        fail('نشانی پیدا نشد.',404);
    }
    if($method!=='POST')fail('درخواست مجاز نیست.',405);
    if(!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']??''))fail('صفحه منقضی شده است. آن را تازه کنید.',403);
    if((int)($_SERVER['CONTENT_LENGTH']??0)>6*1024*1024)fail('حجم درخواست بیشتر از حد مجاز است.',413);
    try {
        $d=json_decode($_POST['payload']??file_get_contents('php://input'),true,20,JSON_THROW_ON_ERROR);
    } catch(JsonException $e){fail('قالب اطلاعات درخواست درست نیست.',400);}
    if(!is_array($d))fail('اطلاعات معتبر نیست.',400);
    if($path==='/api/login'){
        limit('login',10,600);
        $user=row('SELECT * FROM users WHERE username=?',[field($d,'username',70)]);
        if(!$user||!is_string($d['password']??null)||!password_verify($d['password'],$user['hash']))fail('نام کاربری یا رمز عبور صحیح نیست.',401);
        session_regenerate_id(true);
        $_SESSION=['csrf'=>bin2hex(random_bytes(24)),'admin'=>$user['id'],'version'=>$user['version'],'seen'=>time()];
        respond(['csrf'=>$_SESSION['csrf']]);
    }
    if($path==='/api/logout'){
        $_SESSION=['csrf'=>bin2hex(random_bytes(24))];
        session_regenerate_id(true);
        respond(['csrf'=>$_SESSION['csrf']]);
    }
    if($path==='/api/request'){
        limit('form',20,600);
        $kind=field($d,'kind',20);
        $name=field($d,'name',100);
        $phone=mobile($d);
        if(!in_array($kind,['quote','contact','callback','sample'],true)||!empty($d['website']))fail('درخواست معتبر نیست.');
        $items=$kind==='quote'?leadItems($d):[];
        $description=field($d,'description',3000,$kind==='contact');
        $code=strtoupper(bin2hex(random_bytes(5)));
        $file=upload(true);
        if($kind==='sample'&&!$file&&!$description)fail('عکس یا مشخصات نمونه را وارد کنید.');
        query('INSERT INTO leads(code,kind,phone,name,items,description,attachment) VALUES(?,?,?,?,?,?,?)',[$code,$kind,$phone,$name,encode($items),$description,$file]);
        respond(['code'=>$code],201);
    }
    if($path==='/api/track'){
        limit('track',30,600);
        $r=row('SELECT code,status,reply,created FROM leads WHERE code=? AND phone=?',[strtoupper(numbers(field($d,'code',25))),mobile($d)]);
        if(!$r)fail('درخواستی با این کد و شماره پیدا نشد.',404);
        respond($r);
    }
    requiredAdmin();
    if($path==='/api/admin/password'){
        $me=row('SELECT * FROM users WHERE id=?',[$_SESSION['admin']]);
        if(!is_string($d['old']??null)||!password_verify($d['old'],$me['hash']))fail('رمز فعلی صحیح نیست.');
        $password=$d['password']??'';
        if(!is_string($password)||mb_strlen($password)<12||strlen($password)>72)fail('رمز باید حداقل ۱۲ نویسه و حداکثر ۷۲ بایت باشد.');
        query('UPDATE users SET hash=?,version=version+1 WHERE id=?',[password_hash($password,PASSWORD_DEFAULT),$me['id']]);
        $_SESSION['version']++;
        session_regenerate_id(true);
        respond(['ok'=>true]);
    }
    if($path==='/api/admin/lead'){
        $id=(int)field($d,'id');
        if(!row('SELECT id FROM leads WHERE id=?',[$id]))fail('درخواست یافت نشد.',404);
        $state=field($d,'status',20);
        if(!in_array($state,STATES,true))fail('وضعیت معتبر نیست.');
        query('UPDATE leads SET status=?,reply=?,note=?,changed=CURRENT_TIMESTAMP WHERE id=?',[$state,field($d,'reply',3000,false),field($d,'note',3000,false),$id]);
        respond(['ok'=>true]);
    }
    if($path==='/api/admin/image'){
        $key=upload(false);
        if(!$key)fail('تصویری انتخاب کنید.');
        respond(['key'=>$key]);
    }
    if($path==='/api/admin/save'||$path==='/api/admin/delete'){
        $kind=field($d,'kind');
        if(!in_array($kind,['products','posts','settings'],true))fail('بخش نامعتبر است.');
        $id=(int)field($d,'id',12,false);
        if($id&&!row('SELECT id FROM content WHERE id=? AND kind=?',[$id,$kind]))fail('رکورد پیدا نشد.',404);
        if($path==='/api/admin/delete'){
            if(!$id||$kind==='settings')fail('حذف مجاز نیست.');
            query('DELETE FROM content WHERE id=?',[$id]);
            respond(['ok'=>true]);
        }
        $item=cleanContent($kind,$d);
        if($kind==='settings'){
            query("UPDATE content SET data=?,changed=CURRENT_TIMESTAMP WHERE kind='settings'",[encode($item)]);
            respond(['ok'=>true]);
        }
        if(row('SELECT id FROM content WHERE slug=? AND kind=? AND id<>?',[$item['slug'],$kind,$id]))fail('نشانی تکراری است.');
        $params=[$item['slug'],(int)$item['active'],encode($item),$kind];
        if($id)query('UPDATE content SET slug=?,active=?,data=?,kind=?,changed=CURRENT_TIMESTAMP WHERE id=?',[...$params,$id]);
        else query('INSERT INTO content(slug,active,data,kind) VALUES(?,?,?,?)',$params);
        respond(['ok'=>true]);
    }
    fail('نشانی پیدا نشد.',404);
}
