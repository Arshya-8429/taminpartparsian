<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli') exit;
require_once __DIR__.'/../backend/boot.php';
db();
$mode=$argv[1]??'init';
if($mode==='backup'){
    $dest=DATA.'/backup-'.date('Ymd-His').'-'.bin2hex(random_bytes(3));
    mkdir($dest,0700);
    db()->exec('VACUUM INTO '.db()->quote($dest.'/tpp.sqlite'));
    mkdir($dest.'/files',0700);
    foreach(glob(DATA.'/files/*') as $f)if(!copy($f,$dest.'/files/'.basename($f)))throw new RuntimeException('copy failed');
    echo 'Backup: '.$dest.PHP_EOL;
    exit;
}
if(!in_array($mode,['init','reset']))exit("usage: php bin/admin.php init|reset|backup\n");
if($mode==='init'&&row('SELECT id FROM users WHERE username=?',['admin']))exit("Administrator already configured.\n");
$password=bin2hex(random_bytes(12));
query('INSERT INTO users(username,hash) VALUES(?,?) ON CONFLICT(username) DO UPDATE SET hash=excluded.hash, version=version+1',['admin',password_hash($password,PASSWORD_DEFAULT)]);
echo 'Username: admin'.PHP_EOL.'Password: '.$password.PHP_EOL;
