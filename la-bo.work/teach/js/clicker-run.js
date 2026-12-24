'use strict';
// クリッカー Step2: 実行
Teach.pages['clicker-run'] = root => {
    const $ = selector => root.querySelector(selector);
    const main = $('#runMain');
    const form = Teach.clickerForm(root);
    const list = $('#clickerList');
    const start = $('#Cstep1');
    const stop = $('#Cstop2');
    const guestPage = `/teach/clicker/${document.getElementById('Menu').dataset.prefix}.php`;
    let savedId = 0; // 保存済みで、これから投票を始めるクリッカー

    // ---- 投票の状態（idle: 開始前, running: 受付中, stopped: 停止中） ----

    let state;
    let votingId = Number(main.dataset.votingId) || Number(Teach.store.get('votingId'));

    function setState(next) {
        state = next;
        stop.textContent = state === 'stopped' ? '投票再開' : '投票停止';
        stop.classList.toggle('main', state === 'stopped');
    }

    if (Number(main.dataset.votingId)) {
        setState('running');
    } else {
        setState(main.dataset.hasVotes === '1' && votingId ? 'stopped' : 'idle');
    }

    // 一度始めたら、別のクリッカーを選ぶか設定に戻るまで、押し間違いで投票が消えないようにする
    function setStartable(startable) {
        start.disabled = !startable;
    }

    // ---- タブ ----

    const sections = ['ctWindow', 'preview', 'controller'];

    function showTab(name) {
        root.querySelectorAll('[data-tab]').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === name));
        sections.forEach(id => $(`#${id}`).classList.toggle('hidden', id !== name));
        $('#runClicker').classList.toggle('hidden', name === 'controller');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // 入力内容を保存し、プレビューと実行の画面に表示する
    async function save() {
        savedId = await form.save();
        const { title, question, scales } = form.get();
        $('#Ctitle').textContent = title;
        $('#titleR').textContent = title;
        $('#Cquestion').textContent = question;
        $('#questionR').textContent = question;
        $('#CScale').replaceChildren(...scales.map((scale, i) => {
            const li = document.createElement('li');
            li.innerHTML = '<button type="button" class="choice"></button>';
            li.firstChild.append(Teach.letterBadge(i), scale);
            return li;
        }));
        $('#scaleR').replaceChildren(...scales.map((scale, i) => {
            const li = document.createElement('li');
            li.append(Teach.letterBadge(i), scale);
            return li;
        }));
    }

    async function openTab(name) {
        if (name !== 'ctWindow') {
            await save();
        } else {
            setStartable(true);
        }
        showTab(name);
        if (name === 'controller') {
            Teach.guide('<ol><li><b>投票開始</b>を選択すると，クリッカーが起動します。</li><li>モニター用のウインドウが開くので，プロジェクター等に映して使用してください。</li><li>回答者はQRコードを読むか，クリッカーURLにリンクして投票します。</li></ol>');
        }
    }

    root.querySelectorAll('[data-tab]').forEach(tab => {
        Teach.onClick(tab, () => openTab(tab.dataset.tab));
    });
    Teach.onClick($('#goPreview'), () => openTab('preview'));
    Teach.onClick($('#goRun'), () => openTab('controller'));

    // プレビューで選択肢を押したときの見え方
    $('#CScale').addEventListener('click', e => {
        const selected = e.target.closest('.choice');
        if (selected) {
            root.querySelectorAll('.choice').forEach(button => button.classList.toggle('selected', button === selected));
        }
    });

    // ---- 投票の開始・停止・集計 ----

    async function startVoting(guestWindow) {
        try {
            await Teach.api('startVoting', { table_id: savedId });
        } catch (error) {
            guestWindow.cancel();
            throw error;
        }
        guestWindow.go(guestPage);
        votingId = savedId;
        Teach.store.set('votingId', votingId);
        setState('running');
        setStartable(false);
        Teach.toast('投票を開始しました');
        await showCounts();
    }

    Teach.onClick(start, () => startVoting(Teach.openWindow()));

    Teach.onClick($('#runClicker'), async () => {
        const error = form.error();
        if (error) {
            throw new Error(error);
        }
        const guestWindow = Teach.openWindow();
        try {
            await openTab('controller');
        } catch (e) {
            guestWindow.cancel();
            throw e;
        }
        await startVoting(guestWindow);
    });

    Teach.onClick(stop, async () => {
        if (state === 'idle') {
            alert('投票はまだ開始されていません');
            return;
        }
        if (state === 'running') {
            if (!confirm('投票を停止しますか？')) {
                return;
            }
            await Teach.api('stopVoting');
            Teach.store.set('votingId', votingId);
            setState('stopped');
            Teach.guide('投票ページは停止しました。これ以降回答ページは，停止画面になります。<br><br>再開する場合，<b>投票再開</b>を押してください。');
        } else {
            if (!confirm('投票を再開しますか？')) {
                return;
            }
            await Teach.api('resumeVoting', { table_id: votingId });
            setState('running');
            Teach.guide('再開しました。<br><br>停止画面になっている端末は，<b>もう一度読み込む（Reload）</b>を押すと投票できます。');
        }
        await showCounts();
    });

    async function showCounts() {
        const { clicker, total, counts } = await Teach.api('voteResult', { table_id: votingId });
        $('#NT').textContent = `${total}人`;
        const size = clicker?.scales.length ?? 7; // 使っていない選択肢は出さない
        for (let i = 0; i < 7; i++) {
            $(`#N${i + 1}`).textContent = `${counts[i] ?? 0}人`;
            $(`#N${i + 1}`).parentNode.classList.toggle('hidden', i >= size);
        }
    }
    Teach.onClick($('#clickerNow'), showCounts);

    // ---- 登録済みのクリッカーを選ぶ ----

    list.addEventListener('change', async e => {
        try {
            form.set(await Teach.api('getClicker', { table_id: e.target.value }));
            setStartable(true);
        } catch (error) {
            alert(error.message);
        }
    });
    $('#direct').addEventListener('change', () => form.clear());

    const filter = $('#filterGroups');
    function applyFilter() {
        list.querySelectorAll('li').forEach(li => {
            li.classList.toggle('hidden', filter.value !== '' && li.dataset.group !== filter.value);
        });
    }
    filter.addEventListener('change', () => {
        sessionStorage.setItem('teach.filter', filter.value);
        applyFilter();
    });
    filter.value = sessionStorage.getItem('teach.filter') ?? '';
    if (filter.selectedIndex < 0) { // 覚えていたグループがなくなったとき
        filter.value = '';
    }
    applyFilter();

    $('#editGroups').addEventListener('click', e => {
        e.preventDefault();
        Teach.open('clicker-edit', { editGroups: true });
    });
};
