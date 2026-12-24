'use strict';
// コメントボードのプロジェクター画面。選ばれた投稿だけを映す
{
    const list = document.getElementById('screenPosts');
    const stamps = JSON.parse(list.dataset.stamps); // 名前 => [絵文字, 説明]
    let last = ''; // 前回の内容。変わったときだけ並べ直す
    const MIN_SIZE = 30; // 後ろの席からも読める大きさ。これで入りきらなければスクロールする
    let items = [];
    let zoom = 0; // 手元の画面で変えた分

    // 投稿を、いちばん短い列に順に入れて、すき間なく並べる
    function layout(size) {
        list.style.fontSize = `${size}px`;
        const count = Math.max(1, Math.min(items.length, Math.floor(list.clientWidth / (size * 11.6))));
        const columns = Array.from({ length: count }, () => document.createElement('div'));
        list.replaceChildren(...columns);
        items.forEach(item => {
            columns.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a)).append(item);
        });
    }

    // 画面に収まる、いちばん大きな文字にする
    function fit() {
        const top = scrollY;
        let size = 76;
        do {
            size -= 4;
            layout(size);
        } while (size - 4 >= MIN_SIZE && document.documentElement.scrollHeight > innerHeight);
        if (zoom !== 0) {
            zoom = Math.max(14 - size, zoom);
            layout(size + zoom);
        }
        scrollTo(0, top);
    }

    async function refresh() {
        const { title, posts } = await Teach.api('boardScreen');
        const next = JSON.stringify([title, posts]);
        if (next === last) {
            return;
        }
        last = next;
        document.getElementById('screenTitle').textContent = title;
        document.getElementById('screenEmpty').classList.toggle('hidden', posts.length > 0);
        items = posts.map(({ name, body, marks }, i) => {
            const item = document.createElement('article');
            item.className = `post post${i % 3}`;
            const text = document.createElement('p');
            Teach.showPostBody(text, body, marks.lines);
            item.append(text);
            if (name) {
                const small = document.createElement('small');
                small.textContent = name;
                item.append(small);
            }
            if (marks.note) {
                const note = document.createElement('p');
                note.className = 'teacherNote';
                note.textContent = marks.note;
                item.append(note);
            }
            if (marks.stamps.length > 0) {
                const row = document.createElement('p');
                row.className = 'stamps';
                row.textContent = marks.stamps.map(key => stamps[key][0]).join(' ');
                item.append(row);
            }
            return item;
        });
        fit();
    }

    Teach.repeat(list, refresh, 3000);
    // 手元の画面からの操作
    new BroadcastChannel('teach-board').addEventListener('message', ({ data }) => {
        if (data === 'up' || data === 'down') {
            scrollBy({ top: innerHeight * (data === 'up' ? -.7 : .7), behavior: 'smooth' });
        } else if (data === 'larger' || data === 'smaller') {
            zoom += data === 'larger' ? 4 : -4;
            fit();
        } else {
            refresh().catch(console.error);
        }
    });
    window.addEventListener('resize', fit);
}
