<?php // 右の列: 画面の説明、映す画面の選択（js/display.js）、Candy Box（js/launcher.js） ?>
<div id="View">
    <section class="card">
        <div class="panelHead">
            <h2>Monitor</h2>
            <button type="button" class="panelClose" id="vclose" aria-label="案内とCandy Boxを閉じる">×</button>
        </div>
        <div class="guide" id="guide" role="status"></div>
        <img class="guideFace" src="<?= asset('assets/illust/candy.svg') ?>" alt="">
    </section>
    <section class="card" id="display">
        <h2>映す画面</h2>
        <button type="button" class="btn small" id="chooseDisplay">プロジェクターを選ぶ</button>
        <ul id="displayList"></ul>
        <p class="note" id="displayHelp" role="status"></p>
        <div class="buttons">
            <button type="button" class="btn sub small" id="displayFullscreen">全画面にする</button>
            <button type="button" class="btn sub small" id="displayClose">閉じる</button>
        </div>
    </section>
    <section class="card" id="launcher" data-apps="<?= h(json_encode($apps)) ?>" data-items="<?= h(json_encode($app->launcher())) ?>">
        <div class="panelHead">
            <h2>Candy Box</h2>
            <button type="button" class="btn sub small" id="editLauncher">編集</button>
        </div>
        <ul id="palette" class="palette"></ul>
        <p class="note" id="paletteEmpty">「編集」から，使いたいアプリを置いてください。</p>

        <!-- 「編集」を押したときだけ出す -->
        <div id="launcherEditor" class="hidden">
            <p class="note">キャンディをドラッグすると並べ替え，×で外します。</p>
            <h3>アプリを置く</h3>
            <ul id="appShelf" class="appShelf"></ul>
            <h3>URLを登録する</h3>
            <form id="addLink">
                <input type="text" name="name" maxlength="20" placeholder="名前（1文字目がアイコン）" aria-label="名前" required>
                <input type="text" name="url" inputmode="url" maxlength="500" placeholder="https://…" aria-label="URL" required>
                <div class="paints" role="group" aria-label="キャンディの色">
                    <?php for ($i = 1; $i <= 6; $i++) : ?>
                        <input type="radio" name="color" value="<?= $i ?>" class="paint paint<?= $i ?>" aria-label="色<?= $i ?>" <?= $i === 1 ? 'checked' : '' ?>>
                    <?php endfor; ?>
                </div>
                <button type="submit" class="btn small">Candy Boxに置く</button>
            </form>
            <p class="message" id="launcherMessage" role="status"></p>
            <div class="buttons">
                <button type="button" class="btn main small" id="saveLauncher">保存</button>
                <button type="button" class="btn sub small" id="cancelLauncher">やめる</button>
            </div>
        </div>
    </section>
</div>
