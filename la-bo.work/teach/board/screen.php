<?php
// コメントボードのプロジェクター用の画面。教員が選んだ投稿だけを映す
require_once __DIR__ . '/../../../teachApp/config/config.php';
$app = new Tech\Controller\Teacher();
$app->requireLogin();
?>
<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>コメントボード</title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/guest.css') ?>">
    <script src="<?= asset('js/common.js') ?>" defer></script>
    <script src="<?= asset('js/board-post.js') ?>" defer></script>
    <script src="<?= asset('js/board-screen.js') ?>" defer></script>
</head>

<body>
    <main class="screen" data-token="<?= h($_SESSION['token']) ?>">
        <h1 id="screenTitle"></h1>
        <div class="center hidden" id="screenEmpty">
            <img class="face" src="<?= asset('assets/illust/candy.svg') ?>" alt="">
            <p class="waiting">選ばれたコメントが，ここに表示されます</p>
        </div>
        <div id="screenPosts" class="screenPosts" data-stamps="<?= h(json_encode(require __DIR__ . '/../Contents/_stamps.php')) ?>"></div>
    </main>
</body>

</html>
