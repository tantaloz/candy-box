'use strict';
// プロジェクター用のアンケートの集計（inventory/result.php）。手元の画面で更新や切り替えをすると、合わせて変わる
{
    const refresh = async () => {
        const data = await Teach.api('inventoryResult');
        await Teach.showInventoryResult(document, data, Teach.store.get('showReference') !== '0');
    };
    refresh().catch(error => alert(error.message));
    new BroadcastChannel('teach-inventory').addEventListener('message', () => refresh().catch(console.error));
}
