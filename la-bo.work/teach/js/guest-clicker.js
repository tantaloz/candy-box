'use strict';
// 投票ページ（回答者用）
{
    const main = document.getElementById('Maindata');
    const { prefix, table_id, guest_id } = main.dataset;

    function show(id) {
        document.querySelectorAll('.section').forEach(section => {
            section.classList.toggle('hidden', section.id !== id);
        });
    }

    Teach.drawQR(document.getElementById('qrcode'), location.href, 'clicker');
    document.getElementById('goOngoing').addEventListener('click', () => show('ongoing'));

    let vote = '';
    const choices = document.querySelectorAll('.choice');
    choices.forEach(choice => {
        choice.addEventListener('click', () => {
            vote = choice.dataset.value;
            choices.forEach(other => {
                other.classList.toggle('selected', other === choice);
                other.setAttribute('aria-pressed', other === choice);
            });
        });
    });

    Teach.onClick(document.getElementById('sendC'), async () => {
        if (vote === '') {
            alert('選択肢を選んでください');
            return;
        }
        try {
            await Teach.guestApi('vote', { prefix, table_id, guest_id, vote });
        } catch (error) {
            // 通信の失敗なら画面はそのままなので、もう一度投票できる
            alert(error.message);
            return;
        }
        show('finished');
    });
}
