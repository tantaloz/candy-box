'use strict';
// クリッカー Step1: 準備
Teach.pages['clicker-edit'] = (root, options) => {
    const form = Teach.clickerForm(root);
    const list = root.querySelector('#clickerList');
    const message = root.querySelector('#msgCS');
    const editGroup = root.querySelector('#editGroup input');
    const idOf = element => element.closest('li').querySelector('input[type="radio"]').value;

    // 一覧の項目を選んだ状態にする。なければ追加する
    function selectItem(id, name) {
        let radio = list.querySelector(`input[type="radio"][value="${id}"]`);
        if (!radio) {
            const li = document.createElement('li');
            li.innerHTML = `
                <label><input type="radio" name="Cselect" value="${id}"> <span class="name"></span></label>
                <input type="text" class="GroupName" placeholder="グループ名" aria-label="グループ名">
                <button type="button" class="round del" aria-label="削除">×</button>`;
            li.querySelector('.name').textContent = name;
            li.querySelector('.GroupName').classList.toggle('hidden', !editGroup.checked);
            list.append(li);
            radio = li.querySelector('input[type="radio"]');
        }
        radio.checked = true;
    }

    Teach.onClick(root.querySelector('#clickerSubmit'), async () => {
        const id = await form.save();
        selectItem(id, form.get().title);
        message.textContent = '';
        Teach.toast('クリッカーを登録しました');
        root.querySelector('#toPage2').classList.remove('hidden');
    }, text => { message.textContent = text; });

    list.addEventListener('change', async e => {
        try {
            if (e.target.type === 'radio') {
                form.set(await Teach.api('getClicker', { table_id: e.target.value }));
            } else {
                await Teach.api('setGroup', { table_id: idOf(e.target), group: e.target.value });
                Teach.toast('グループを登録しました');
            }
        } catch (error) {
            alert(error.message);
        }
    });

    Teach.onClick(list, async e => {
        if (!e.target.classList.contains('del') || !confirm('削除しますか？')) {
            return;
        }
        await Teach.api('deleteClicker', { table_id: idOf(e.target) });
        e.target.closest('li').remove();
        Teach.toast('削除しました');
    });

    Teach.onClick(root.querySelector('#Cpurge'), async () => {
        if (!confirm('登録したクリッカーをすべて削除します。元に戻せません。')) {
            return;
        }
        await Teach.api('deleteAllClickers');
        list.replaceChildren();
        Teach.toast('すべて削除しました');
    });

    function showGroups() {
        list.querySelectorAll('.GroupName').forEach(group => group.classList.toggle('hidden', !editGroup.checked));
    }
    editGroup.addEventListener('change', showGroups);

    // Step2の「グループを設定する」から来たとき
    if (options.editGroups) {
        root.querySelector('#editClickerMode').open = true;
        editGroup.checked = true;
        showGroups();
    }
};
