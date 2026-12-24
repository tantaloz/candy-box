<?php

namespace Tech\Controller;

use Tech\Model\Board;
use Tech\Model\Clicker;
use Tech\Model\Inventory;
use Tech\Model\User;

/**
 * 教員用の画面と操作（teach/api.php?action=...）
 * 操作の対象は常にログイン中の本人。user_idやprefixは送信された値を使わない
 */
class Teacher extends \Tech\Controller
{
    // action名 => 処理するメソッド
    private const ACTIONS = [
        'saveClicker' => '_saveClicker',
        'getClicker' => '_getClicker',
        'setGroup' => '_setGroup',
        'deleteClicker' => '_deleteClicker',
        'deleteAllClickers' => '_deleteAllClickers',
        'startVoting' => '_startVoting',
        'stopVoting' => '_stopVoting',
        'resumeVoting' => '_resumeVoting',
        'voteResult' => '_voteResult',
        'deleteVotes' => '_deleteVotes',
        'saveInventory' => '_saveInventory',
        'getInventory' => '_getInventory',
        'deleteInventory' => '_deleteInventory',
        'deleteAllInventories' => '_deleteAllInventories',
        'publishInventory' => '_publishInventory',
        'inventoryResult' => '_inventoryResult',
        'saveReference' => '_saveReference',
        'deleteScores' => '_deleteScores',
        'saveQuestion' => '_saveQuestion',
        'deleteQuestion' => '_deleteQuestion',
        'startBoard' => '_startBoard',
        'stopBoard' => '_stopBoard',
        'resumeBoard' => '_resumeBoard',
        'endBoard' => '_endBoard',
        'boardPosts' => '_boardPosts',
        'boardScreen' => '_boardScreen',
        'showPost' => '_showPost',
        'hidePost' => '_hidePost',
        'showAllPosts' => '_showAllPosts',
        'hideAllPosts' => '_hideAllPosts',
        'markPost' => '_markPost',
        'deletePost' => '_deletePost',
        'saveLauncher' => '_saveLauncher',
        'withdraw' => '_withdraw',
    ];

    // 回答用ページを置くフォルダ
    private const GUEST_PAGES = ['clicker', 'inventory', 'board'];

    public function userId()
    {
        return (int)$_SESSION['me']->id;
    }

    public function username()
    {
        return $_SESSION['me']->username;
    }

    public function prefix()
    {
        return $_SESSION['me']->prefix;
    }

    // 画面を表示する前に呼ぶ
    public function requireLogin()
    {
        header('Cache-Control: no-store');
        if (!$this->isLoggedIn()) {
            $this->redirect('/login.php');
        }
    }

    // api.php から呼ぶ
    public function handleAction()
    {
        if (!$this->isLoggedIn()) {
            $this->respond(['status' => false, 'message' => 'ログインの有効期限が切れました。ログインし直してください'], 401);
        }
        $method = self::ACTIONS[$_GET['action'] ?? ''] ?? null;
        if ($_SERVER['REQUEST_METHOD'] !== 'POST' || $method === null) {
            $this->respond(['status' => false, 'message' => '不正な操作です'], 400);
        }
        $this->requireToken();
        try {
            $this->respond(['status' => true] + ($this->$method() ?? []));
        } catch (\PDOException $e) {
            error_log('エラー：' . $e->getMessage());
            $this->fail($e->getCode() === '22001' ? '文字数が多すぎます。短くしてください' : '保存できませんでした。時間をおいて再度お試しください');
        }
    }

    // ---- クリッカー ----

    private function _ownClicker()
    {
        $id = (new Clicker)->ownId($this->userId(), $this->post('table_id'));
        return $id ?: $this->fail('クリッカーが見つかりません');
    }

    private function _saveClicker()
    {
        $title = $this->post('title');
        $question = $this->post('question');
        $scales = $this->_textList($this->postArray('scales'));
        if ($title === '') {
            $this->fail('タイトルを入力してください');
        }
        if ($question === '') {
            $this->fail('質問内容を入力してください');
        }
        if (!$scales || count($scales) > 7 || in_array('', $scales, true)) {
            $this->fail('選択肢のラベルをAから順に入力してください');
        }
        return ['table_id' => (new Clicker)->save($this->userId(), $title, $question, $scales)];
    }

    // 文字列の配列にそろえる。末尾の空欄は取り除く
    private function _textList(array $values)
    {
        $list = array_map(fn($value) => is_scalar($value) ? trim((string)$value) : '', array_values($values));
        while ($list && end($list) === '') {
            array_pop($list);
        }
        return $list;
    }

