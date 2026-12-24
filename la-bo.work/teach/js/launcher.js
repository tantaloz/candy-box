'use strict';
// 右の列のCandy Box。アプリや登録したURLを、好きな順に並べて開く
// 項目は { app: 'timer' } か { name, url, color }。並び順のまま users.launcher に保存する
{
    const $ = id => document.getElementById(id);
    const root = $('launcher');
    const palette = $('palette');
    const form = $('addLink');
    const message = $('launcherMessage');
    const apps = JSON.parse(root.dataset.apps); // フォルダ名 => [絵文字, 名前, 色]
    let saved = JSON.parse(root.dataset.items);
    let editing = false;

    // 名前の1文字目。絵文字は複数の文字でできていることがあるので、見た目の1文字で数える
    function firstLetter(name) {
        return window.Intl?.Segmenter ? [...new Intl.Segmenter().segment(name)][0].segment : [...name][0];
    }

    // キャンディ1つ分の中身（色付きのアイコンと名前）
    function fillPaint(element, icon, name, color) {
        const blob = document.createElement('span');
        blob.className = `paint paint${color}`;
        blob.textContent = icon;
        const label = document.createElement('span');
        label.textContent = name;
        element.append(blob, label);
    }

    function createItem(item) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        const [icon, name, color] = item.app ? apps[item.app] : [firstLetter(item.name), item.name, item.color];
        link.href = item.app ? `https://la-bo.work/appTest/apps/${item.app}/index.html` : item.url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.draggable = false;
        fillPaint(link, icon, name, color);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'round';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `${name}を外す`);
        remove.addEventListener('click', () => {
            li.remove();
            refresh();
        });
        li.append(link, remove);
        li.item = item;
        return li;
    }

    const currentItems = () => [...palette.children].map(li => li.item);

    function show(items) {
        palette.replaceChildren(...items.map(createItem));
        refresh();
    }

    // Candy Boxの中身に合わせて、まだ置いていないアプリの一覧などを直す
    function refresh() {
        const items = currentItems();
        $('paletteEmpty').classList.toggle('hidden', items.length > 0);
        $('appShelf').replaceChildren(...Object.entries(apps)
            .filter(([slug]) => !items.some(item => item.app === slug))
            .map(([slug, app]) => {
                const li = document.createElement('li');
                const button = document.createElement('button');
                button.type = 'button';
                fillPaint(button, ...app);
                button.addEventListener('click', () => add({ app: slug }));
                li.append(button);
                return li;
            }));
    }

    function add(item) {
        palette.append(createItem(item));
        message.textContent = '';
        refresh();
    }

    function setEditing(value) {
        editing = value;
        root.classList.toggle('editing', editing);
        $('launcherEditor').classList.toggle('hidden', !editing);
        $('editLauncher').classList.toggle('hidden', editing);
        message.textContent = '';
    }

    $('editLauncher').addEventListener('click', () => setEditing(true));
    $('cancelLauncher').addEventListener('click', () => {
        show(saved);
        setEditing(false);
    });
    Teach.onClick($('saveLauncher'), async () => {
        const { items } = await Teach.api('saveLauncher', { items: currentItems() });
        saved = items;
        show(saved);
        setEditing(false);
        Teach.toast('Candy Boxを保存しました');
    }, text => { message.textContent = text; });

    form.addEventListener('submit', e => {
        e.preventDefault();
        const name = form.elements.name.value.trim();
        const input = form.elements.url.value.trim();
        const url = /^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`;
        if (name === '' || !/^https?:\/\//i.test(url) || !URL.canParse(url)) {
            message.textContent = '名前と，https:// で始まるURLを入力してください';
            return;
        }
        add({ name, url: new URL(url).href, color: Number(form.elements.color.value) });
        form.reset();
    });

    // ---- 並べ替え（編集中だけ） ----

    let dragged = null;

    palette.addEventListener('click', e => {
        if (editing && e.target.closest('a')) {
            e.preventDefault();
        }
    });
    palette.addEventListener('pointerdown', e => {
        if (editing && !e.target.closest('button')) {
            dragged = e.target.closest('li');
            dragged?.classList.add('dragging');
        }
    });
    document.addEventListener('pointermove', e => {
        const over = dragged && document.elementFromPoint(e.clientX, e.clientY)?.closest('#palette li');
        if (over && over !== dragged) {
            const isLater = dragged.compareDocumentPosition(over) & Node.DOCUMENT_POSITION_FOLLOWING;
            over[isLater ? 'after' : 'before'](dragged);
        }
    });
    for (const type of ['pointerup', 'pointercancel']) {
        document.addEventListener(type, () => {
            dragged?.classList.remove('dragging');
            dragged = null;
        });
    }
    // キーボードでは左右の矢印キーで動かす
    palette.addEventListener('keydown', e => {
        const li = editing && e.target.closest('a')?.parentNode;
        if (li && e.key === 'ArrowLeft') {
            li.previousElementSibling?.before(li);
        } else if (li && e.key === 'ArrowRight') {
            li.nextElementSibling?.after(li);
        } else {
            return;
        }
        e.preventDefault();
        e.target.focus();
    });

    show(saved);
}
