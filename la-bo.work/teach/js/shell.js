'use strict';
// 教員用トップの枠組み。メニュー、画面の切り替え、ログアウトなど
{
    const content = document.getElementById('content');
    const menu = document.getElementById('Menu');

    // ---- 画面の切り替え ----
    // URLの #画面名 に合わせて Contents/pages/画面名.php を読み込む。戻るボタンや再読み込みでも同じ画面になる

    let nextOptions = {};
    let loadCount = 0;

    async function load(name) {
        const count = ++loadCount;
        const options = nextOptions;
        nextOptions = {};
        try {
            const response = await fetch(`/teach/Contents/pages/${name}.php`);
            if (response.redirected) { // ログインの期限切れ
                location.href = '/teach/login.php';
                return;
            }
            if (!response.ok) {
                throw new Error(`${response.status} ${name}`);
            }
            const html = await response.text();
            if (count !== loadCount) { // 読み込み中に別の画面が選ばれた
                return;
            }
            content.innerHTML = html;
            Teach.guide(content.querySelector('.guideText')?.innerHTML ?? '');
            markCurrent(name);
            if (narrow.matches) {
                showMenu(false);
            }
            Teach.pages[name]?.(content, options);
            content.dataset.page = name;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
            console.error(e);
            alert('画面を読み込めませんでした。もう一度お試しください');
        }
    }

    function currentPage() {
        const name = location.hash.slice(1);
        return /^[a-z]+(-[a-z]+)*$/.test(name) ? name : 'home';
    }

    // 画面を開く。すでに開いている画面なら読み込み直す。optionsは開いた画面の処理に渡される
    Teach.open = (name, options = {}) => {
        nextOptions = options;
        if (currentPage() === name) {
            load(name);
        } else {
            location.hash = name;
        }
    };

    window.addEventListener('hashchange', () => load(currentPage()));

    // 表示中の画面のリンクをもう一度押したら、最新の内容に読み込み直す
    document.addEventListener('click', e => {
        const link = e.target.closest('a[href^="#"]');
        if (link && link.hash.length > 1 && link.hash === location.hash) {
            e.preventDefault();
            Teach.open(link.hash.slice(1));
        }
    });

    // ---- 左のメニューと右の案内 ----

    const narrow = matchMedia('(max-width: 750px)'); // css/teacher.css の「狭い画面」と合わせる

    // 開いている画面のリンクに印を付け、そのグループを開く
    function markCurrent(name) {
        menu.querySelectorAll('.menu a').forEach(link => {
            if (link.hash === `#${name}`) {
                link.setAttribute('aria-current', 'page');
                link.closest('details')?.setAttribute('open', '');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    // パネルを開くボタンと閉じるボタンを使えるようにする。開閉する関数を返す
    function setupPanel(panel, open, close) {
        const show = visible => {
            panel.classList.toggle('hidden', !visible);
            open.classList.toggle('hidden', visible);
        };
        open.addEventListener('click', () => show(true));
        close.addEventListener('click', () => show(false));
        return show;
    }
    const showMenu = setupPanel(menu, document.getElementById('open'), document.getElementById('close'));
    narrow.addEventListener('change', () => showMenu(!narrow.matches));
    setupPanel(document.getElementById('View'), document.getElementById('vopen'), document.getElementById('vclose'));

    // ---- 時計 ----

    const clock = document.getElementById('clock');
    function showTime() {
        clock.textContent = new Date().toLocaleString('ja-JP');
    }
    showTime();
    setInterval(showTime, 1000);

    // ---- 回答用URLのQRコード ----

    menu.querySelectorAll('.qrcode').forEach(async element => {
        const canvas = await Teach.drawQR(element, location.origin + element.dataset.url, element.dataset.kind);
        element.parentNode.querySelector('.download-link').href = canvas.toDataURL('image/png');
    });

    menu.querySelectorAll('.copyUrl').forEach(button => {
        Teach.onClick(button, async () => {
            await navigator.clipboard.writeText(location.origin + button.dataset.url);
            Teach.toast('URLをコピーしました');
        }, () => alert(`コピーできませんでした。\n${location.origin}${button.dataset.url}`));
    });

    // ---- ログアウト・登録解除 ----

    const logout = document.getElementById('logout');
    logout.addEventListener('submit', () => Teach.store.clear());

    Teach.onClick(document.getElementById('withdraw'), async () => {
        if (!confirm('あなたのユーザー登録を削除してよろしいですか？\nあなたに関する全ての情報がサーバーから破棄されます')) {
            return;
        }
        await Teach.api('withdraw');
        alert('ユーザー登録を解除しました');
        logout.requestSubmit();
    });

    load(currentPage());
}
