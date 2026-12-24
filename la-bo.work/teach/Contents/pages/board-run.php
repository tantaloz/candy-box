<?php
include __DIR__ . '/../_page.php';
$model = new Tech\Model\Board;
$board = $model->find($app->prefix());
$questions = $model->questions($app->userId());
$canDelete = false;
?>
<?php if ($board) : ?>
    <section class="card" id="currentBoard" data-total="<?= $board['total'] ?>">
        <div class="boardHead">
            <h2><?= h($board['title']) ?></h2>
            <span class="badge <?= $board['is_open'] ? '' : 'closed' ?>"><?= $board['is_open'] ? '受付中' : '停止中' ?></span>
            <span class="badge"><?= $board['named'] ? '記名' : '匿名' ?></span>
            <span><?= $board['total'] ?>件の投稿</span>
        </div>
        <div class="buttons">
            <button type="button" class="btn main" id="openBoard">QRコードを映す</button>
            <button type="button" class="btn" id="toggleBoard" data-action="<?= $board['is_open'] ? 'stopBoard' : 'resumeBoard' ?>"><?= $board['is_open'] ? '受付を止める' : '受付を再開する' ?></button>
            <a href="#board-show" class="btn">一覧を見る</a>
        </div>
    </section>
<?php endif; ?>

<section class="card">
    <h2><?= $board ? '別の設問で始める' : 'コメントを募集する' ?></h2>
    <?php if ($questions) : ?>
        <p class="note">保存した設問から選ぶか，下の欄に入力してください。</p>
        <?php include __DIR__ . '/../_questions.php'; ?>
    <?php endif; ?>
    <?php include __DIR__ . '/../_question-form.php'; ?>
    <div class="buttons">
        <button type="button" class="btn <?= $board ? '' : 'main' ?>" id="startBoard">募集を始める</button>
    </div>
    <p id="msgCS" class="message" role="status"></p>
</section>

<template class="guideText">
    <ol>
        <li>設問を選ぶか入力して<b>募集を始める</b>を押すと，QRコードのウインドウが開きます。プロジェクター等に映してください。</li>
        <li>設問は<b>Step1</b>で前もって作っておけます。</li>
        <li>集まったコメントは<b>一覧・表示</b>で読めます。</li>
        <li>投稿は7日で自動的に消えます。</li>
    </ol>
</template>
