'use strict';
// コメントボード Step2: 募集
Teach.pages['board-run'] = (root, options) => {
    const $ = selector => root.querySelector(selector);
    const guestPage = `/teach/board/${document.getElementById('Menu').dataset.prefix}.php`;
    const current = $('#currentBoard');
    const form = Teach.questionForm(root);
    form.select(options.question); // Step1の「この設問で募集する」から来たとき

    if (current) {
        Teach.onClick($('#openBoard'), () => { Teach.openWindow(guestPage); });
        Teach.onClick($('#toggleBoard'), async () => {
            await Teach.api($('#toggleBoard').dataset.action);
            Teach.open('board-run');
        });
    }

    Teach.onClick($('#startBoard'), async () => {
        const question = form.get();
        const total = Number(current?.dataset.total ?? 0);
        if (total > 0 && !confirm(`今ある${total}件の投稿を消して，新しい設問で始めます。\n記録を残すときは，先に「一覧・表示」で保存してください。`)) {
            return;
        }
        const guestWindow = Teach.openWindow();
        try {
            await Teach.api('startBoard', question);
        } catch (error) {
            guestWindow.cancel();
            throw error;
        }
        guestWindow.go(guestPage);
        Teach.toast('募集を始めました');
        Teach.open('board-run');
    }, text => { $('#msgCS').textContent = text; });
};
