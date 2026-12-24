<?php
// 投票ページ。教員ごとの clicker/<prefix>.php が $prefix を設定して読み込む
require_once __DIR__ . '/../../../teachApp/config/config.php';
$guest_id = (new Tech\Controller\Guest)->start($prefix ?? '');

$model = new Tech\Model\Clicker;
$clicker = $model->find($model->votingId($prefix));
?>
<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= h($clicker['title'] ?? 'クリッカー') ?></title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/guest.css') ?>">
    <?php if ($clicker) : ?>
        <script src="<?= asset('js/qr-maker.js') ?>" defer></script>
        <script src="<?= asset('js/common.js') ?>" defer></script>
        <script src="<?= asset('js/guest-clicker.js') ?>" defer></script>
    <?php endif; ?>
</head>

<body>
    <main id="Maindata" data-token="<?= h($_SESSION['token']) ?>" data-prefix="<?= h($prefix) ?>" data-guest_id="<?= h($guest_id) ?>" data-table_id="<?= $clicker['table_id'] ?? 0 ?>">
        <?php if (!$clicker) : ?>
            <section class="section card center" id="iClicker">
                <img class="face" src="<?= asset('assets/illust/candy-sleep.svg') ?>" alt="">
                <p class="waiting" id="pleaseWait">現在，投票停止中です。<br>先生の合図があったら，下のボタンを押してください</p>
                <a href="" class="btn reload">もう一度読み込む（Reload）</a>
            </section>
        <?php else : ?>
            <h1 class="guestTitle"><?= h($clicker['title']) ?></h1>

            <!-- 待ち受け画面 -->
            <section id="standby" class="section card center">
                <p>スマートフォンなどでQRコードを読み取ってください</p>
                <div id="qrcode"></div>
                <p class="guestUrl"><?= h(SITE_URL . "/clicker/$prefix.php") ?></p>
                <button type="button" id="goOngoing" class="btn main big">投票画面を表示する</button>
            </section>

            <!-- 投票画面 -->
            <section id="ongoing" class="section card hidden">
                <p id="Cquestion"><?= h($clicker['question']) ?></p>
                <ul id="CScale" class="choices letters">
                    <?php foreach ($clicker['scales'] as $i => $scale) : ?>
                        <li><button type="button" class="choice" data-value="<?= $i + 1 ?>" aria-pressed="false"><span class="letter"><?= chr(65 + $i) ?></span><?= h($scale) ?></button></li>
                    <?php endforeach; ?>
                </ul>
                <p class="center"><button type="button" id="sendC" class="btn main big">投票する</button></p>
            </section>

            <!-- 結果待ち -->
            <section id="finished" class="section card center hidden">
                <img class="face" src="<?= asset('assets/illust/candy-joy.svg') ?>" alt="" loading="lazy">
                <p class="waiting" role="status">投票を終了しました。<br>しばらくそのままでお待ちください。</p>
                <a href="" class="btn sub reload">次の質問を読み込む（Reload）</a>
            </section>
        <?php endif; ?>
    </main>
</body>

</html>
