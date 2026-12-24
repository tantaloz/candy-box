'use strict';
// アンケート Step2: 実施
Teach.pages['inventory-publish'] = root => {
    const select = root.querySelector('#selectInventoryMenu');

    // 選ぶとすぐに、回答用URLの内容が切り替わる
    select.addEventListener('change', async () => {
        try {
            await Teach.api('publishInventory', { inventory_id: select.value });
        } catch (error) {
            alert(error.message);
        }
        Teach.open('inventory-publish');
    });

    function requireSelected() {
        if (select.value === '') {
            throw new Error('先にアンケートを選択してください');
        }
    }

    Teach.onClick(root.querySelector('#runInventory'), () => {
        requireSelected();
        Teach.openWindow(`/teach/inventory/${document.getElementById('Menu').dataset.prefix}.php`);
    });

    Teach.onClick(root.querySelector('#resetInventory'), async () => {
        requireSelected();
        if (!confirm(`次のアンケートの集計データを削除します。元に戻せません。\n${select.selectedOptions[0].textContent}`)) {
            return;
        }
        const { deleted } = await Teach.api('deleteScores', { inventory_id: select.value });
        Teach.toast(`集計データを削除しました（${deleted}件）`);
    });
};
