<?php

// ログイン

require_once __DIR__ . '/../../teachApp/config/config.php';
$app = new Tech\Controller\Login();
$app->run();

$title = 'ログイン';
include __DIR__ . '/Contents/_header.php';
?>
    <main class="entrance">
        <img src="<?= asset('assets/illust/candybox.svg') ?>" alt="">
        <p class="note">ICTを利用した授業を支援するツール(β版)の試用サイトです。教育活動のためであれば自由に利用いただけます。</p>
        <form method="post" id="login" class="card">
            <h1>ログイン</h1>
            <label class="field">ユーザーネーム
                <input type="text" name="username" autocomplete="username" autocapitalize="none" required value="<?= h($app->getValue('username')) ?>">
            </label>
            <label class="field">パスワード
                <input type="password" name="password" autocomplete="current-password" required>
            </label>
            <p class="message" role="alert"><?= h($app->getError('login')) ?></p>
            <button type="submit" class="btn">ログイン</button>
            <a href="./signup.php" class="btn sub">はじめての方：ユーザー登録</a>
            <input type="hidden" name="token" value="<?= h($_SESSION['token']) ?>">
        </form>
        <div class="note">
            <p>利用のためには，簡単なユーザー登録（無料，個人を特定する情報を含みません）が必要になります。</p>
            <p>本サイトは大阪教育大学に所属する鎌田雅史の研究プロジェクトにおいて開発途中のものです。研究が中断した場合には，サービスの提供を終了する可能性があることをご承知おきください。</p>
        </div>
    </main>
<?php include __DIR__ . '/Contents/_footer.php';
