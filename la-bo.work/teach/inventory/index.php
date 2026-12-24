<?php
// アンケートの回答ページ。教員ごとの inventory/<prefix>.php が $prefix を設定して読み込む
require_once __DIR__ . '/../../../teachApp/config/config.php';
$guest_id = (new Tech\Controller\Guest)->start($prefix ?? '');

$model = new Tech\Model\Inventory;
$inventory = $model->find($model->publishedId($prefix));
$anchors = $inventory['anchors'] ?? [];

// 質問はグループを混ぜて、毎回違う順に並べる
$questions = array_merge(...array_column($inventory['groups'] ?? [], 'items'));
shuffle($questions);

$anchorText = implode('　', array_map(fn($i, $anchor) => ($i + 1) . ':' . $anchor, array_keys($anchors), $anchors));
?>
<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= h($inventory['title'] ?? 'アンケート') ?></title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/guest.css') ?>">
    <?php if ($inventory) : ?>
        <script src="<?= asset('js/qr-maker.js') ?>" defer></script>
        <script src="<?= asset('js/common.js') ?>" defer></script>
        <script src="<?= asset('js/inventory-chart.js') ?>" defer></script>
        <script src="<?= asset('js/guest-inventory.js') ?>" defer></script>
    <?php endif; ?>
</head>

<body>
    <?php if (!$inventory) : ?>
        <main>
            <section class="section card center">
                <img class="face" src="<?= asset('assets/illust/candy-sleep.svg') ?>" alt="">
                <p class="waiting">現在公開中のアンケートはありません</p>
                <a href="" class="btn reload">もう一度読み込む（Reload）</a>
            </section>
        </main>
    <?php else : ?>
        <main id="Maindata"
            data-token="<?= h($_SESSION['token']) ?>"
            data-guest_id="<?= h($guest_id) ?>"
            data-inventory_id="<?= $inventory['inventory_id'] ?>"
            data-max="<?= count($anchors) ?>"
            data-groups="<?= h(json_encode(array_column($inventory['groups'], 'name'))) ?>">

            <!-- 待ち受け画面 -->
            <section id="standby" class="section card center">
                <h1><?= h($inventory['title']) ?></h1>
                <p>スマートフォンなどでQRコードを読み取ってください</p>
                <div id="qrcode"></div>
                <p class="guestUrl"><?= h(SITE_URL . "/inventory/$prefix.php") ?></p>
                <button type="button" id="goOngoing" class="btn main big">回答画面を表示する</button>
            </section>

            <!-- 回答画面 -->
            <section id="run" class="section hidden">
                <div id="TopInstruct">
                    <h1><?= h($inventory['title']) ?></h1>
                    <p><b><?= h($inventory['instruction']) ?></b></p>
                    <p class="anchorStyle"><?= h($anchorText) ?></p>
                    <progress id="progress" value="0" max="<?= count($questions) ?>" aria-label="回答した質問の数"></progress>
                </div>
                <ul>
                    <?php foreach ($questions as $i => $item) : ?>
                        <li class="question card" data-id="<?= $item['id'] ?>" data-reverse="<?= $item['reverse'] ? 1 : 0 ?>">
                            <?= $i + 1 . ') ' . h($item['text']) ?>
                            <div class="anchorGroup">
                                <?php foreach ($anchors as $j => $anchor) : ?>
                                    <button type="button" class="selectAnchor" data-value="<?= $j + 1 ?>" aria-pressed="false"><?= h($anchor) ?></button>
                                <?php endforeach; ?>
                            </div>
                        </li>
                    <?php endforeach; ?>
                </ul>
                <p class="center"><button type="button" id="submitInventory" class="btn main big">回答結果の表示</button></p>
            </section>

            <!-- 結果（項目） -->
            <section id="feedback" class="section hidden">
                <h1><?= h($inventory['title']) ?></h1>
                <p><?= h($inventory['instruction']) ?></p>
                <p class="anchorStyle"><?= h($anchorText) ?></p>
                <?php foreach ($inventory['groups'] as $group) : ?>
                    <div class="group card">
                        <h2><?= h($group['name']) ?></h2>
                        <table>
                            <?php foreach ($group['items'] as $item) : ?>
                                <tr data-id="<?= $item['id'] ?>">
                                    <td><?= h($item['text']) ?></td>
                                    <td class="answer"></td>
                                    <td class="score"></td>
                                </tr>
                            <?php endforeach; ?>
                        </table>
                        <p class="scores">
                            <span>あなたの平均点：<b class="you">-</b></span>
                            <span>回答者の平均点：<b class="friends">-</b></span>
                        </p>
                    </div>
                <?php endforeach; ?>
                <div class="buttons">
                    <button type="button" class="btn main" id="goFinn">グラフを表示</button>
                    <button type="button" class="btn sub" id="checkAnswer">「回答者の平均点」を更新</button>
                </div>
            </section>

            <!-- 結果（グラフ） -->
            <section id="finn" class="section card hidden">
                <canvas id="myRadarChart"></canvas>
                <button type="button" class="btn sub" id="backFeedback">項目を表示</button>
            </section>
        </main>
    <?php endif; ?>
</body>

</html>
