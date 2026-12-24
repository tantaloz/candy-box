'use strict';
// プロジェクターなどに映す別ウィンドウと、それを出す画面（ディスプレイ）の選択
{
    const $ = id => document.getElementById(id);
    const canChoose = 'getScreenDetails' in window; // ChromeとEdge
    let details = null; // つながっている画面の一覧。許可をもらうまでは null
    let opened = null; // 映しているウィンドウ

    // ---- 映す画面を選ぶ ----

    const keyOf = screen => [screen.label, screen.width, screen.height, screen.left, screen.top].join('|');
    const isHere = screen => screen === details.currentScreen;

    // 選んだ画面。選んでいないか外されているときは、操作していないほうの画面（プロジェクターなど）
    function target() {
        const screens = [...details?.screens ?? []];
        return screens.find(screen => keyOf(screen) === Teach.store.get('display'))
            ?? screens.filter(screen => !isHere(screen)).sort((a, b) => a.isPrimary - b.isPrimary)[0]
            ?? null;
    }

    function render() {
        const count = details?.screens.length ?? 0;
        $('chooseDisplay').classList.toggle('hidden', !canChoose || details !== null);
        $('displayHelp').textContent = !canChoose
            ? 'このブラウザでは画面を選べません。開いた窓を，映したい画面へ動かしてください（ChromeかEdgeなら選べます）。'
            : !details
                ? '一度選んでおくと，投票や結果の窓が自動でその画面に開きます。'
                : count < 2
                    ? 'つながっている画面は1つです。プロジェクターをつないでも増えないときは，Windowsなら Windowsキー＋P で「拡張」を選んでください。'
                    : '';
        $('displayList').replaceChildren(...(count < 2 ? [] : [...details.screens]).map((screen, i) => {
            const li = document.createElement('li');
            li.innerHTML = '<label><input type="radio" name="display"> <span></span></label>';
            li.querySelector('span').textContent
                = `${screen.label || `画面${i + 1}`}（${screen.width}×${screen.height}）${isHere(screen) ? '＝操作中の画面' : ''}`;
            const radio = li.querySelector('input');
            radio.checked = screen === target();
            radio.addEventListener('change', () => {
                Teach.store.set('display', keyOf(screen));
                if (opened && !opened.closed) {
                    place(opened);
                }
            });
            return li;
        }));
    }

    async function loadScreens() {
        details = await window.getScreenDetails();
        details.addEventListener('screenschange', render); // プロジェクターの抜き差し
        details.addEventListener('currentscreenchange', render);
        render();
    }

    Teach.onClick($('chooseDisplay'), loadScreens, () => {
        $('displayHelp').textContent = '許可されませんでした。アドレスバーの左のアイコンから「ウィンドウ管理」を許可すると選べます。';
    });
    render();
    if (canChoose) {
        // 前に許可をもらっていれば、たずねずに読み込む
        navigator.permissions.query({ name: 'window-management' })
            .then(permission => permission.state === 'granted' && loadScreens())
            .catch(console.warn);
    }

    // ---- 映すウィンドウ ----

    // 選んだ画面に出ていなければ動かす
    function place(win) {
        const screen = target();
        const x = win.screenX + win.outerWidth / 2 - (screen?.left ?? 0);
        const y = win.screenY + win.outerHeight / 2 - (screen?.top ?? 0);
        if (!screen || (x >= 0 && x < screen.width && y >= 0 && y < screen.height)) {
            return;
        }
        win.moveTo(screen.availLeft, screen.availTop);
        if (!isHere(screen)) {
            win.resizeTo(screen.availWidth, screen.availHeight);
        }
    }

    const pageOf = url => `/teach/display.php#${Date.now()}${url}`;

    // ウィンドウは1つを使い回す。
    // 通信を待ってから開くとブラウザに止められるため、先に開いておき、あとで表示先を決める
    Teach.openWindow = (url = '') => {
        const screen = target();
        const size = screen && !isHere(screen)
            ? `left=${screen.availLeft},top=${screen.availTop},width=${screen.availWidth},height=${screen.availHeight}`
            : 'width=900,height=600';
        const win = window.open(url && pageOf(url), 'newWindow', `popup,${size}`);
        opened = win;
        if (win) {
            // 開いた直後は動かせないことがあるので、少し後にも確かめる
            place(win);
            setTimeout(() => !win.closed && place(win), 300);
        }
        return {
            go(next) {
                if (win) {
                    win.location.href = pageOf(next);
                } else {
                    alert('ウィンドウを開けませんでした。ブラウザのポップアップの設定を確認してください');
                }
            },
            // 使わずに終わるとき。表示中の内容があれば残す
            cancel() {
                if (win && win.location.href === 'about:blank') {
                    win.close();
                }
            },
        };
    };

    function requireOpened() {
        if (!opened || opened.closed) {
            throw new Error('まだ何も映していません。投票や結果の窓を開いてから押してください');
        }
        return opened;
    }

    Teach.onClick($('displayFullscreen'), () => {
        // 全画面にするには利用者の操作が必要なので、ここで押したことを相手のウィンドウに引き継ぐ
        requireOpened().postMessage('fullscreen', { targetOrigin: location.origin, delegate: 'fullscreen' });
    });
    Teach.onClick($('displayClose'), () => requireOpened().close());
}
