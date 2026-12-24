<?php // アンケートの集計。「フィードバック」の画面と、プロジェクター用の画面で共通（js/inventory-view.js） ?>
<div id="inventoryResult">
    <h2 id="resultTitle"></h2>
    <p id="resultInstruction"></p>
    <p id="resultTotal" role="status"></p>
    <div class="chart hidden"><canvas id="inventoryChart"></canvas></div>
    <table id="resultTable"></table>
</div>
