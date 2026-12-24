'use strict';
// コメントボードの設問の入力欄と、保存した設問の一覧（Step1とStep2で使う）
Teach.questionForm = root => {
    const title = root.querySelector('#boardTitle');
    const named = root.querySelector('#boardNamed');
    const list = root.querySelector('#questionList'); // Step2では、保存した設問がなければ出さない

    // 選んだ設問を入力欄に入れる
    function fill(radio) {
        title.value = radio.closest('li').querySelector('.name').textContent;
        named.checked = radio.dataset.named === '1';
    }
    list?.addEventListener('change', e => fill(e.target));

    return {
        get() {
            const text = title.value.trim();
            if (text === '') {
                throw new Error('設問を入力してください');
            }
            return { title: text, named: named.checked ? 1 : 0 };
        },
        select(id) {
            const radio = list?.querySelector(`input[value="${id}"]`);
            if (radio) {
                radio.checked = true;
                fill(radio);
            }
        },
    };
};
