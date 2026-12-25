<?php
$path=rawurldecode(parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH) ?: '/');
if(preg_match('~^/(?:images|assets)/[a-zA-Z0-9_.-]+\.(?:css|js|svg|ttf|woff2|webp|jpg|png|txt|mp4)$~D',$path)&&is_file(__DIR__.'/public'.$path))return false;
require __DIR__.'/public/index.php';
