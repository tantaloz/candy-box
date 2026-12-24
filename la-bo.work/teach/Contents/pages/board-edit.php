<?php
include __DIR__ . '/../_page.php';
$questions = (new Tech\Model\Board)->questions($app->userId());
$canDelete = true;
?>
<section class="card">
    <h2 id="formTitle">新しい設問を作る</h2>
    <?php include __DIR__ . '/../_question-form.php'; ?>
    <div class="buttons">
        <button type="button" class="btn main" id="saveQuestion">設問を保存</button>
        <button type="button" class="btn hidden" id="useQuestion">この設問で募集する</button>
        <button type="button" class="btn sub hidden" id="newQuestion">新しい設問を作る</button>
    </div>
    <p id="msgCS" class="message" role="status"></p>
</section>

<section class="card">
    <h2>保存した設問</h2>
    <p class="note">選ぶと，上の欄で書き直せます。</p>
    <?php include __DIR__ . '/../_questions.php'; ?>
</section>

<template class="guideText">授業で使う設問を，前もって作って保存できます。保存した設問は，何度でも使えます。<br><br>授業では<b>Step2</b>で設問を選んで募集を始めます。準備をせずに，<b>Step2</b>でその場で入力することもできます。</template>
