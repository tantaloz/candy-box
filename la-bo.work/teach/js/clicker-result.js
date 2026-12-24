'use strict';
// クリッカー Step3: フィードバック
Teach.pages['clicker-result'] = root => {
    const RESULT_PAGE = '/teach/clicker/result.php';
    const guestPage = `/teach/clicker/${document.getElementById('Menu').dataset.prefix}.php`;
    const graph = root.querySelector('#graph');
    const message = root.querySelector('#msgTips');
    let tableId = 0;

    async function refresh() {
        tableId = await Teach.showResult(root);
        root.querySelector('.result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    Teach.openWindow(RESULT_PAGE);
    refresh().catch(error => alert(error.message));

    Teach.onClick(graph, async () => {
        Teach.openWindow(RESULT_PAGE);
        await refresh();
    });
    Teach.onClick(root.querySelector('#reloadResult'), refresh);

    // 再投票
    Teach.onClick(root.querySelector('#initData'), async () => {
        if (!tableId) {
            throw new Error('再投票できるクリッカーがありません。「別の質問」から始めてください');
        }
        if (!confirm('現在のクリッカーを初期化し，再投票を受け付けます。')) {
            return;
        }
        const guestWindow = Teach.openWindow();
        await Teach.api('startVoting', { table_id: tableId });
        Teach.store.set('votingId', tableId);
        guestWindow.go(guestPage);
        message.innerHTML = '再投票の受付を始めました。生徒の端末は，投票ページ下の「次の質問を読み込む（Reload）」を押すと投票できます。<br>途中経過は「この画面だけ更新」，投票が終わったら「モニターに最新のグラフを表示」を押してください。';
    });

    // 授業の記録
    Teach.onClick(root.querySelector('#saveCsv'), async () => {
        const { clicker, total, counts } = await Teach.api('voteResult', { table_id: tableId });
        if (!clicker) {
            throw new Error('投票データがありません');
        }
        Teach.saveCsv('クリッカー', [
            ['タイトル', '質問', '選択肢', '人数', '割合(%)'],
            ...clicker.scales.map((scale, i) => [
                clicker.title,
                clicker.question,
                `${Teach.letter(i)}: ${scale}`,
                counts[i],
                total > 0 ? Math.round(counts[i] / total * 1000) / 10 : 0,
            ]),
        ]);
    });

    // 終了
    Teach.onClick(root.querySelector('#endClicker'), async () => {
        if (!confirm('回答データを消去します。')) {
            return;
        }
        await Teach.api('deleteVotes');
        Teach.store.clear();
        message.textContent = '';
        await refresh();
        Teach.toast('回答データを消去しました');
    });
};