    private function _getClicker()
    {
        return (new Clicker)->find($this->_ownClicker());
    }

    private function _setGroup()
    {
        (new Clicker)->setGroup($this->_ownClicker(), $this->post('group'));
    }

    private function _deleteClicker()
    {
        (new Clicker)->delete($this->_ownClicker());
    }

    private function _deleteAllClickers()
    {
        (new Clicker)->deleteAll($this->userId());
    }

    private function _startVoting()
    {
        $id = $this->_ownClicker();
        $clicker = new Clicker;
        $clicker->resetVotes($this->prefix());
        $clicker->setVotingId($this->prefix(), $id);
    }

    private function _stopVoting()
    {
        (new Clicker)->setVotingId($this->prefix(), 0);
    }

    private function _resumeVoting()
    {
        $id = $this->_ownClicker();
        $clicker = new Clicker;
        if (!$clicker->hasVoteTable($this->prefix())) {
            $this->fail('再開できる投票がありません。「投票開始」を押してください');
        }
        $clicker->setVotingId($this->prefix(), $id);
    }

    // 投票の対象は、投票データ、受付中のもの、画面が覚えているものの順に決める
    private function _voteResult()
    {
        $clicker = new Clicker;
        $id = $clicker->votedId($this->prefix())
            ?: $clicker->votingId($this->prefix())
            ?: (int)$this->post('table_id');
        $found = $clicker->find($clicker->ownId($this->userId(), $id));
        $votes = $clicker->countVotes($this->prefix());
        $counts = [];
        foreach ($found['scales'] ?? [] as $i => $_) {
            $counts[] = (int)($votes[$i + 1] ?? 0);
        }
        return ['clicker' => $found, 'total' => array_sum($votes), 'counts' => $counts];
    }

    private function _deleteVotes()
    {
        $clicker = new Clicker;
        $clicker->setVotingId($this->prefix(), 0);
        $clicker->dropVotes($this->prefix());
    }

    // ---- アンケート ----

    private function _ownInventory()
    {
        $id = (new Inventory)->ownId($this->userId(), $this->post('inventory_id'));
        return $id ?: $this->fail('アンケートが見つかりません');
    }

    private function _saveInventory()
    {
        $title = $this->post('title');
        $anchors = $this->_textList($this->postArray('anchors'));
        if ($title === '') {
            $this->fail('タイトルを入力してください');
        }
        if (count($anchors) < 2 || count($anchors) > 7 || in_array('', $anchors, true)) {
            $this->fail('選択肢のラベルを1から順に，2つ以上入力してください');
        }
        $groups = [];
        foreach ($this->postArray('groups') as $group) {
            $name = is_string($group['name'] ?? null) ? trim($group['name']) : '';
            $items = [];
            foreach (is_array($group['items'] ?? null) ? $group['items'] : [] as $item) {
                $text = is_string($item['text'] ?? null) ? trim($item['text']) : '';
                if ($text !== '') {
                    $items[] = ['text' => $text, 'reverse' => !empty($item['reverse'])];
                }
            }
            if ($name === '') {
                $this->fail('質問グループの名前を入力してください');
            }
            if (in_array($name, array_column($groups, 'name'), true)) {
                $this->fail("質問グループの名前「{$name}」が重複しています");
            }
            if (!$items) {
                $this->fail("質問グループ「{$name}」に質問文を入力してください");
            }
            $groups[] = ['name' => $name, 'items' => $items];
        }
        if (!$groups || count($groups) > 7) {
            $this->fail('質問グループを1〜7個設定してください');
        }
        return ['inventory_id' => (new Inventory)->save($this->userId(), $title, $this->post('instruction'), $anchors, $groups)];
    }

    private function _getInventory()
    {
        return (new Inventory)->find($this->_ownInventory());
    }

    private function _deleteInventory()
    {
        (new Inventory)->delete($this->_ownInventory());
    }

    private function _deleteAllInventories()
    {
        (new Inventory)->deleteAll($this->userId());
    }

    private function _publishInventory()
    {
        (new Inventory)->publish($this->prefix(), $this->_ownInventory());
    }

    // 公開中のアンケートの集計。公開していなければ inventory は null
    private function _inventoryResult()
    {
        $model = new Inventory;
        $id = $model->publishedId($this->prefix());
        return [
            'inventory' => $id ? $model->find($id) : null,
            'reference' => $model->reference($id),
        ] + $model->summary($id);
    }

