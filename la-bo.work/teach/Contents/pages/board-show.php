<?php
include __DIR__ . '/../_page.php';
$board = (new Tech\Model\Board)->find($app->prefix());
?>
<?php if (!$board) : ?>
    <section class="card">
        <p>まだ募集していません。</p>
        <div class="buttons"><a href="#board-run" class="btn main">コメントを募集する</a></div>
    </section>
<?php else : ?>
    <section class="card" id="boardView" data-id="<?= $board['id'] ?>">
        <div class="boardHead">
            <h2><?= h($board['title']) ?></h2>
            <span class="badge"><?= $board['named'] ? '記名' : '匿名' ?></span>
            <span id="postTotal" role="status"></span>
        </div>
        <div class="buttons">
            <button type="button" class="btn main" id="openScreen">プロジェクターの画面を開く</button>
            <button type="button" class="btn sub" id="showAll">全員分を映す</button>
            <button type="button" class="btn sub" id="hideAll">表示をすべて外す</button>
        </div>
        <div class="screenControl" role="group" aria-label="映した画面の操作">
            映した画面
            <button type="button" class="btn sub small" id="screenUp">▲ 上へ</button>
            <button type="button" class="btn sub small" id="screenDown">▼ 下へ</button>
            <button type="button" class="btn sub small" id="screenSmaller">文字を小さく</button>
            <button type="button" class="btn sub small" id="screenLarger">文字を大きく</button>
        </div>
        <p class="note" id="noPosts">まだ投稿がありません。届くと，ここに自動で表示されます。</p>
        <ul id="postList" class="postList" data-stamps="<?= h(json_encode(require __DIR__ . '/../_stamps.php')) ?>"></ul>
        <div class="buttons">
            <button type="button" class="btn sub small" id="saveCsv">記録を保存（CSV）</button>
            <button type="button" class="btn sub small" id="saveText">記録を保存（テキスト）</button>
            <button type="button" class="btn danger small" id="endBoard">終了（投稿をすべて消去）</button>
        </div>
    </section>
<?php endif; ?>

<template class="guideText">
    <ol>
        <li><b>プロジェクターの画面を開く</b>を押し，開いたウインドウをプロジェクター等に映してください。</li>
        <li>コメントに印を付けると映り，外すと消えます。印を付けた順に並びます。</li>
        <li>映したコメントには，スタンプや先生の一言，下線を付けられます。下線は，文字をなぞって選んでから<b>下線</b>を押します。引いた線を押すと消えます。</li>
        <li>画面に入りきらないときは<b>▼ 下へ</b>で送れます。</li>
        <li>この一覧は手元だけで見てください。映したくない投稿は×で消せます。</li>
        <li>投稿は7日で自動的に消えます。授業の記録には<b>記録を保存</b>を使ってください。</li>
    </ol>
</template>
