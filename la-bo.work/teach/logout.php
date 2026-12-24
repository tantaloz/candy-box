<?php

//ログアウト

require_once __DIR__ . '/../../teachApp/config/config.php';
$app = new Tech\Controller();

// 有効期限切れなどでトークンが合わないときは、何もせずトップへ戻す
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $app->hasValidToken()) {
    $_SESSION = [];
    setcookie(session_name(), '', ['expires' => time() - 86400] + array_diff_key(session_get_cookie_params(), ['lifetime' => 0]));
    session_destroy();
}
header('Location: ' . SITE_URL . '/');