    // 集計と比べる値（先行研究の平均値など）を保存する。すべて空欄なら設定を消す
    private function _saveReference()
    {
        $id = $this->_ownInventory();
        $model = new Inventory;
        $inventory = $model->find($id);
        $max = count($inventory['anchors']);
        $label = $this->post('label');
        $input = $this->postArray('values');
        if (count($input) !== count($inventory['groups'])) {
            $this->fail('アンケートの内容が変わっています。画面を読み込み直してください');
        }
        $values = [];
        foreach (array_values($input) as $i => $value) {
            if ($value === null || $value === '') {
                $values[] = null;
            } elseif (is_numeric($value) && $value >= 0 && $value <= $max) {
                $values[] = round((float)$value, 2);
            } else {
                $this->fail("「{$inventory['groups'][$i]['name']}」の値は，0〜{$max}の数字で入力してください");
            }
        }
        if (mb_strlen($label) > 50) {
            $this->fail('比較する値の名前は50文字以内で入力してください');
        }
        $isEmpty = array_filter($values, 'is_float') === [];
        $model->setReference($id, $isEmpty ? null : ['label' => $label ?: '先行研究の平均値', 'values' => $values]);
        return ['reference' => $model->reference($id)];
    }

    private function _deleteScores()
    {
        return ['deleted' => (new Inventory)->deleteScores($this->_ownInventory())];
    }

    // ---- コメントボード ----

    private function _boardId()
    {
        return (new Board)->find($this->prefix())['id'] ?? $this->fail('募集がありません。Step2から始めてください');
    }

    private function _boardTitle()
    {
        $title = $this->post('title');
        if ($title === '') {
            $this->fail('設問を入力してください');
        }
        if (mb_strlen($title) > 200) {
            $this->fail('設問は200文字以内で入力してください');
        }
        return $title;
    }

    // idがあれば書き直し、なければ追加する
    private function _saveQuestion()
    {
        $model = new Board;
        $title = $this->_boardTitle();
        $named = $this->post('named') === '1';
        $ids = array_map('intval', array_column($model->questions($this->userId()), 'id'));
        $id = (int)$this->post('id');
        if ($id) {
            if (!in_array($id, $ids, true)) {
                $this->fail('この設問は削除されています。「新しい設問を作る」から保存してください');
            }
            $model->updateQuestion($this->userId(), $id, $title, $named);
            return ['id' => $id];
        }
        if (count($ids) >= Board::MAX_QUESTIONS) {
            $this->fail('保存できる設問は' . Board::MAX_QUESTIONS . '件までです。使わない設問を削除してください');
        }
        return ['id' => $model->addQuestion($this->userId(), $title, $named)];
    }

    private function _deleteQuestion()
    {
        (new Board)->deleteQuestion($this->userId(), (int)$this->post('id'));
    }

    private function _startBoard()
    {
        (new Board)->start($this->userId(), $this->_boardTitle(), $this->post('named') === '1');
    }

    private function _stopBoard()
    {
        (new Board)->setOpen($this->userId(), false);
    }

    private function _resumeBoard()
    {
        (new Board)->setOpen($this->userId(), true);
    }

    private function _endBoard()
    {
        (new Board)->delete($this->userId());
    }

    // 一覧の更新用。投稿は after より新しいものだけを返し、通信を増やさない
    private function _boardPosts()
    {
        $model = new Board;
        $board = $model->find($this->prefix());
        return [
            'board' => $board,
            'posts' => $board ? $model->posts($board['id'], (int)$this->post('after')) : [],
            'shown' => $board ? array_column($model->shownPosts($board['id']), 'id') : [],
        ];
    }

    // プロジェクターの画面用
    private function _boardScreen()
    {
        $model = new Board;
        $board = $model->find($this->prefix());
        return ['title' => $board['title'] ?? '', 'posts' => $board ? $model->shownPosts($board['id']) : []];
    }

    private function _showPost()
    {
        (new Board)->show($this->_boardId(), (int)$this->post('post_id'));
    }

    private function _hidePost()
    {
        (new Board)->hide($this->_boardId(), (int)$this->post('post_id'));
    }

    private function _showAllPosts()
    {
        (new Board)->showAll($this->_boardId(), (int)$this->post('last_id'));
    }

    private function _hideAllPosts()
    {
        (new Board)->hideAll($this->_boardId());
    }

