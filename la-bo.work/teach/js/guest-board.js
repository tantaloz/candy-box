'use strict';
// コメントボードの投稿ページ（児童・生徒用）
{
    const { prefix, board_id } = document.getElementById('Maindata').dataset;
    const form = document.getElementById('postForm');
    const { body, name } = form.elements;
    const count = document.getElementById('count');

    function show(id) {
        document.querySelectorAll('.section').forEach(section => {
            section.classList.toggle('hidden', section.id !== id);
        });
    }

    function showCount() {
        count.textContent = `${[...body.value].length} / 300`;
    }

    Teach.drawQR(document.getElementById('qrcode'), location.href, 'board');
    document.getElementById('goOngoing').addEventListener('click', () => show('ongoing'));
    document.getElementById('again').addEventListener('click', () => show('ongoing'));
    body.addEventListener('input', showCount);
    form.addEventListener('submit', e => e.preventDefault()); // Enterキーで画面が読み込み直されないようにする

    Teach.onClick(document.getElementById('sendPost'), async () => {
        if (!form.reportValidity()) {
            return;
        }
        await Teach.guestApi('post', { prefix, board_id, name: name?.value ?? '', body: body.value });
        body.value = ''; // 名前は、続けて書くときのために残す
        showCount();
        show('finished');
    });
}
