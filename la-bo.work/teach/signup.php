<?php

// 新規登録

require_once __DIR__ . '/../../teachApp/config/config.php';
$app = new Tech\Controller\Signup();
$app->run();

$title = 'ユーザー登録';
include __DIR__ . '/Contents/_header.php';
?>
    <main class="entrance">
        <form method="post" id="signup" class="card">
            <h1>ユーザー登録</h1>
            <p class="note">利用のためにはユーザー登録（無料，個人を特定する情報を含みません）が必要になります。</p>
            <label class="field">ユーザーネーム
                <input type="text" name="username" autocomplete="username" autocapitalize="none" required value="<?= h($app->getValue('username')) ?>">
            </label>
            <p class="note">任意の半角英数字を記入（ニックネームやハンドルネームで大丈夫です）。既に登録されているユーザーネームは利用できません。</p>
            <p class="message" role="alert"><?= h($app->getError('username')) ?></p>
            <label class="field">パスワード
                <input type="password" name="password" autocomplete="new-password" required minlength="6">
            </label>
            <p class="note">半角の英小文字(a-z)，英大文字(A-Z)，数字(0-9)がそれぞれ1文字以上含まれる，6文字以上。パスワード照会や変更機能は実装できていません。お忘れの場合は再登録をお願いします。</p>
            <p class="message" role="alert"><?= h($app->getError('password')) ?></p>
            <button type="submit" class="btn">登録する</button>
            <a href="./login.php" class="btn sub">ログイン画面に戻る</a>
            <p class="note">登録完了後，ログイン画面に移動します。登録したユーザーネームとパスワードでログインしてください。</p>
            <input type="hidden" name="token" value="<?= h($_SESSION['token']) ?>">
        </form>
    </main>
<?php include __DIR__ . '/Contents/_footer.php';
