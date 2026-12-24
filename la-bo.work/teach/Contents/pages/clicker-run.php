<?php
include __DIR__ . '/../_page.php';
$clicker = new Tech\Model\Clicker;
$clickers = $clicker->findAll($app->userId(), 'modified');
$clickerGroups = array_unique(array_filter(array_column($clickers, 'groupname'), fn($name) => (string)$name !== ''));
?>
<div id="runMain" data-voting-id="<?= $clicker->votingId($app->prefix()) ?>" data-has-votes="<?= $clicker->hasVoteTable($app->prefix()) ? 1 : 0 ?>">
    <div class="tabs">
        <button type="button" class="active" data-tab="ctWindow">設定</button>
        <button type="button" data-tab="preview">プレビュー</button>
        <button type="button" data-tab="controller">実行</button>
        <button type="button" class="btn main" id="runClicker">すぐに投票を開始する</button>
    </div>

    <!-- 使うクリッカーの設定 -->
    <section class="card" id="ctWindow">
        <h2>クリッカーの選択</h2>
        <div class="groupFilter">
            <label for="filterGroups">グループ</label>
            <select id="filterGroups">
                <option value="">すべて</option>
                <?php foreach ($clickerGroups as $group) : ?>
                    <option value="<?= e($group) ?>"><?= e($group) ?></option>
                <?php endforeach; ?>
            </select>
            <a href="#clicker-edit" id="editGroups">グループを設定する</a>
        </div>
        <label><input type="radio" name="Cselect" value="" checked id="direct"> 事前登録を利用しない（直接設定する）</label>
        <ul id="clickerList" class="savedList"><?php foreach ($clickers as $row) : ?><li data-group="<?= e($row['groupname']) ?>">
                <label><input type="radio" name="Cselect" value="<?= (int)$row['id'] ?>"> <span class="name"><?= e($row['clickername']) ?></span></label>
                <span class="date">更新日:<?= e($row['modified']) ?></span>
            </li><?php endforeach; ?></ul>
        <label class="field">クリッカータイトル
            <input type="text" id="title" placeholder="タイトルを入力">
        </label>
        <label class="field">質問内容
            <textarea id="clickerQ" placeholder="質問内容を入力"></textarea>
        </label>
        <?php include __DIR__ . '/../_choices.php'; ?>
        <p><button type="button" class="btn" id="goPreview">プレビューを確認する</button></p>
    </section>

    <!-- 回答者の画面のプレビュー -->
    <section class="card hidden" id="preview">
        <p class="note">回答者には，次のように表示されます。</p>
        <div class="preview">
            <h2 id="Ctitle"></h2>
            <p id="Cquestion"></p>
            <ul id="CScale" class="choices letters"></ul>
            <span class="btn main">投票する</span>
        </div>
        <p><button type="button" class="btn" id="goRun">この内容で実行へ進む</button></p>
    </section>

    <!-- コントローラー -->
    <section class="card control hidden" id="controller">
        <ol class="flow">
            <li>
                <button type="button" class="btn main" id="Cstep1">投票開始</button>
            </li>
            <li>
                <button type="button" id="clickerNow">
                    <b>現在の集計値</b>
                    <span>回答者数<b id="NT">0人</b></span>
                    <?php for ($i = 1; $i <= 7; $i++) : ?>
                        <span class="count">選択肢<?= chr(64 + $i) ?><b id="N<?= $i ?>">0人</b></span>
                    <?php endfor; ?>
                    <span class="refresh">↻ 最新情報に更新</span>
                </button>
            </li>
            <li><button type="button" class="btn" id="Cstop2">投票停止</button></li>
            <li><a href="#clicker-result" class="btn">結果を出力する</a></li>
        </ol>
        <div class="nowRunning">
            <h2 id="titleR"></h2>
            <p id="questionR"></p>
            <ul id="scaleR" class="letters"></ul>
        </div>
    </section>
</div>

<template class="guideText">ここからクリッカーを起動し，投票を開始します。<br><br>Step1で事前登録をしていれば，そのデータを使えます。登録や修正はStep1で行います。</template>
