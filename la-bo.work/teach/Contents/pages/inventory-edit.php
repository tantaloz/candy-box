<?php
include __DIR__ . '/../_page.php';
$inventories = (new Tech\Model\Inventory)->findAll($app->userId());
?>
<section class="card excel">
    <span>Excelで作った質問も使えます</span>
    <label class="btn sub small">Excelファイルの読み込み<input type="file" id="InventoryRead" accept=".xlsx,.xls"></label>
    <a href="/teach/Contents/samples/A.L.Tools質問設定 .xlsx" download="A.L.Tools質問設定.xlsx">設定用ファイルをダウンロード</a>
</section>

<section class="card">
    <h2><span class="number">1</span>アンケートのタイトルを設定してください</h2>
    <p class="note">画面トップに表示されます。</p>
    <input type="text" id="inventoryTitle" placeholder="アンケートタイトルを入力" aria-label="アンケートタイトル">
    <details id="editInventoryMode">
        <summary>登録したアンケートの確認・編集</summary>
        <ul id="inventoryList" class="savedList"><?php foreach ($inventories as $row) : ?><li>
                <label><input type="radio" name="Cselect" value="<?= (int)$row['id'] ?>"> <span class="name"><?= e($row['title']) ?></span></label>
                <button type="button" class="round del" aria-label="削除">×</button>
            </li><?php endforeach; ?></ul>
        <p><button type="button" id="Apurge" class="btn danger small">アンケートを全消去する</button></p>
    </details>
</section>

<section class="card">
    <h2><span class="number">2</span>アンケートの教示文を登録</h2>
    <p class="note">画像や動画，音声は設定できません。</p>
    <textarea id="inventoryInstruction" placeholder="教示文を入力" aria-label="教示文"></textarea>
</section>

<section class="card">
    <h2><span class="number">3</span>選択肢のラベルを作成</h2>
    <div id="setAnchor" class="numbers" role="group" aria-label="選択肢の数">
        選択肢の数
        <?php for ($i = 2; $i <= 7; $i++) : ?>
            <label><input type="radio" name="anchorN" value="<?= $i ?>" <?= $i === 5 ? 'checked' : '' ?>><?= $i ?></label>
        <?php endfor; ?>
        <label><input type="checkbox" id="anchordef" checked>標準のラベルを使う</label>
    </div>
    <ul id="anchor" class="labelInputs"></ul>
</section>

<section class="card">
    <h2><span class="number">4</span>質問グループと質問を設定</h2>
    <p class="note">結果はグループ（下位因子）ごとに集計されます。「逆転」に印を付けた質問は，得点を逆にして集計します。</p>
    <div id="setFactor" class="numbers" role="group" aria-label="グループの数">
        グループの数
        <?php for ($i = 1; $i <= 7; $i++) : ?>
            <label><input type="radio" name="factorN" value="<?= $i ?>" <?= $i === 1 ? 'checked' : '' ?>><?= $i ?></label>
        <?php endfor; ?>
    </div>
    <ul id="factor"></ul>
    <div class="buttons">
        <button type="button" id="inventorySubmit" class="btn main">アンケート登録</button>
        <a href="#inventory-publish" id="toPage5" class="btn hidden">Step2へ進む</a>
    </div>
    <p id="msgCS" class="message" role="status"></p>
</section>

<template class="guideText">アンケートの事前準備を行います。<br><br>登録した内容は<b>Step2</b>で使用します。</template>