    // 先生の書き込み（スタンプ・一言・下線）を、まとめて置き換える
    private function _markPost()
    {
        $marks = $this->postArray('marks');
        $stamps = array_keys(require $_SERVER['DOCUMENT_ROOT'] . '/teach/Contents/_stamps.php');
        $note = is_string($marks['note'] ?? null) ? trim($marks['note']) : '';
        if (mb_strlen($note) > 100) {
            $this->fail('一言は100文字以内で入力してください');
        }
        $lines = [];
        $position = 0;
        foreach (is_array($marks['lines'] ?? null) ? $marks['lines'] : [] as $line) {
            [$start, $end] = is_array($line) ? [(int)($line[0] ?? 0), (int)($line[1] ?? 0)] : [0, 0];
            // 前から順で、重ならないものだけ
            if ($start >= $position && $end > $start && $end <= 1000 && count($lines) < 50) {
                $lines[] = [$start, $end];
                $position = $end;
            }
        }
        (new Board)->setMarks($this->_boardId(), (int)$this->post('post_id'), [
            'stamps' => array_values(array_intersect($stamps, is_array($marks['stamps'] ?? null) ? array_filter($marks['stamps'], 'is_string') : [])),
            'note' => $note,
            'lines' => $lines,
        ]);
    }

    private function _deletePost()
    {
        (new Board)->deletePost($this->_boardId(), (int)$this->post('post_id'));
    }

    // ---- Candy Box（右の列のアプリ置き場） ----

    // 置けるアプリの一覧（teach/Contents/_apps.php）
    private function _apps()
    {
        return require $_SERVER['DOCUMENT_ROOT'] . '/teach/Contents/_apps.php';
    }

    // Candy Boxの中身。まだ編集していない利用者には、よく使うものを並べておく
    public function launcher()
    {
        $items = (new User)->launcher($this->userId())
            ?? [['app' => 'timer'], ['app' => 'qr-maker'], ['app' => 'roulette'], ['app' => 'group-maker']];
        // 公開をやめたアプリは出さない
        return array_values(array_filter($items, fn($item) => !isset($item['app']) || isset($this->_apps()[$item['app']])));
    }

    private function _saveLauncher()
    {
        $items = [];
        foreach ($this->postArray('items') as $item) {
            if (is_string($item['app'] ?? null)) {
                if (!isset($this->_apps()[$item['app']])) {
                    $this->fail('登録できないアプリです。画面を読み込み直してください');
                }
                $items[] = ['app' => $item['app']];
                continue;
            }
            $name = is_string($item['name'] ?? null) ? trim($item['name']) : '';
            $url = is_string($item['url'] ?? null) ? trim($item['url']) : '';
            if ($name === '' || mb_strlen($name) > 20) {
                $this->fail('名前は20文字以内で入力してください');
            }
            // javascript: などを登録させない
            if (!preg_match('#\Ahttps?://[^\s/]+\S*\z#i', $url) || strlen($url) > 2000) {
                $this->fail("「{$name}」のURLを確認してください");
            }
            $color = (int)(is_scalar($item['color'] ?? null) ? $item['color'] : 1);
            $items[] = ['name' => $name, 'url' => $url, 'color' => max(1, min(6, $color))];
        }
        if (count($items) > 24) {
            $this->fail('Candy Boxに置けるのは24個までです');
        }
        (new User)->setLauncher($this->userId(), $items);
        return ['items' => $items];
    }

    // ---- 共通 ----

    // 回答用ページ（teach/clicker/<prefix>.php など）の場所
    private function _guestPage($dir)
    {
        if (!is_prefix($this->prefix())) {
            throw new \InvalidArgumentException('prefixの形式が不正です');
        }
        return $_SERVER['DOCUMENT_ROOT'] . "/teach/$dir/" . $this->prefix() . '.php';
    }

    // 教員ごとの回答用ページを、なければ作る。中身は index.php を読み込むだけ
    public function prepareGuestPages()
    {
        foreach (self::GUEST_PAGES as $dir) {
            $file = $this->_guestPage($dir);
            if (!is_file($file)) {
                file_put_contents($file, "<?php \$prefix = '{$this->prefix()}'; include __DIR__ . '/index.php';\n", LOCK_EX);
            }
        }
    }

    private function _withdraw()
    {
        if (!(new User)->withdraw($this->userId())) {
            $this->fail('登録を解除できませんでした');
        }
        // 投票テーブルと回答用ページも残さない
        (new Clicker)->dropVotes($this->prefix());
        foreach (self::GUEST_PAGES as $dir) {
            $file = $this->_guestPage($dir);
            if (is_file($file)) {
                unlink($file);
            }
        }
    }
}
