'use strict';
// 投票結果の表示。「フィードバック」の画面と、モニター用のウィンドウで共通
{
    // 選択肢の色。css/common.css の .letters と合わせている
    const COLORS = ['tomato', 'skyblue', 'goldenrod', 'green', 'purple', 'brown', 'gray'];
    let chart;

    // 最新の結果を取得して表示し、表示したクリッカーのIDを返す（なければ0）
    Teach.showResult = async root => {
        const { clicker, total, counts } = await Teach.api('voteResult', { table_id: Teach.store.get('votingId') ?? 0 });
        const $ = selector => root.querySelector(selector);
        $('#ClickerTitle').textContent = clicker?.title ?? '投票データがありません';
        $('#question').textContent = clicker?.question ?? '';
        $('#dataN').textContent = `（N = ${total}人）`;
        const scales = clicker?.scales ?? [];
        $('#scales').replaceChildren(...scales.map((scale, i) => {
            const row = document.createElement('tr');
            const percent = total > 0 ? Math.round(counts[i] / total * 1000) / 10 : 0;
            row.insertCell().append(Teach.letterBadge(i));
            row.insertCell().textContent = scale;
            row.insertCell().textContent = `${counts[i]}人 (${percent}%)`;
            return row;
        }));

        await Teach.loadChart();
        const canvas = $('#my_chart');
        chart?.destroy();
        chart = null;
        if (!canvas.isConnected) { // 読み込み中に別の画面へ移った
            return 0;
        }
        chart = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: scales.map((scale, i) => `${Teach.letter(i)}: ${scale}`),
                datasets: [{ data: counts, backgroundColor: COLORS }],
            },
            options: {
                cutout: '40%',
                responsive: true,
                maintainAspectRatio: false, // 高さは css/common.css の .chart で決める
                layout: { padding: 10 },
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            font: context => ({ size: Math.max(Math.round(context.chart.width / 64), 10), weight: 'bold' }),
                        },
                    },
                },
            },
        });
        return clicker?.table_id ?? 0;
    };
}
