'use strict';
// アンケートの回答ページ（回答者用）
{
    const main = document.getElementById('Maindata');
    const { guest_id, inventory_id } = main.dataset;
    const max = Number(main.dataset.max);
    const groupNames = JSON.parse(main.dataset.groups);
    const questions = [...document.querySelectorAll('.question')];
    const groups = [...document.querySelectorAll('.group')];
    const answers = new Map(); // 質問のID => 得点（逆転項目は逆転後）
    let myScores = []; // グループごとの自分の平均点。未回答のグループはnull
    let averages = []; // グループごとの回答者全員の平均点

    function show(id) {
        document.querySelectorAll('.section').forEach(section => {
            section.classList.toggle('hidden', section.id !== id);
        });
        window.scrollTo(0, 0);
    }

    const format = score => (score === null || score === undefined ? '-' : score.toFixed(2));

    function showAverages(data) {
        averages = data.averages;
        groups.forEach((group, i) => {
            group.querySelector('.friends').textContent = format(averages[i]);
        });
    }

    // ---- 回答 ----

    questions.forEach(question => {
        question.addEventListener('click', e => {
            const selected = e.target.closest('.selectAnchor');
            if (!selected) {
                return;
            }
            question.classList.remove('unanswered');
            question.querySelectorAll('.selectAnchor').forEach(button => {
                button.classList.toggle('checked', button === selected);
                button.setAttribute('aria-pressed', button === selected);
            });
            const reverse = question.dataset.reverse === '1';
            const value = Number(selected.dataset.value);
            const score = reverse ? max + 1 - value : value;
            answers.set(question.dataset.id, score);
            document.getElementById('progress').value = answers.size;

            const row = document.querySelector(`.group tr[data-id="${question.dataset.id}"]`);
            row.querySelector('.answer').textContent = selected.textContent + (reverse ? '(r)' : '');
            row.querySelector('.score').textContent = score;
        });
    });

    Teach.onClick(document.getElementById('submitInventory'), async () => {
        const unanswered = questions.filter(question => !answers.has(question.dataset.id));
        if (answers.size === 0) {
            throw new Error('回答を選んでください');
        }
        if (unanswered.length > 0) {
            unanswered.forEach(question => question.classList.add('unanswered'));
            if (!confirm(`まだ答えていない質問が${unanswered.length}問あります。このまま結果を表示しますか？`)) {
                unanswered[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
        }
        myScores = groups.map(group => {
            const scores = [...group.querySelectorAll('tr')]
                .map(row => answers.get(row.dataset.id))
                .filter(score => score !== undefined);
            return scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
        });
        groups.forEach((group, i) => {
            group.querySelector('.you').textContent = format(myScores[i]);
        });
        showAverages(await Teach.guestApi('submitScores', { guest_id, inventory_id, scores: myScores }));
        show('feedback');
    });

    // ---- 結果 ----

    async function updateAverages() {
        showAverages(await Teach.guestApi('averages', { inventory_id }));
    }

    Teach.onClick(document.getElementById('checkAnswer'), updateAverages);

    Teach.onClick(document.getElementById('goFinn'), async () => {
        await updateAverages();
        show('finn');
        await Teach.drawInventoryChart(document.getElementById('myRadarChart'), {
            groups: groupNames,
            max,
            datasets: [
                { label: 'あなたの得点', data: myScores, color: 0 },
                { label: '全体の平均点', data: averages, color: 1 },
            ],
        });
    });

    Teach.onClick(document.getElementById('backFeedback'), () => show('feedback'));

    Teach.drawQR(document.getElementById('qrcode'), location.href, 'inventory');
    document.getElementById('goOngoing').addEventListener('click', () => show('run'));
}
