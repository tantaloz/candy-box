# Candy box ~ for Active Learning Tools ~

授業で使う、クリッカー・授業内アンケート・コメントボードのWebアプリです。
児童・生徒はQRコードから回答用のページを開き、登録なしで参加できます。

公開中のサイト: https://la-bo.work/teach/

- **クリッカー**: 簡単な質問への回答を、その場でグラフにする
- **授業内アンケート**: 複数の質問をまとめて集計し、先行研究の平均値などと比べる
- **コメントボード**: 自由記述の意見を集め、選んだものをプロジェクターに映す

## 構成

- `la-bo.work/teach/` … 公開側（画面・JS・CSS）
- `teachApp/` … 非公開側（DB接続・認証・保存処理）。**Webから見える場所には置かない**

`teach` は `../../teachApp` の相対パスで `teachApp` を読み込みます。2つの位置関係は変えないでください。

## 使う前に

- 画面にある作者名、所属、サイトのURL（`Contents/_footer.php`、`Contents/pages/home.php`、`login.php`）は、公開中のサイトのものです。別の場所で使うときは書き換えてください
- `init.sql` の `CHANGE_ME` は、必ず自分で決めたパスワードに変えてください
- HTTPSで公開してください

## 設置

1. `la-bo.work` をドキュメントルートにする（PHP 8.4、MySQL 8.4 で動作確認）
2. `teachApp/config/init.sql` でデータベースを作る
3. `teachApp/config/config.example.php` を `config.php` にコピーし、DB接続情報を記入する（Git管理外）
4. `teach/clicker`、`teach/inventory`、`teach/board` をWebサーバーから書き込み可能にする

## 画面とファイル

教員用の画面は `index.php` が枠組みで、URLの `#画面名` に合わせて `Contents/pages/画面名.php` を中央に読み込みます（`js/shell.js`）。
同じ名前の `js/画面名.js` があれば、その処理が動きます。

| 画面 | 画面名 |
|---|---|
| トップ（About This Site） | `home` |
| クリッカー Step1〜3 | `clicker-edit`、`clicker-run`、`clicker-result` |
| コメントボード Step1〜3 | `board-edit`、`board-run`、`board-show` |
| アンケート Step1〜3 | `inventory-edit`、`inventory-publish`、`inventory-result` |

画面の名前と説明は `Contents/_pages.php` の1か所にまとめています。メニュー、各画面の見出し、トップのカードはここから作ります。
右の欄に出す案内文は、各画面の最後の `<template class="guideText">` にあります。

見た目は次の3つのCSSで決まります。色は `css/common.css` の先頭にまとめています。

| ファイル | 使う画面 |
|---|---|
| `css/common.css` | すべて（色、ボタン、カード、選択肢、グラフ） |
| `css/teacher.css` | 教員用 |
| `css/guest.css` | 回答者用とモニター用 |

回答者用の画面は、投票が `clicker/index.php`、アンケートが `inventory/index.php` です。
教員ごとのURL（`clicker/10桁の英数字.php`）はアプリが自動で作り、上の2つを読み込みます。
プロジェクター用の結果は `clicker/result.php` と `inventory/result.php` です。
コメントボードは、投稿が `board/index.php`、プロジェクター用が `board/screen.php` です。

### 画面を増やすとき

1. `Contents/pages/新しい名前.php` を作る（先頭で `_page.php` を読み込むと、ログインの確認と見出しが付く）
2. 必要なら `js/新しい名前.js` で `Teach.pages['新しい名前'] = root => { … }` を登録し、`index.php` の `$scripts` に足す
3. `Contents/_pages.php` に足す

## サーバー側

| ファイル | 役割 |
|---|---|
| `teach/api.php` → `lib/Controller/Teacher.php` | 教員の操作（保存・投票開始など） |
| `teach/guest-api.php` → `lib/Controller/Guest.php` | 回答者の操作（投票・回答） |
| `lib/Model/*.php` | データベースの読み書き |
| `lib/bootstrap.php` | 全ページ共通の初期化（セッション、セキュリティ用のヘッダー） |

守っていること:

