'use strict';
// コメントボード Step3: 一覧・表示
Teach.pages['board-show'] = root => {
    const view = root.querySelector('#boardView');
    if (!view) {
        return;
    }
    const $ = selector => root.querySelector(selector);
    const list = $('#postList');
    const channel = new BroadcastChannel('teach-board'); // 同じPCのプロジェクター画面にすぐ反映する
    const stamps = JSON.parse(list.dataset.stamps); // 名前 => [絵文字, 説明]
    let lastId = 0;
    let changes = 0;

    // 映すものを変える操作。終わったらプロジェクターの画面に知らせる
    async function change(action, params) {
        changes++;
        await Teach.api(action, params);
        changes++;
        channel.postMessage('changed');
    }

    function updateTotal() {
        const total = list.children.length;
        $('#postTotal').textContent = `${total}件（表示中 ${list.querySelectorAll(':checked').length}件）`;
        $('#noPosts').classList.toggle('hidden', total > 0);
    }

    function addPost(post) {
        const { id, name, body, time } = post;
        const clock = time.slice(-5);
        const li = document.createElement('li');
        li.post = post;
        li.innerHTML = `
            <div class="postMain">
                <label class="showPost"><input type="checkbox"> 映す</label>
                <div><p class="body"></p><small></small></div>
                <button type="button" class="round del" aria-label="この投稿を消す">×</button>
            </div>`;
        li.querySelector('small').textContent = name ? `${name}　${clock}` : clock;
        const checkbox = li.querySelector('input');
        checkbox.value = id;
        checkbox.addEventListener('change', async () => {
            updateTotal();
            checkbox.disabled = true;
            try {
                await change(checkbox.checked ? 'showPost' : 'hidePost', { post_id: id });
            } catch (error) {
                checkbox.checked = !checkbox.checked;
                updateTotal();
                alert(error.message);
            }
            checkbox.disabled = false;
        });
        Teach.onClick(li.querySelector('.del'), async () => {
            if (confirm('この投稿を消しますか？')) {
                await change('deletePost', { post_id: id });
                li.remove();
                updateTotal();
            }
        });
        addTools(li);
        list.append(li);
        lastId = Number(id);
    }

    // ---- 書き込み（スタンプ・先生の一言・下線）。映しているコメントの下に出す ----

    function addTools(li) {
        const { id, body, marks } = li.post;
        const bodyElement = li.querySelector('.body');
        const tools = document.createElement('div');
        tools.className = 'postTools';
        let saving = Promise.resolve();

        // 続けて押しても、押した順に保存する
        function save() {
            const params = { post_id: id, marks: structuredClone(marks) };
            saving = saving.then(() => change('markPost', params)).catch(error => alert(error.message));
        }

        for (const [key, [emoji, label]] of Object.entries(stamps)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'stamp';
            button.textContent = emoji;
            button.title = label;
            button.setAttribute('aria-label', label);
            button.setAttribute('aria-pressed', marks.stamps.includes(key));
            button.addEventListener('click', () => {
                marks.stamps = marks.stamps.includes(key) ? marks.stamps.filter(stamp => stamp !== key) : [...marks.stamps, key];
                button.setAttribute('aria-pressed', marks.stamps.includes(key));
                save();
            });
            tools.append(button);
        }

        const underline = document.createElement('button');
        underline.type = 'button';
        underline.className = 'btn sub small underline';
        underline.textContent = '下線';
        underline.addEventListener('pointerdown', e => e.preventDefault()); // 選んだ文字が外れないようにする
        underline.addEventListener('click', () => {
            if (selected?.body !== bodyElement) {
                Teach.toast('線を引きたい文字を，なぞって選んでから押してください');
                return;
            }
            // 重なる線は1本にまとめる
            const lines = [...marks.lines, [selected.start, selected.end]].sort((a, b) => a[0] - b[0]);
            marks.lines = lines.reduce((merged, [start, end]) => {
                const last = merged.at(-1);
                if (last && start <= last[1]) {
                    last[1] = Math.max(last[1], end);
                } else {
                    merged.push([start, end]);
                }
                return merged;
            }, []);
            getSelection().removeAllRanges();
            selected = null;
            Teach.showPostBody(bodyElement, body, marks.lines);
            save();
        });
        // 引いた線を押すと消える
        bodyElement.addEventListener('click', e => {
            const index = [...bodyElement.querySelectorAll('u')].indexOf(e.target);
            if (index >= 0 && getSelection().isCollapsed) {
                marks.lines.splice(index, 1);
                Teach.showPostBody(bodyElement, body, marks.lines);
                save();
            }
        });

        const note = document.createElement('input');
        note.type = 'text';
        note.maxLength = 100;
        note.placeholder = '先生の一言（Enterで映す）';
        note.setAttribute('aria-label', '先生の一言');
        note.value = marks.note;
        note.addEventListener('change', () => {
            marks.note = note.value.trim();
            save();
        });

        Teach.showPostBody(bodyElement, body, marks.lines);
        tools.append(underline, note);
        li.append(tools);
    }

    // なぞって選んだ文字の位置。タブレットではボタンを押した瞬間に選択が外れるので、少しの間覚えておく
    let selected = null;
    let forget;
    function rememberSelection() {
        if (!list.isConnected) {
            document.removeEventListener('selectionchange', rememberSelection);
            return;
        }
        const selection = getSelection();
        if (selection.isCollapsed) {
            clearTimeout(forget);
            forget = setTimeout(() => { selected = null; }, 500);
            return;
        }
        const range = selection.getRangeAt(0);
        const node = range.commonAncestorContainer;
        const body = (node.nodeType === Node.TEXT_NODE ? node.parentNode : node).closest('#postList .body');
        if (!body) {
            return;
        }
        clearTimeout(forget);
        const before = document.createRange();
        before.selectNodeContents(body);
        before.setEnd(range.startContainer, range.startOffset);
        const start = before.toString().length;
        selected = { body, start, end: start + range.toString().length };
    }
    document.addEventListener('selectionchange', rememberSelection);

    async function refresh() {
        const before = changes;
        const { board, posts, shown } = await Teach.api('boardPosts', { after: lastId });
        if (!list.isConnected) {
            return;
        }
        if (String(board?.id) !== view.dataset.id) { // 別の画面で、新しい募集を始めたか終了した
            Teach.open('board-show');
            return;
        }
        // 更新が重なっても、同じ投稿を2回並べない
        posts.filter(post => Number(post.id) > lastId).forEach(addPost);
        if (before === changes) { // 通信の間に印を変えたときは、古い内容で上書きしない
            const ids = shown.map(String);
            list.querySelectorAll('.showPost input').forEach(checkbox => {
                checkbox.checked = ids.includes(checkbox.value);
            });
        }
        updateTotal();
    }

    Teach.repeat(list, refresh, 5000);

    Teach.onClick($('#openScreen'), () => { Teach.openWindow('/teach/board/screen.php'); });
    Teach.onClick($('#showAll'), async () => {
        const last_id = lastId; // このあと届いた投稿を、読まないまま映さない
        if (confirm(`${list.children.length}件すべてを映します。内容は確認しましたか？`)) {
            await change('showAllPosts', { last_id });
            await refresh();
        }
    });
    // 映した画面を手元から動かす
    for (const [id, command] of [['#screenUp', 'up'], ['#screenDown', 'down'], ['#screenSmaller', 'smaller'], ['#screenLarger', 'larger']]) {
        $(id).addEventListener('click', () => channel.postMessage(command));
    }
    Teach.onClick($('#hideAll'), async () => {
        await change('hideAllPosts');
        await refresh();
    });
    // 授業の記録。最新の投稿まで含めて書き出す
    const title = $('h2').textContent;
    async function allPosts() {
        await refresh();
        if (list.children.length === 0) {
            throw new Error('まだ投稿がありません');
        }
        return [...list.children].map(li => li.post);
    }
    Teach.onClick($('#saveCsv'), async () => {
        const posts = await allPosts();
        Teach.saveCsv('コメント', [
            ['設問', '日時', '名前', 'コメント', 'スタンプ', '先生の一言'],
            ...posts.map(({ name, body, time, marks }) => [
                title, time, name ?? '（匿名）', body, marks.stamps.map(key => stamps[key][1]).join('・'), marks.note,
            ]),
        ]);
    });
    Teach.onClick($('#saveText'), async () => {
        const posts = await allPosts();
        const lines = posts.map(({ name, body, time, marks }) => `・${body.replaceAll('\n', '\n　')}${name ? `（${name}）` : ''}  ${time.slice(-5)}${marks.note ? `\n　→ 先生：${marks.note}` : ''}`);
        Teach.saveFile('コメント', 'txt', [title, `${posts[0].time.slice(0, 10)}　${posts.length}件`, '', ...lines, ''].join('\r\n').replaceAll(/\r?\n/g, '\r\n'));
    });

    Teach.onClick($('#endBoard'), async () => {
        if (confirm('募集を終了し，投稿をすべて消去します。元に戻せません。\n記録を残すときは，先にCSVかテキストで保存してください。')) {
            await change('endBoard');
            Teach.toast('投稿を消去しました');
            Teach.open('board-show');
        }
    });
};
