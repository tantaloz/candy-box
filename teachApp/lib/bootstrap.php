<?php
// 全ページ共通の初期化。config.php から読み込む

require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/../config/autoload.php';

ini_set('session.use_strict_mode', '1');
session_set_cookie_params([
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']),
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
// 読み込み元をこのサイトに限る（外部CDNは使わない）。ほかのサイトの中に埋め込んで表示することもできない
header("Content-Security-Policy: default-src 'self'; object-src 'none'; frame-ancestors 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'self'; form-action 'self'");
