<?php

// 教員用トップ。中央の #content に Contents/pages/ の各画面を読み込む（js/shell.js）

require_once __DIR__ . '/../../teachApp/config/config.php';
$app = new Tech\Controller\Teacher();
$app->requireLogin();
$app->prepareGuestPages();

$title = '支援ツール';
$hasPanels = true;
$groups = require __DIR__ . '/Contents/_pages.php';
$apps = require __DIR__ . '/Contents/_apps.php';
$scripts = [
    'js/qr-maker.js',
    'js/common.js',
    'js/display.js',
    'js/clicker-form.js',
    'js/result-view.js',
    'js/clicker-edit.js',
    'js/clicker-run.js',
    'js/clicker-result.js',
    'js/inventory-edit.js',
    'js/inventory-publish.js',
    'js/inventory-chart.js',
    'js/inventory-view.js',
    'js/inventory-result.js',
    'js/board-form.js',
    'js/board-edit.js',
    'js/board-run.js',
    'js/board-post.js',
    'js/board-show.js',
    'js/launcher.js',
    'js/shell.js',
];

include __DIR__ . '/Contents/_header.php';
?>
    <div class="columns">
        <?php include __DIR__ . '/Contents/_menu.php'; ?>
        <main id="content"></main>
        <?php include __DIR__ . '/Contents/_view.php'; ?>
    </div>
<?php include __DIR__ . '/Contents/_footer.php';
