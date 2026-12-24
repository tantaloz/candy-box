<?php
// モニター（プロジェクター）用の投票結果
require_once __DIR__ . '/../../../teachApp/config/config.php';
$app = new Tech\Controller\Teacher();
$app->requireLogin();
?>
<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>投票結果</title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/guest.css') ?>">
    <script src="<?= asset('js/common.js') ?>" defer></script>
    <script src="<?= asset('js/result-view.js') ?>" defer></script>
    <script src="<?= asset('js/result-window.js') ?>" defer></script>
</head>

<body>
    <main data-token="<?= h($_SESSION['token']) ?>">
        <?php include __DIR__ . '/../Contents/_result.php'; ?>
    </main>
</body>

</html>
