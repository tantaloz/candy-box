<?php
// 教員用の画面の一覧。左のメニュー、各画面の見出し、トップのカードで使う
// pages: 画面名 => [名前, 説明]。画面の中身は Contents/pages/画面名.php
// link: サイトの外へのリンク [URL, 名前, 説明]
return [
    [
        'name' => 'クリッカー',
        'icon' => 'clicker',
        'color' => 'coral',
        'note' => 'Yes/Noなど簡単な質問結果を即時フィードバック',
        'steps' => true,
        'pages' => [
            'clicker-edit' => ['準備', '事前準備と質問の設定'],
            'clicker-run' => ['起動', '児童・生徒が回答'],
            'clicker-result' => ['フィードバック', '集計結果の表示'],
        ],
    ],
    [
        'name' => '授業内アンケート',
        'icon' => 'inventory',
        'color' => 'var(--wine)',
        'note' => '複数の質問結果をその場でフィードバック',
        'steps' => true,
        'pages' => [
            'inventory-edit' => ['作成', '項目登録の事前準備'],
            'inventory-publish' => ['実施', 'クラスで配布 [長期不可]'],
            'inventory-result' => ['フィードバック', '結果のグラフ表示'],
        ],
    ],
    [
        'name' => 'コメントボード',
        'icon' => 'board',
        'color' => 'var(--navy)',
        'note' => '自由記述の意見を集めて，選んだものを映す',
        'steps' => true,
        'pages' => [
            'board-edit' => ['準備', '設問の作成と保存'],
            'board-run' => ['募集', '設問を選んで受付'],
            'board-show' => ['一覧・表示', '選んでプロジェクターに表示'],
        ],
    ],
    [
        'name' => 'ICT支援ツール',
        'icon' => 'tools',
        'color' => 'var(--blue)',
        'note' => '授業で使える便利な道具',
        'steps' => false,
        'pages' => [],
        'link' => ['https://la-bo.work/appTest/syoukai.html', 'AIにより開発されたツール', '新しいタブで開きます'],
    ],
];
