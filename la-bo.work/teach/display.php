<?php
// プロジェクターなどに映すウィンドウの枠。中身（投票ページ、結果など）は枠の中で切り替えるので、全画面のまま続けられる
require_once __DIR__ . '/../../teachApp/config/config.php';
$app = new Tech\Controller\Teacher();
$app->requireLogin();
?>
<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>表示用の画面</title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/guest.css') ?>">
    <script src="<?= asset('js/display-window.js') ?>" defer></script>
</head>

<body>
    <iframe class="displayFrame" id="frame" title="表示中の画面"></iframe>
    <button type="button" class="btn sub small displayFull" id="full">全画面表示</button>
</body>

</html>
