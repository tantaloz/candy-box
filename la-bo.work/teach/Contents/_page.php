<?php
// Contents/pages/ の各画面の最初に読み込む。ログインを確認し、見出しと手順（Step1〜3）を表示する
require_once __DIR__ . '/../../../teachApp/config/config.php';
$app = new Tech\Controller\Teacher();
$app->requireLogin();

$page = basename($_SERVER['SCRIPT_NAME'], '.php');
foreach (require __DIR__ . '/_pages.php' as $group) {
    if (isset($group['pages'][$page])) {
        break;
    }
}
?>
<header class="pageHead">
    <h1><img src="<?= asset("assets/illust/{$group['icon']}.svg") ?>" alt=""><?= h($group['steps'] ? $group['name'] : ($group['pages'][$page][0] ?? $group['name'])) ?></h1>
    <?php if ($group['steps']) : ?>
        <nav class="steps" aria-label="手順">
            <?php foreach (array_keys($group['pages']) as $i => $name) : ?>
                <a href="#<?= $name ?>" <?= $name === $page ? 'aria-current="step"' : '' ?>><b><?= $i + 1 ?></b><?= h($group['pages'][$name][0]) ?></a>
            <?php endforeach; ?>
        </nav>
    <?php endif; ?>
</header>
