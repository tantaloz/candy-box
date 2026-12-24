<?php
include __DIR__ . '/../_page.php';
$clickers = (new Tech\Model\Clicker)->findAll($app->userId());
?>
<section class="card">
    <h2><span class="number">1</span>質問タイトルを設定してください</h2>
    <p class="note">画面トップに表示されます。作成したクリッカーは再利用できます。</p>
    <input type="text" id="title" placeholder="タイトルを入力" aria-label="タイトル">
    <details id="editClickerMode">
        <summary>登録したクリッカーの確認・編集・グループ分け</summary>
        <label id="editGroup"><input type="checkbox"> グループ分けして整理する</label>
        <ul id="clickerList" class="savedList"><?php foreach ($clickers as $row) : ?><li>
                <label><input type="radio" name="Cselect" value="<?= (int)$row['id'] ?>"> <span class="name"><?= e($row['clickername']) ?></span></label>
                <input type="text" class="GroupName hidden" placeholder="グループ名" aria-label="グループ名" value="<?= e($row['groupname']) ?>">
                <button type="button" class="round del" aria-label="削除">×</button>
            </li><?php endforeach; ?></ul>
        <p><button type="button" id="Cpurge" class="btn danger small">クリッカーを全消去する</button></p>
    </details>
</section>

<section class="card">
    <h2><span class="number">2</span>質問内容を登録してください</h2>
    <p class="note">起動時はタイトル下に表示されます。画像や動画，音声は設定できません。</p>
    <textarea id="clickerQ" placeholder="質問内容を入力" aria-label="質問内容"></textarea>
</section>

<section class="card">
    <h2><span class="number">3</span>選択肢のラベルを作成</h2>
    <?php include __DIR__ . '/../_choices.php'; ?>
    <div class="buttons">
        <button type="button" id="clickerSubmit" class="btn main">クリッカー登録</button>
        <a href="#clicker-run" id="toPage2" class="btn hidden">Step2へ進む</a>
    </div>
    <p id="msgCS" class="message" role="status"></p>
</section>

<template class="guideText">クリッカーの事前準備として，質問と選択肢を設定しサーバーに保存します。<br><br>準備をせずに授業で使う場合は，<b>Step2</b>から始めることもできます。</template>
