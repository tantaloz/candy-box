<?php // クリッカーの選択肢の数とラベルの入力欄。中身は js/clicker-form.js が作る ?>
<div class="numbers" role="group" aria-label="選択肢の数">
    選択肢の数
    <?php for ($i = 2; $i <= 7; $i++) : ?>
        <label><input type="radio" name="num" value="<?= $i ?>" <?= $i === 3 ? 'checked' : '' ?>><?= $i ?></label>
    <?php endfor; ?>
</div>
<p class="note">3択くらいがお勧めです。児童・生徒が回答する選択肢を設定してください。</p>
<ul id="labels" class="labelInputs letters"></ul>
