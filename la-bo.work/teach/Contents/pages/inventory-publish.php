<?php
include __DIR__ . '/../_page.php';
$inventory = new Tech\Model\Inventory;
$inventories = $inventory->findAll($app->userId());
$published = $inventory->publishedId($app->prefix());
?>
<section class="card">
    <label class="field">アンケートを選択
        <select id="selectInventoryMenu">
            <option value="" disabled <?= $published ? '' : 'selected' ?>>アンケートを選択してください</option>
            <?php foreach ($inventories as $row) : ?>
                <option value="<?= (int)$row['id'] ?>" <?= (int)$row['id'] === $published ? 'selected' : '' ?>><?= e($row['title']) . '（' . e($row['modified']) . '）' ?></option>
            <?php endforeach; ?>
        </select>
    </label>
    <div class="buttons">
        <button type="button" class="btn main" id="runInventory">アンケートを公開する</button>
        <a href="#inventory-result" class="btn">結果のフィードバック</a>
        <button type="button" class="btn danger" id="resetInventory">集計データを削除</button>
    </div>
</section>

<section class="card">
    <h2>プレビュー</h2>
    <?php if ($published) : ?>
        <iframe id="ViewInventory" src="/teach/inventory/<?= h($app->prefix()) ?>.php" title="アンケートのプレビュー"></iframe>
    <?php else : ?>
        <p class="note">アンケートを選択すると，ここに表示されます。</p>
    <?php endif; ?>
</section>

<template class="guideText">
    <ol>
        <li>アンケートを選ぶと，回答用のページがその内容に切り替わります。</li>
        <li><b>アンケートを公開する</b>を押すと，QRコードのウインドウが開きます。プロジェクター等に映してください。</li>
        <li>回答は長く残りません。結果は授業の中で確認してください。</li>
    </ol>
</template>
