<?php
// About This Site。管理人の文章はここを直す
require_once __DIR__ . '/../../../../teachApp/config/config.php';
?>
<section class="hero card">
    <img src="<?= asset('assets/illust/candybox.svg') ?>" alt="">
    <div>
        <h1>授業で気軽に使える，<br>小さな道具箱です</h1>
        <p>このサイトは，ICTを用いたアクティブラーニング支援ツールの可能性を検討するため開設しました。</p>
        <a href="#clicker-run" class="btn main">すぐにクリッカーを始める</a>
    </div>
</section>

<section class="features">
    <?php foreach (require __DIR__ . '/../_pages.php' as $group) : ?>
        <div class="card" style="--color: <?= $group['color'] ?>">
            <img src="<?= asset("assets/illust/{$group['icon']}.svg") ?>" alt="">
            <h2><?= h($group['name']) ?></h2>
            <p class="note"><?= h($group['note']) ?></p>
            <ul>
                <?php foreach (array_keys($group['pages']) as $i => $page) : ?>
                    <li><a href="#<?= $page ?>"><?= $group['steps'] ? ($i + 1) . '. ' : '' ?><?= h($group['pages'][$page][0]) ?></a></li>
                <?php endforeach; ?>
                <?php if (isset($group['link'])) : ?>
                    <li><a href="<?= h($group['link'][0]) ?>" target="_blank" rel="noopener"><?= h($group['link'][1]) ?></a></li>
                <?php endif; ?>
            </ul>
        </div>
    <?php endforeach; ?>
</section>

<section class="card">
    <h2>このサイトのコンセプト</h2>
    <ul class="concepts">
        <li><b>シンプルに活用できる</b>授業で気軽に活用できる直感的・軽快に使えるツール</li>
        <li><b>ツールであり教材ではない</b>作成者の意図は，シンプルなツールの可能性を探索すること</li>
        <li><b>授業実践に特化した機能</b>授業実践に特化したシンプルで便利なツールをワンステップで提供</li>
        <li><b>個人を特定する情報を収集しない</b>誰もが安心して使えること。登録情報は必要最小限に</li>
    </ul>
</section>

<section class="card fromAdmin">
    <h2>管理人について</h2>
    <p>管理人は，教育心理学・社会心理学を専門領域とする心理学者です。エンジニアではありません。管理人の情報は<a href="https://researchmap.jp/M_kamada" target="_blank" rel="noopener">こちら</a></p>
    <p>本サイトの目的は，Webツールで『どんなことができるのか？』を学ぶことです。管理人のプログラミングの勉強も兼ねています。中途半端な機能や，不安定な動作もご容赦ください。</p>
    <p>現在は，管理人が大短の授業を担当する中で『あったらいいな』と感じるツールを開発しています。教育現場の先生たちにとっても役立つものではないかと思い公開しました。</p>
    <p>本ツールが皆様のお役に立てば幸いです。利用しての（やさしい）フィードバックを頂ければうれしいです。</p>
    <p><b>鎌田 雅史（大阪教育大学）</b></p>
</section>

<template class="guideText">ようこそ！<br>左のメニューか，中央のカードから使いたいツールを選んでください。</template>
