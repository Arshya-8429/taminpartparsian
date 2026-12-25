<?php
declare(strict_types=1);
require __DIR__.'/../backend/boot.php';
$path=urldecode(parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH) ?: '/');
$path=rtrim($path,'/') ?: '/';
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; base-uri 'self'; frame-ancestors 'none'; script-src 'self'; connect-src 'self'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; form-action 'self'");
set_exception_handler(static function(Throwable $e)use($path){
    error_log($e->getMessage());
    if(str_starts_with($path,'/api/'))fail('خطای داخلی، لطفاً دوباره امتحان کنید.',500);
    http_response_code(500);
    echo 'سرویس موقتاً در دسترس نیست.';
});
if(str_starts_with($path,'/api/')){
    require ROOT.'/backend/api.php';
    api($path);
}
function esc(string $text):string {return htmlspecialchars($text,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
$site=store();
$site['hasFilm']=is_file(__DIR__.'/assets/factory.mp4');
$s=$site['settings'];
$map=['/'=>$s['tagline'].' '.$s['accent'],'/catalog'=>'کاتالوگ محصولات','/wholesale'=>'استعلام قیمت عمده','/about'=>'درباره ما','/contact'=>'تماس با ما','/guides'=>'راهنمای انتخاب','/track'=>'پیگیری درخواست','/privacy'=>'حریم خصوصی','/admin'=>'پنل مدیریت'];
$desc=$s['heroText'];
foreach(['products'=>'product','posts'=>'guides'] as $list=>$prefix){
    foreach($site[$list] as $entry){
        $route='/'.$prefix.'/'.$entry['slug'];
        $map[$route]=$entry['title'];
        if($path===$route)$desc=mb_substr($entry['description']??$entry['body'],0,165);
    }
}
$host=$_SERVER['HTTP_HOST']??'localhost';
if(!preg_match('/^[a-z0-9.-]+(:\d{1,5})?$/iD',$host))$host='localhost';
$base=rtrim(getenv('TPP_URL') ?: ((!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off'?'https':'http').'://'.$host),'/');
if($path==='/robots.txt'){
    header('Content-Type: text/plain');
    echo "User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ".$base.'/sitemap.xml';
    exit;
}
if($path==='/sitemap.xml'){
    header('Content-Type: application/xml; charset=utf-8');
    echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach($map as $route=>$name)if(!in_array($route,['/admin','/track']))echo '<url><loc>'.esc($base.$route).'</loc></url>';
    echo '</urlset>';
    exit;
}
if(!isset($map[$path]))http_response_code(404);
$title=($map[$path]??'صفحه پیدا نشد').' | '.$s['name'];
$canonical=$base.$path;
$schema=['@context'=>'https://schema.org','@type'=>'Organization','name'=>$s['name'],'url'=>$base,'logo'=>$base.'/assets/mark.svg'];
if($s['phone'])$schema['telephone']=$s['phone'];
if($s['email'])$schema['email']=$s['email'];
$version=is_file(__DIR__.'/assets/bundle.js')?filemtime(__DIR__.'/assets/bundle.js'):0;
?>
<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?=esc($title)?></title>
<meta name="theme-color" content="#061735">
<meta name="description" content="<?=esc($desc)?>">
<link rel="canonical" href="<?=esc($canonical)?>">
<?php if(!isset($map[$path])||in_array($path,['/admin','/track'])): ?><meta name="robots" content="noindex"><?php endif;?>
<meta property="og:title" content="<?=esc($title)?>">
<meta property="og:locale" content="fa_IR">
<meta property="og:type" content="website">
<meta property="og:description" content="<?=esc($desc)?>">
<meta property="og:url" content="<?=esc($canonical)?>">
<meta property="og:image" content="<?=esc($base)?>/images/TPP-04-Promo.jpg">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/vazir-regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=<?=$version?>">
<script type="application/ld+json"><?=json_encode($schema,JSON_UNESCAPED_UNICODE | JSON_HEX_TAG)?></script>
</head>
<body>
<div id="root"><main class="loader"><img width="58" height="58" src="/assets/mark.svg" alt=""><h1><?=esc($title)?></h1><p><?=esc($desc)?></p><noscript>برای استفاده از امکانات سایت، جاوااسکریپت مرورگر را فعال کنید.</noscript></main></div>
<script id="data" type="application/json"><?=json_encode($site,JSON_UNESCAPED_UNICODE|JSON_HEX_TAG|JSON_HEX_AMP)?></script>
<script defer src="/assets/bundle.js?v=<?=$version?>"></script>
</body></html>
