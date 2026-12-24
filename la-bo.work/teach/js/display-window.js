'use strict';
// 映すウィンドウの枠（display.php）。URLの # の後ろにある画面を中に表示する
{
    const frame = document.getElementById('frame');
    const full = document.getElementById('full');

    function show() {
        const path = location.hash.replace(/^#\d+/, ''); // 数字は、同じ画面をもう一度開いたときにも読み込み直すための印
        if (/^\/teach\/(clicker|inventory|board)\/\w+\.php$/.test(path)) {
            frame.contentWindow.location.replace(path);
        }
    }

    async function fullscreen() {
        try {
            await document.documentElement.requestFullscreen();
        } catch (e) { // 手元からの操作に対応していないブラウザ。このボタンを押してもらう
            console.warn(e);
            full.classList.replace('sub', 'main');
        }
    }

    frame.addEventListener('load', () => { document.title = frame.contentDocument?.title || document.title; });
    full.addEventListener('click', fullscreen);
    document.addEventListener('fullscreenchange', () => full.classList.toggle('hidden', !!document.fullscreenElement));
    window.addEventListener('hashchange', show);
    // 手元の画面の「全画面にする」（js/display.js）
    window.addEventListener('message', e => {
        if (e.origin === location.origin && e.data === 'fullscreen') {
            fullscreen();
        }
    });
    show();
}
