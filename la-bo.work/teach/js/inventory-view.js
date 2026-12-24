'use strict';
// アンケートの集計の表示。「フィードバック」の画面と、プロジェクター用の画面で共通
{
    const format = score => (typeof score === 'number' ? score.toFixed(2) : '-');

    // dataは api の inventoryResult。集計と比較する値を、グラフと表にする
    Teach.showInventoryResult = async (root, data, showReference) => {
        const $ = selector => root.querySelector(selector);
        const { inventory, total, averages, reference } = data;
        if (!inventory) {
            $('.chart').classList.add('hidden');
            $('#resultTitle').textContent = '公開中のアンケートがありません';
            $('#resultTotal').textContent = 'Step2でアンケートを選択してください。';
            return;
        }
        $('#resultTitle').textContent = inventory.title;
        $('#resultInstruction').textContent = inventory.instruction;
        $('#resultTotal').textContent = total > 0 ? `回答者数：${total}人` : 'まだ回答がありません';

        const max = inventory.anchors.length;
        const groups = inventory.groups.map(group => group.name);
        const datasets = [];
        if (total > 0) {
            datasets.push({ label: '全体の平均点', data: averages, color: 1 });
        }
        if (reference && showReference) {
            datasets.push({ label: reference.label, data: reference.values, color: 2 });
        }

        const table = $('#resultTable');
        table.replaceChildren();
        $('.chart').classList.toggle('hidden', datasets.length === 0);
        if (datasets.length === 0) {
            return;
        }
        const addRow = cells => {
            const row = table.insertRow();
            cells.forEach(cell => { row.insertCell().textContent = cell; });
        };
        addRow([`（${max}点満点）`, ...datasets.map(dataset => dataset.label)]);
        groups.forEach((name, i) => addRow([name, ...datasets.map(dataset => format(dataset.data[i]))]));

        await Teach.drawInventoryChart($('#inventoryChart'), {
            groups,
            max,
            datasets,
            options: { maintainAspectRatio: false },
        });
    };
}
