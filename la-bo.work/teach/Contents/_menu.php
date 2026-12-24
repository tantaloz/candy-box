<?php // 左の列: メニュー、回答用のページ、利用者 ?>
<div id="Menu" data-token="<?= h($_SESSION['token']) ?>" data-prefix="<?= h($app->prefix()) ?>">
    <nav class="menu card">
        <div class="panelHead">
            <h2>Menu</h2>
            <button type="button" class="panelClose" id="close" aria-label="メニューを閉じる">×</button>
        </div>
        <?php foreach ($groups as $i => $group) : ?>
            <details name="menu" <?= $i === 0 ? 'open' : '' ?>>
                <summary><img src="<?= asset("assets/illust/{$group['icon']}.svg") ?>" alt=""><?= h($group['name']) ?></summary>
                <p class="note"><?= h($group['note']) ?></p>
                <?php foreach (array_keys($group['pages']) as $step => $page) : ?>
                    <a href="#<?= $page ?>"><?= $group['steps'] ? 'Step' . ($step + 1) . ': ' : '' ?><?= h($group['pages'][$page][0]) ?><small><?= h($group['pages'][$page][1]) ?></small></a>
                <?php endforeach; ?>
                <?php if (isset($group['link'])) : ?>
                    <a href="<?= h($group['link'][0]) ?>" target="_blank" rel="noopener"><?= h($group['link'][1]) ?><small><?= h($group['link'][2]) ?></small></a>
                <?php endif; ?>
            </details>
        <?php endforeach; ?>
        <a href="#home">About This Site</a>
    </nav>

    <section class="card">
        <h2>回答用のページ</h2>
        <div class="guestLinks">
            <?php foreach (['clicker' => 'クリッカー', 'inventory' => 'アンケート', 'board' => 'コメント'] as $dir => $name) : ?>
                <?php $url = "/teach/$dir/{$app->prefix()}.php"; ?>
                <div class="<?= $dir ?>">
                    <b><?= $name ?></b>
                    <div class="qrcode" data-kind="<?= $dir ?>" data-url="<?= h($url) ?>"></div>
                    <a href="<?= h($url) ?>" target="_blank">開く</a>
                    <a class="download-link" download="qrcode-<?= $dir ?>.png">画像を保存</a>
                    <button type="button" class="btn sub small copyUrl" data-url="<?= h($url) ?>">URLをコピー</button>
                </div>
            <?php endforeach; ?>
        </div>
    </section>

    <section class="card">
        <div class="userName">
            <span><small class="note">USER Name</small><br><b><?= e($app->username()) ?></b></span>
            <form action="logout.php" method="post" id="logout">
                <button type="submit" class="btn sub small">ログアウト</button>
                <input type="hidden" name="token" value="<?= h($_SESSION['token']) ?>">
            </form>
        </div>
        <p class="clock" id="clock"></p>
        <button type="button" class="withdraw" id="withdraw">ユーザ登録解除</button>
    </section>
</div>
