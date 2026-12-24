<?php
// config.php という名前でコピーし、接続情報を記入してください（config.php はGit管理外）

// エラーは画面に出さず、サーバーのログに記録する
ini_set('display_errors', 0);
ini_set('log_errors', 1);

define('DSN', 'mysql:host=localhost;dbname=TeachTools;charset=utf8mb4');
define('DB_USERNAME', 'CHANGE_ME');
define('DB_USERPASS', 'CHANGE_ME');

define('SITE_URL', 'https://' . $_SERVER['HTTP_HOST'] . '/teach');

require_once __DIR__ . '/../lib/bootstrap.php';
