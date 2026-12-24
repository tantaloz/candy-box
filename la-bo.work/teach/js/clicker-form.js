'use strict';
// クリッカーの入力欄（タイトル・質問・選択肢）。「準備」と「実行」の画面で共通
Teach.clickerForm = root => {
    const title = root.querySelector('#title');
    const question = root.querySelector('#clickerQ');
    const labels = root.querySelector('#labels');
    const numbers = [...root.querySelectorAll('input[name="num"]')];
    const fitQuestion = Teach.autoHeight(question);

    const inputs = () => [...labels.querySelectorAll('input')];

    // 選択肢の入力欄を count 個にし、values を入れる
    function setLabels(count, values) {
        labels.replaceChildren(...Array.from({ length: count }, (_, i) => {
            const li = document.createElement('li');
            const letter = Teach.letter(i);
            li.innerHTML = `<input type="text" placeholder="ラベルを記入" aria-label="選択肢${letter}" id="item${i + 1}">`;
            li.firstChild.value = values[i] ?? '';
            li.prepend(Teach.letterBadge(i));
            return li;
        }));
    }

    numbers.forEach(number => {
        number.addEventListener('change', () => {
            setLabels(Number(number.value), inputs().map(input => input.value));
        });
    });
    setLabels(3, []);

    return {
        // 入力された内容。末尾の空欄は選択肢として扱わない
        get() {
            const scales = inputs().map(input => input.value.trim());
            while (scales.length > 0 && scales[scales.length - 1] === '') {
                scales.pop();
            }
            return { title: title.value.trim(), question: question.value.trim(), scales };
        },

        set(clicker) {
            title.value = clicker.title;
            question.value = clicker.question;
            const count = Math.max(clicker.scales.length, 2);
            numbers.forEach(number => {
                number.checked = Number(number.value) === count;
            });
            setLabels(count, clicker.scales);
            fitQuestion();
        },

        clear() {
            this.set({ title: '', question: '', scales: ['', '', ''] });
        },

        // 登録できない入力があれば、その内容
        error() {
            const { title, question, scales } = this.get();
            if (title === '') {
                return 'タイトルを入力してください';
            }
            if (question === '') {
                return '質問内容を入力してください';
            }
            if (scales.length === 0 || scales.includes('')) {
                return '選択肢のラベルをAから順に入力してください';
            }
            return '';
        },

        // 保存してIDを返す
        async save() {
            const error = this.error();
            if (error) {
                throw new Error(error);
            }
            return (await Teach.api('saveClicker', this.get())).table_id;
        },
    };
};
