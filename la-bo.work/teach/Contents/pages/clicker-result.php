<?php include __DIR__ . '/../_page.php'; ?>
<?php include __DIR__ . '/../_result.php'; ?>
<div class="buttons">
    <button type="button" id="graph" class="btn main">モニターに最新のグラフを表示</button>
    <button type="button" id="reloadResult" class="btn sub">この画面だけ更新</button>
</div>
<p id="msgTips" class="message" role="status"></p>
<section class="card">
    <h2>次の操作</h2>
    <div class="buttons">
        <button type="button" id="initData" class="btn">同じ質問で再投票</button>
        <a href="#clicker-run" class="btn">別の質問</a>
        <button type="button" id="saveCsv" class="btn sub">記録を保存（CSV）</button>
        <button type="button" id="endClicker" class="btn danger">終了（回答を消去）</button>
    </div>
</section>

<template class="guideText">
    <ol>
        <li>モニタ用ウインドウにグラフを出力します。</li>
        <li>新しい結果を映すには<b>モニターに最新のグラフを表示</b>を押してください。</li>
        <li><b>同じ質問で再投票</b>か<b>別の質問</b>を押すと，次の投票に進めます。</li>
        <li><b>終了</b>を押すと，投票されたデータが削除されます。</li>
    </ol>
</template>
