<?php
// プロジェクター用のアンケートの集計
require_once __DIR__ . '/../../../teachApp/config/config.php';
$app = new Tech\Controller\Teacher();
$app->requireLogin();
?>
<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>アンケートの集計</title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/guest.css') ?>">
    <script src="<?= asset('js/common.js') ?>" defer></script>
    <script src="<?= asset('js/inventory-chart.js') ?>" defer></script>
    <script src="<?= asset('js/inventory-view.js') ?>" defer></script>
    <script src="<?= asset('js/inventory-window.js') ?>" defer></script>
</head>

<body>
    <main data-token="<?= h($_SESSION['token']) ?>">
        <section class="card">
            <?php include __DIR__ . '/../Contents/_inventory-result.php'; ?>
        </section>
    </main>
</body>

</html>
