<?php
// コメントボードの投稿ページ。教員ごとの board/<prefix>.php が $prefix を設定して読み込む
require_once __DIR__ . '/../../../teachApp/config/config.php';
(new Tech\Controller\Guest)->start($prefix ?? '');

$board = (new Tech\Model\Board)->find($prefix);
$isOpen = $board && $board['is_open'];
?>
<!DOCTYPE html>
<html lang="ja">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>コメントボード</title>
    <link rel="stylesheet" href="<?= asset('css/common.css') ?>">
    <link rel="stylesheet" href="<?= asset('css/guest.css') ?>">
    <?php if ($isOpen) : ?>
        <script src="<?= asset('js/qr-maker.js') ?>" defer></script>
        <script src="<?= asset('js/common.js') ?>" defer></script>
        <script src="<?= asset('js/guest-board.js') ?>" defer></script>
    <?php endif; ?>
</head>

<body>
    <main id="Maindata" data-token="<?= h($_SESSION['token']) ?>" data-prefix="<?= h($prefix) ?>" data-board_id="<?= $board['id'] ?? 0 ?>">
        <?php if (!$isOpen) : ?>
            <section class="section card center">
                <img class="face" src="<?= asset('assets/illust/candy-sleep.svg') ?>" alt="">
                <p class="waiting">現在，コメントを受け付けていません。<br>先生の合図があったら，下のボタンを押してください</p>
                <a href="" class="btn reload">もう一度読み込む（Reload）</a>
            </section>
        <?php else : ?>
            <h1 class="guestTitle"><?= h($board['title']) ?></h1>

            <!-- 待ち受け画面 -->
            <section id="standby" class="section card center">
                <p>スマートフォンなどでQRコードを読み取ってください</p>
                <div id="qrcode"></div>
                <p class="guestUrl"><?= h(SITE_URL . "/board/$prefix.php") ?></p>
                <button type="button" id="goOngoing" class="btn main big">コメントを書く</button>
            </section>

            <!-- 投稿画面 -->
            <section id="ongoing" class="section card hidden">
                <form id="postForm" class="postForm">
                    <?php if ($board['named']) : ?>
                        <label>名前
                            <input type="text" name="name" maxlength="20" required autocomplete="off">
                        </label>
                    <?php endif; ?>
                    <label>コメント <span class="count" id="count">0 / 300</span>
                        <textarea name="body" maxlength="300" required></textarea>
                    </label>
                    <p class="note"><?= $board['named']
                        ? '名前とコメントは先生に届き，教室の画面に映ることがあります。'
                        : '名前は送られません（匿名）。コメントは教室の画面に映ることがあります。' ?></p>
                    <p class="center"><button type="button" id="sendPost" class="btn main big">送る</button></p>
                </form>
            </section>

            <!-- 送信後 -->
            <section id="finished" class="section card center hidden">
                <img class="face" src="<?= asset('assets/illust/candy-joy.svg') ?>" alt="" loading="lazy">
                <p class="waiting" role="status">コメントを送りました。ありがとう！</p>
                <button type="button" id="again" class="btn sub">もう一つ書く</button>
                <a href="" class="btn sub reload">次の設問を読み込む（Reload）</a>
            </section>
        <?php endif; ?>
    </main>
</body>

</html>