- 操作はすべてPOSTで、トークン（CSRF対策）を確認する。教員の操作は、本人のデータかどうかも確認する
- 画面に文字を出すときは `h()`。DBから直接読んだタイトルなど（変換済みで保存されている）は `e()`
- `la-bo.work` の他のアプリも同じ localStorage を使うので、`localStorage.clear()` は使わず `Teach.store` を使う
- `.` や `_` で始まるファイルは、`teach/.htaccess` で直接開けないようにしている（Apacheの `AllowOverride` に `AuthConfig` が必要）
- 外部CDNは使わない。`bootstrap.php` の Content-Security-Policy で、読み込み元をこのサイトに限っている

## 別に開発しているアプリ

QRコードメーカーやタイマーなどは、`appTest`（別リポジトリ）のアプリです。右の列のCandy Boxから新しいタブで開きます。
コピーは持たないので、`appTest` を更新すればそのまま反映されます。そこに並べるアプリは `Contents/_apps.php`、開く処理は `js/launcher.js` にあります。

### 映す画面（プロジェクター）

投票ページや結果は `Teach.openWindow(URL)`（`js/display.js`）で別ウィンドウに出します。

- 枠の `display.php` の中で画面を切り替えるので、全画面のまま続けられる
- ChromeとEdgeでは、つながっている画面から出す先を選べる。選んだ画面はこのPCに覚える
- 選んでいなければ、操作していないほうの画面に出す。ほかのブラウザでは普通の窓が開く

### QRコード

回答用のQRコードは、QRコードメーカーの生成部分を取り出した `js/qr-maker.js` で描きます。
アプリ側を直したときは、`index.html` のスクリプトの先頭から「画面」の見出しの前までを貼り直します。
クリッカー（緑）、アンケート（赤茶）、コメントボード（紺）の色や模様は `js/common.js` の `qrDesigns`、中央の絵は `assets/illust/qr-*.svg` です。

### Candy Box（右の列のアプリ置き場）

右の欄に、`appTest` のアプリや利用者が登録したURLのアイコンを並べます（`js/launcher.js`）。
並びは利用者ごとに `users.launcher` に保存します。
新しいアプリを選べるようにするには、`teach/Contents/_apps.php` に1行足します。

### コメントボード

- 前もって作った設問は `boardQuestions` に保存する。募集を始めるときに `boards` へ写すので、あとで設問を直しても募集中のものは変わらない
- 募集は教員1人につき1件（`boards`）。新しく始めるか終了すると、投稿（`boardPosts`）も消える
- 先生の書き込み（スタンプ・一言・下線）は `boardPosts.marks` に保存する。スタンプの種類は `Contents/_stamps.php`
- 投稿は7日で自動的に消える（`lib/Model/Board.php` の `KEEP_DAYS`）
- 匿名の募集では、投稿した人や端末が分かる情報を保存しない
- 記録の書き出し（CSV・テキスト）は `Teach.saveCsv` と `Teach.saveFile`。サーバーを通さず端末に保存する。クリッカーとアンケートの集計も同じ
- 一覧は5秒、プロジェクターは3秒ごとに新しい内容を確認する。画面が隠れている間は通信しない

### 以前のデータベースを使うとき

`teachApp/config/` の `update-2026-12.sql`、`update-2026-12-marks.sql`、`update-2026-12-questions.sql` を、この順に1回ずつ実行すると、右の列のCandy Boxとコメントボードに必要な列と表が加わります。

## 同梱しているライブラリ

| 場所 | 版 | ライセンス |
|---|---|---|
| `assets/vendor/chart-4.4.2.min.js`（Chart.js） | 4.4.2 | MIT |
| `assets/vendor/xlsx-0.20.3.full.min.js`（SheetJS CE） | 0.20.3 | Apache-2.0 |
| `assets/fonts/`（M PLUS Rounded 1c、Oooh Baby。英数字のみ） | | SIL OFL 1.1 |
| `assets/icons/{cc,by,nc,sa}.svg` | | Creative Commons のマーク |

日本語は端末に入っている書体で表示します（日本語フォントは大きく、通信量の大半を占めていたため）。
`assets/illust/` のイラストは、このサイト用に作ったSVGです。

## ライセンス

このアプリは [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ja) で公開しています（全文は `LICENSE`）。
作者名を示し、営利を目的とせず、改変したものも同じ条件で公開する場合に、自由に使えます。
同梱しているライブラリとフォントには、それぞれのライセンスが適用されます（`THIRD-PARTY-LICENSES.txt`）。
