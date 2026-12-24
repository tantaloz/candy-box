'use strict';
// 各画面で共通の処理。画面ごとの処理は Teach.pages['画面名'] に登録し、shell.js が呼び出す
const Teach = {
    pages: {},

    // ---- サーバーとの通信 ----

    // api.php / guest-api.php の操作を実行する。失敗したときは、画面に出せるメッセージを持つErrorを投げる
    async send(url, params) {
        const body = new URLSearchParams();
        body.append('token', document.querySelector('[data-token]').dataset.token);
        for (const [key, value] of Object.entries(params)) {
            body.append(key, value !== null && typeof value === 'object' ? JSON.stringify(value) : value);
        }
        let response;
        let data;
        try {
            response = await fetch(url, { method: 'POST', body });
            data = await response.json();
        } catch (e) {
            console.error(e);
            throw new Error('通信できませんでした。接続を確認して、もう一度お試しください');
        }
        if (response.status === 401) {
            alert(data.message);
            location.href = '/teach/login.php';
        }
        if (!data.status) {
            throw new Error(data.message);
        }
        return data;
    },

    api(action, params = {}) {
        return Teach.send(`/teach/api.php?action=${action}`, params);
    },

    guestApi(action, params = {}) {
        return Teach.send(`/teach/guest-api.php?action=${action}`, params);
    },

    // ---- イベント ----

    // クリック時の処理を登録する。処理中の二度押しを防ぎ、失敗したらメッセージを出す
    onClick(element, handler, showError = message => alert(message)) {
        let busy = false;
        element.addEventListener('click', async e => {
            if (busy) {
                return;
            }
            busy = true;
            try {
                await handler(e);
            } catch (error) {
                if (error.constructor !== Error) { // 入力の誤りなどの案内ではなく、プログラムの異常
                    console.error(error);
                }
                showError(error.message);
            } finally {
                busy = false;
            }
        });
    },

    // ---- 画面 ----

    // 右上のMonitor欄の案内を変える。固定の文章だけに使い、入力された文字は渡さない。
    // 画面を開いたときの案内は、各画面の <template class="guideText"> に書く
    guide(html) {
        document.getElementById('guide').innerHTML = html;
    },

    // 画面の下に、短いお知らせをしばらく出す
    toast(text) {
        document.querySelector('.toast')?.remove();
        const toast = document.createElement('p');
        toast.className = 'toast';
        toast.setAttribute('role', 'status');
        toast.textContent = text;
        document.body.append(toast);
        setTimeout(() => toast.remove(), 3000);
    },

    // A, B, C … の丸い印
    letterBadge(index) {
        const badge = document.createElement('span');
        badge.className = 'letter';
        badge.textContent = Teach.letter(index);
        return badge;
    },

    // 選択肢の番号を文字にする（0 → A, 1 → B, …）
    letter: index => String.fromCharCode(65 + index),

    // 内容に合わせて入力欄の高さを広げる
    autoHeight(textarea) {
        const fit = () => {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        };
        textarea.addEventListener('input', fit);
        return fit;
    },

    // 画面が開いている間、一定の間隔で最新の内容を確認する。elementが画面から消えたら終わる。
    // ウィンドウが隠れている間は通信しない。失敗しても次の回でまた確認する
    async repeat(element, refresh, interval) {
        while (element.isConnected) {
            if (!document.hidden) {
                await refresh().catch(console.error);
            }
            await new Promise(resolve => setTimeout(resolve, interval));
        }
    },

    // 大きなライブラリは、必要になったときだけ読み込む
    loadScript(src) {
        Teach._scripts ??= {};
        Teach._scripts[src] ??= new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = () => {
                delete Teach._scripts[src];
                reject(new Error('必要なファイルを読み込めませんでした。もう一度お試しください'));
            };
            document.head.append(script);
        });
        return Teach._scripts[src];
    },

    loadChart() {
        return Teach.loadScript('/teach/assets/vendor/chart-4.4.2.min.js');
    },

    loadXlsx() {
        return Teach.loadScript('/teach/assets/vendor/xlsx-0.20.3.full.min.js');
    },

    // ---- 回答用URLのQRコード ----

    // 機能ごとに、色・模様・中央の絵で見分けられるようにする。
    // 模様（module）と四隅の形（eye）の種類は js/qr-maker.js の MODULE_SHAPES と EYE_SHAPES
    qrDesigns: {
        clicker: { module: 'rounded', eye: 'circle', fg: '#166534', accent: '#14532d' },
        inventory: { module: 'soft', eye: 'rounded', fg: '#8a3324', accent: '#6b2113' },
        board: { module: 'square', eye: 'leaf', fg: '#26358a', accent: '#000066' },
    },

    // elementの中にQRコードを描く。kindは qrDesigns の名前。画像として保存するためのcanvasを返す
    async drawQR(element, text, kind) {
        const { module, eye, fg, accent } = Teach.qrDesigns[kind];
        const size = 1024;
        const canvas = document.createElement('canvas');
        ICONS.blank = { d: '' }; // 中央を空けておき、あとで絵を置く
        const qr = QR.encode(text, 'H'); // 中央が隠れても読めるよう、誤り訂正は最高にする
        const options = { module, eye, icon: 'blank', margin: 4 };
        const scene = buildScene(qr, options);
        renderToCanvas(canvas, scene, size, { fg, accent, bg: '#ffffff' });
        element.replaceChildren(canvas);

        const icon = new Image();
        icon.src = `/teach/assets/illust/qr-${kind}.svg`;
        try {
            await icon.decode();
            const { x, y, w, h, pad } = hideBox(qr.size, options);
            canvas.getContext('2d').drawImage(icon, x + scene.m + pad / 2, y + scene.m + pad / 2, w - pad, h - pad);
        } catch (e) {
            console.error(e); // 絵がなくてもQRコードは読み取れる
        }
        return canvas;
    },

    // ---- 授業の記録の書き出し ----
    // サーバーには送らず、この端末にファイルとして保存する

    saveFile(name, extension, text) {
        const now = new Date();
        const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('');
        const link = document.createElement('a');
        // 先頭の印（BOM）は、Excelで開いたときの文字化けを防ぐ
        link.href = URL.createObjectURL(new Blob([`\ufeff${text}`], { type: 'text/plain' }));
        link.download = `${name}_${date}.${extension}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    },

    // rowsは行の配列。1行目は見出し
    saveCsv(name, rows) {
        const cell = value => {
            const text = String(value ?? '');
            // = などで始まる文字をExcelが計算式として実行しないよう、' を付ける
            const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
            return `"${safe.replaceAll('"', '""')}"`;
        };
        Teach.saveFile(name, 'csv', rows.map(row => `${row.map(cell).join(',')}\r\n`).join(''));
    },

    // ---- この端末に覚えておく値 ----
    // la-bo.work の他のアプリも同じ保存場所を使うため、clear()で全部消してはいけない

    store: {
        get: key => localStorage.getItem(`teach.${key}`),
        set: (key, value) => localStorage.setItem(`teach.${key}`, value),
        // 映す画面の設定（display）は、利用者ではなくこのPCのものなので残す
        clear() {
            Object.keys(localStorage)
                .filter(key => key.startsWith('teach.') && key !== 'teach.display')
                .forEach(key => localStorage.removeItem(key));
        },
    },
};
