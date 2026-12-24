<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= h($title) ?></title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/teacher.css') ?>">
</head>

<body>
    <header class="siteHeader">
        <a href="/teach/">
            <img src="<?= asset('assets/illust/candy.svg') ?>" alt="">
            <span><span class="siteName">Candy box</span><span class="tagline">~ for Active Learning Tools ~</span></span>
        </a>
        <?php if (!empty($hasPanels)) : ?>
            <button type="button" class="panelOpen hidden" id="open">メニュー</button>
            <button type="button" class="panelOpen hidden" id="vopen">案内・Candy Box</button>
        <?php endif; ?>
    </header>
