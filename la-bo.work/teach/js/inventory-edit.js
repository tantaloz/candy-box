'use strict';
// アンケート Step1: 作成
Teach.pages['inventory-edit'] = root => {
    const $ = selector => root.querySelector(selector);
    const title = $('#inventoryTitle');
    const instruction = $('#inventoryInstruction');
    const list = $('#inventoryList');
    const useDefault = $('#anchordef');
    const message = $('#msgCS');

    const DEFAULT_ANCHORS = {
        2: ['いいえ', 'はい'],
        3: ['いいえ', 'どちらともいえない', 'はい'],
        4: ['まったく', 'あまり', 'すこし', 'とても'],
        5: ['まったく', 'あまり', 'どちらともいえない', 'すこし', 'とても'],
        6: ['まったく', 'あまり', 'ほとんど', 'すこし', 'かなり', 'ひじょうに'],
        7: ['まったく', 'あまり', 'ほとんど', 'どちらともいえない', 'すこし', 'かなり', '非常に'],
    };

    const checkedNumber = name => Number($(`input[name="${name}"]:checked`).value);
    const checkNumber = (name, value) => {
        $(`input[name="${name}"][value="${value}"]`).checked = true;
    };

    // ---- 選択肢のラベル ----

    function getAnchors() {
        return [...$('#anchor').querySelectorAll('input')].map(input => input.value);
    }

    function setAnchors(count, values) {
        checkNumber('anchorN', count);
        $('#anchor').replaceChildren(...Array.from({ length: count }, (_, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<b>${i + 1}</b> <input type="text" placeholder="ラベルを記入" aria-label="選択肢${i + 1}">`;
            li.querySelector('input').value = values[i] ?? '';
            return li;
        }));
    }

    $('#setAnchor').addEventListener('change', e => {
        const count = checkedNumber('anchorN');
        if (useDefault.checked) {
            setAnchors(count, DEFAULT_ANCHORS[count]);
        } else {
            setAnchors(count, e.target === useDefault ? [] : getAnchors());
        }
    });
    // ラベルを書き換えたら、選択肢の数を変えても入力を残す
    $('#anchor').addEventListener('input', () => {
        useDefault.checked = false;
    });

    // ---- 質問グループ [{ name, items: [{ text, reverse }] }] ----

    function createItem(item = { text: '', reverse: false }) {
        const li = document.createElement('li');
        li.innerHTML = `
            <input class="item" type="text" placeholder="質問文を記入" aria-label="質問文">
            <label class="reverse"><input type="checkbox"> 逆転</label>
            <button type="button" class="round plus" aria-label="下に質問を追加">＋</button>
            <button type="button" class="round minus" aria-label="質問を削除">－</button>`;
        li.querySelector('.item').value = item.text;
        li.querySelector('.reverse input').checked = item.reverse;
        return li;
    }

    function getGroups() {
        return [...root.querySelectorAll('.factorDiv')].map(group => ({
            name: group.querySelector('.factors').value.trim(),
            items: [...group.querySelectorAll('ol > li')].map(li => ({
                text: li.querySelector('.item').value.trim(),
                reverse: li.querySelector('.reverse input').checked,
            })),
        }));
    }

    function setGroups(count, groups) {
        checkNumber('factorN', count);
        $('#factor').replaceChildren(...Array.from({ length: count }, (_, i) => {
            const group = groups[i] ?? { name: `factor${i + 1}`, items: [] };
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="factorDiv">
                    <input type="text" class="factors" placeholder="グループ名を入力" aria-label="グループ名">
                    <ol id="factor${i}"></ol>
                </div>`;
            li.querySelector('.factors').value = group.name;
            li.querySelector('ol').append(...(group.items.length > 0 ? group.items : [undefined]).map(createItem));
            return li;
        }));
    }

    $('#setFactor').addEventListener('change', () => setGroups(checkedNumber('factorN'), getGroups()));

    $('#factor').addEventListener('click', e => {
        const li = e.target.closest('ol > li');
        if (e.target.classList.contains('plus')) {
            const added = createItem();
            li.after(added);
            added.querySelector('.item').focus();
        } else if (e.target.classList.contains('minus') && li.parentNode.children.length > 1) {
            li.remove();
        }
    });

    // ---- 登録・呼び出し・削除 ----

    function setInventory(inventory) {
        title.value = inventory.title;
        instruction.value = inventory.instruction;
        useDefault.checked = false;
        setAnchors(Math.min(Math.max(inventory.anchors.length, 2), 7), inventory.anchors);
        setGroups(Math.min(Math.max(inventory.groups.length, 1), 7), inventory.groups);
    }

    function selectItem(id, name) {
        let radio = list.querySelector(`input[value="${id}"]`);
        if (!radio) {
            const li = document.createElement('li');
            li.innerHTML = `
                <label><input type="radio" name="Cselect" value="${id}"> <span class="name"></span></label>
                <button type="button" class="round del" aria-label="削除">×</button>`;
            li.querySelector('.name').textContent = name;
            list.append(li);
            radio = li.querySelector('input');
        }
        radio.checked = true;
    }

    Teach.onClick($('#inventorySubmit'), async () => {
        const { inventory_id } = await Teach.api('saveInventory', {
            title: title.value,
            instruction: instruction.value,
            anchors: getAnchors(),
            groups: getGroups(),
        });
        selectItem(inventory_id, title.value.trim());
        message.textContent = '';
        Teach.toast('アンケートを登録しました');
        $('#toPage5').classList.remove('hidden');
    }, text => { message.textContent = text; });

    list.addEventListener('change', async e => {
        try {
            setInventory(await Teach.api('getInventory', { inventory_id: e.target.value }));
            message.replaceChildren();
        } catch (error) {
            alert(error.message);
        }
    });

    Teach.onClick(list, async e => {
        if (!e.target.classList.contains('del')) {
            return;
        }
        const li = e.target.closest('li');
        if (!confirm(`「${li.querySelector('.name').textContent}」を削除しますか？`)) {
            return;
        }
        await Teach.api('deleteInventory', { inventory_id: li.querySelector('input').value });
        li.remove();
    });

    Teach.onClick($('#Apurge'), async () => {
        if (!confirm('全てのアンケート設定を削除します')) {
            return;
        }
        await Teach.api('deleteAllInventories');
        list.replaceChildren();
    });

    // ---- Excelファイルの読み込み ----

    // 設定用ファイルの1枚目のシートを読み取る
    function parseSheet(rows) {
        const valuesOf = label => {
            const row = rows.find(row => row[0] === label);
            if (!row) {
                throw new Error(`「${label}」の行が見つかりません`);
            }
            return row.slice(1, 8).filter(value => value !== undefined && value !== '').map(String);
        };
        const questions = rows.filter(row => typeof row[0] === 'number' && row[1] !== undefined && row[1] !== '');
        return {
            title: valuesOf('タイトル')[0] ?? '',
            instruction: valuesOf('指示文')[0] ?? '',
            anchors: valuesOf('選択肢ラベル'),
            groups: valuesOf('グループ').map(name => ({
                name,
                items: questions
                    .filter(row => String(row[6]) === name)
                    .map(row => ({ text: String(row[1]), reverse: row[7] === 'Y' })),
            })),
        };
    }

    $('#InventoryRead').addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) {
            return;
        }
        try {
            await Teach.loadXlsx();
            const book = XLSX.read(await file.arrayBuffer(), { type: 'array' });
            setInventory(parseSheet(XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], { header: 1 })));
            message.textContent = '';
            Teach.toast('読み込みました。内容を確認して登録してください');
        } catch (error) {
            console.error(error);
            alert(`Excelファイルを読み込めませんでした。設定用ファイルの形式を確認してください。\n${error.message}`);
        }
        e.target.value = '';
    });

    setAnchors(5, DEFAULT_ANCHORS[5]);
    setGroups(1, []);
};
