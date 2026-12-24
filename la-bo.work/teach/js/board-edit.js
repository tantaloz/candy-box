'use strict';
// コメントボード Step1: 設問の準備
Teach.pages['board-edit'] = (root, options) => {
    const $ = selector => root.querySelector(selector);
    const form = Teach.questionForm(root);
    const list = $('#questionList');
    const selected = () => list.querySelector(':checked');

    function showState() {
        const isEditing = selected() !== null;
        $('#formTitle').textContent = isEditing ? '設問を書き直す' : '新しい設問を作る';
        $('#useQuestion').classList.toggle('hidden', !isEditing);
        $('#newQuestion').classList.toggle('hidden', !isEditing);
        $('#msgCS').textContent = '';
    }

    list.addEventListener('change', showState);

    Teach.onClick($('#saveQuestion'), async () => {
        const { id } = await Teach.api('saveQuestion', { id: selected()?.value ?? 0, ...form.get() });
        Teach.toast('設問を保存しました');
        Teach.open('board-edit', { question: id });
    }, text => { $('#msgCS').textContent = text; });

    Teach.onClick($('#newQuestion'), () => { Teach.open('board-edit'); });

    // 書き直した内容を保存してから、募集の画面へ進む
    Teach.onClick($('#useQuestion'), async () => {
        const { id } = await Teach.api('saveQuestion', { id: selected().value, ...form.get() });
        Teach.open('board-run', { question: id });
    }, text => { $('#msgCS').textContent = text; });

    Teach.onClick(list, async e => {
        if (!e.target.classList.contains('del') || !confirm('この設問を削除しますか？')) {
            return;
        }
        const li = e.target.closest('li');
        const radio = li.querySelector('input');
        await Teach.api('deleteQuestion', { id: radio.value });
        if (radio.checked) { // 入力欄の文字は残し、新しい設問として扱う
            radio.checked = false;
            showState();
        }
        li.remove();
        Teach.toast('削除しました');
    });

    form.select(options.question);
    showState();
};
