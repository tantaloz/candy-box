'use strict';
// アンケート Step3: フィードバック。公開中のアンケートの、回答者全員の平均点をグラフにする
Teach.pages['inventory-result'] = root => {
    const $ = selector => root.querySelector(selector);
    const result = $('#inventoryResult');
    const full = $('#fullInventory');

    const showReference = $('#showReference input');
    let data; // 最後に取得した集計

    const channel = new BroadcastChannel('teach-inventory');

    async function refresh() {
        data = await Teach.api('inventoryResult');
        fillReference();
        await render();
    }

    async function render() {
        const { inventory, reference } = data;
        $('#reference').classList.toggle('hidden', !inventory);
        $('#showReference').classList.toggle('hidden', !reference);
        // 映している画面も同じ内容にする
        Teach.store.set('showReference', showReference.checked ? 1 : 0);
        channel.postMessage('changed');
        await Teach.showInventoryResult(root, data, showReference.checked);
    }

    // ---- 比較する値の設定 ----

    const inputs = () => [...$('#referenceValues').querySelectorAll('input')];

    // 保存されている値を入力欄に入れる
    function fillReference() {
        const { inventory, reference } = data;
        $('#referenceLabel').value = reference?.label ?? '';
        $('#referenceValues').replaceChildren(...(inventory?.groups ?? []).map((group, i) => {
            const row = document.createElement('tr');
            row.innerHTML = '<td></td><td><input type="number" min="0" step="0.01"></td>';
            row.cells[0].textContent = group.name;
            const input = row.querySelector('input');
            input.max = inventory.anchors.length;
            input.setAttribute('aria-label', `${group.name}の値`);
            input.value = reference?.values[i] ?? '';
            return row;
        }));
    }

    async function saveReference(values) {
        const { reference } = await Teach.api('saveReference', {
            inventory_id: data.inventory.inventory_id,
            label: $('#referenceLabel').value,
            values,
        });
        data.reference = reference;
        showReference.checked = true;
        fillReference();
        await render();
        $('#msgCS').textContent = '';
        Teach.toast(reference ? '保存しました' : '設定を消しました');
    }

    const showError = text => { $('#msgCS').textContent = text; };

    Teach.onClick($('#saveReference'), async () => {
        if (inputs().some(input => !input.validity.valid)) {
            throw new Error(`値は，0〜${data.inventory.anchors.length}の数字（小数第2位まで）で入力してください`);
        }
        await saveReference(inputs().map(input => (input.value === '' ? null : Number(input.value))));
    }, showError);

    Teach.onClick($('#clearReference'), async () => {
        if (confirm('比較する値の設定を消しますか？')) {
            await saveReference(inputs().map(() => null));
        }
    }, showError);

    showReference.addEventListener('change', () => render().catch(error => alert(error.message)));

    Teach.onClick($('#reloadInventory'), refresh);

    // 授業の記録
    Teach.onClick($('#saveCsv'), async () => {
        const { inventory, total, averages, reference } = await Teach.api('inventoryResult');
        if (!inventory) {
            throw new Error('公開中のアンケートがありません');
        }
        Teach.saveCsv('アンケート', [
            ['タイトル', '質問グループ', '全体の平均点', '満点', '回答者数', ...(reference ? [reference.label] : [])],
            ...inventory.groups.map(({ name }, i) => [
                inventory.title, name, averages[i], inventory.anchors.length, total,
                ...(reference ? [reference.values[i]] : []),
            ]),
        ]);
    });

    Teach.onClick($('#projectInventory'), () => { Teach.openWindow('/teach/inventory/result.php'); });
    if (document.fullscreenEnabled) {
        Teach.onClick(full, () => result.requestFullscreen());
    } else {
        full.remove();
    }
    refresh().catch(error => alert(error.message));
};
