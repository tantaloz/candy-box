<?php include __DIR__ . '/../_page.php'; ?>
<section class="card">
    <?php include __DIR__ . '/../_inventory-result.php'; ?>
    <p id="showReference" class="hidden"><label><input type="checkbox" checked> 比較する値を表示する</label></p>
    <div class="buttons">
        <button type="button" class="btn main" id="projectInventory">プロジェクターに映す</button>
        <button type="button" class="btn" id="reloadInventory">最新の結果に更新</button>
        <button type="button" class="btn sub" id="fullInventory">全画面で表示</button>
        <button type="button" class="btn sub" id="saveCsv">記録を保存（CSV）</button>
    </div>
    <details id="reference" class="hidden">
        <summary>比較する値を設定（先行研究の平均値など）</summary>
        <p class="note">質問グループ（下位因子）ごとに入力すると，グラフに重ねて表示します。空欄のグループは表示されません。逆転項目は，集計と同じく逆転後の得点で比べてください。</p>
        <label class="field">名前（グラフに表示）
            <input type="text" id="referenceLabel" maxlength="50" placeholder="先行研究の平均値">
        </label>
        <table id="referenceValues"></table>
        <div class="buttons">
            <button type="button" class="btn" id="saveReference">保存して表示</button>
            <button type="button" class="btn danger" id="clearReference">設定を消す</button>
        </div>
        <p id="msgCS" class="message" role="status"></p>
    </details>
</section>

<template class="guideText">
    <ol>
        <li>公開中のアンケートについて，回答者全員の平均点を質問グループごとに表示します。</li>
        <li>回答が増えたら<b>最新の結果に更新</b>を押してください。</li>
        <li>先行研究の平均値などを設定すると，グラフに重ねて比べられます。</li>
        <li><b>プロジェクターに映す</b>で，結果だけの窓を開きます。更新や比較する値の切り替えは，映した画面にも反映されます。</li>
    </ol>
</template>
