'use strict';
// アンケートの、質問グループごとの平均点のグラフ。回答者の画面と、教員の「フィードバック」で共通
{
    const COLORS = ['255, 99, 132', '54, 162, 235', '46, 139, 87'];
    let chart;

    // datasets: [{ label, data, color }]。colorは0: 赤, 1: 青, 2: 緑
    Teach.drawInventoryChart = async (canvas, { groups, max, datasets, options = {} }) => {
        await Teach.loadChart();
        chart?.destroy();
        chart = null;
        if (!canvas.isConnected) { // 読み込み中に別の画面へ移った
            return;
        }
        const isRadar = groups.length > 2; // 2グループ以下はレーダーにならないので棒グラフ
        const scale = { min: 0, max, ticks: { stepSize: 1 } };
        chart = new Chart(canvas, {
            type: isRadar ? 'radar' : 'bar',
            data: {
                labels: groups,
                datasets: datasets.map(({ label, data, color }) => ({
                    label,
                    data,
                    backgroundColor: `rgba(${COLORS[color]}, 0.2)`,
                    borderColor: `rgba(${COLORS[color]}, 1)`,
                    borderWidth: 1,
                })),
            },
            options: { ...options, scales: isRadar ? { r: scale } : { y: scale } },
        });
    };
}
