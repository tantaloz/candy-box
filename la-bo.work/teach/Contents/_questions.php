<?php // コメントボードの、保存した設問の一覧。$questions: 設問、$canDelete: 削除ボタンを出すか ?>
<ul id="questionList" class="savedList"><?php foreach ($questions as $row) : ?><li>
        <label><input type="radio" name="question" value="<?= (int)$row['id'] ?>" data-named="<?= (int)$row['named'] ?>"> <span class="name"><?= h($row['title']) ?></span></label>
        <?php if ($row['named']) : ?><span class="badge">記名</span><?php endif; ?>
        <?php if ($canDelete) : ?><button type="button" class="round del" aria-label="削除">×</button><?php endif; ?>
    </li><?php endforeach; ?></ul>
