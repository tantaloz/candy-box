<?php

namespace Tech\Controller;

use Tech\Model\Board;
use Tech\Model\Clicker;
use Tech\Model\Inventory;

// 回答者（児童・生徒）用の画面と操作（teach/guest-api.php?action=...）。ログインは不要
class Guest extends \Tech\Controller
{
    private const ACTIONS = [
        'vote' => '_vote',
        'submitScores' => '_submitScores',
        'averages' => '_averages',
        'post' => '_post',
    ];

    private const COOKIE = 'guest_id';
    private const COOKIE_DAYS = 10;

    // 回答用ページを表示する前に呼ぶ。端末を見分けるためのIDを返す
    public function start($prefix)
    {
        if (!is_prefix($prefix)) {
            http_response_code(404);
            exit('ページが見つかりません');
        }
        header('Cache-Control: no-store');
        $guest_id = $_COOKIE[self::COOKIE] ?? '';
        if (!$this->_isGuestId($guest_id)) {
            $guest_id = bin2hex(random_bytes(16));
            setcookie(self::COOKIE, $guest_id, [
                'expires' => time() + self::COOKIE_DAYS * 86400,
                'path' => '/',
                'secure' => !empty($_SERVER['HTTPS']),
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
        }
        return $guest_id;
    }

    // guest-api.php から呼ぶ
    public function handleAction()
    {
        $method = self::ACTIONS[$_GET['action'] ?? ''] ?? null;
        if ($_SERVER['REQUEST_METHOD'] !== 'POST' || $method === null) {
            $this->respond(['status' => false, 'message' => '不正な操作です'], 400);
        }
        $this->requireToken();
        try {
            $this->respond(['status' => true] + ($this->$method() ?? []));
        } catch (\PDOException $e) {
            error_log('エラー：' . $e->getMessage());
            $this->fail('送信できませんでした。時間をおいて再度お試しください');
        }
    }

    private function _isGuestId($guest_id)
    {
        return is_string($guest_id) && preg_match('/\A[0-9A-Za-z]{1,64}\z/', $guest_id) === 1;
    }

    private function _guestId()
    {
        $guest_id = $this->post('guest_id');
        return $this->_isGuestId($guest_id) ? $guest_id : $this->fail('画面を再読み込みしてください');
    }

    private function _vote()
    {
        $prefix = $this->post('prefix');
        $guest_id = $this->_guestId();
        $vote = $this->post('vote');
        $clicker = new Clicker;
        $id = is_prefix($prefix) ? $clicker->votingId($prefix) : 0;
        if ($id === 0) {
            $this->fail('現在，投票を受け付けていません');
        }
        // 前の質問の画面を開いたままの場合
        if ((string)$id !== $this->post('table_id')) {
            $this->fail('質問が変わりました。Reloadを押してください');
        }
        if (!ctype_digit($vote) || $vote < 1 || $vote > count($clicker->find($id)['scales'] ?? [])) {
            $this->fail('選択肢を選んでください');
        }
        if (!$clicker->vote($prefix, $id, (int)$vote, $guest_id)) {
            $this->fail('この端末からはすでに投票済みです');
        }
    }

    private function _publishedInventory()
    {
        $id = (int)$this->post('inventory_id');
        return (new Inventory)->isPublished($id) ? $id : $this->fail('このアンケートは公開を終了しました');
    }

    private function _submitScores()
    {
        $id = $this->_publishedInventory();
        $guest_id = $this->_guestId();
        $inventory = new Inventory;
        $scores = $this->postArray('scores');
        if (!array_is_list($scores) || count($scores) !== $inventory->countGroups($id)) {
            $this->fail('アンケートの内容が変わりました。画面を再読み込みしてください');
        }
        // グループごとの平均点（1〜7）。未回答のグループはnull
        foreach ($scores as &$score) {
            if ($score !== null && (!is_numeric($score) || $score < 1 || $score > 7)) {
                $this->fail('回答を送信できませんでした');
            }
            $score = $score === null ? null : number_format((float)$score, 2, '.', '');
        }
        unset($score);
        $inventory->saveScores($id, $scores, $guest_id);
        return ['averages' => $inventory->summary($id)['averages']];
    }

    // コメントボードへの投稿
    private function _post()
    {
        $model = new Board;
        $prefix = $this->post('prefix');
        $board = is_prefix($prefix) ? $model->find($prefix) : null;
        if (!$board || !$board['is_open']) {
            $this->fail('現在，投稿を受け付けていません');
        }
        // 前の設問の画面を開いたままの場合
        if ((string)$board['id'] !== $this->post('board_id')) {
            $this->fail('設問が変わりました。画面を再読み込みしてください');
        }
        $body = str_replace("\r\n", "\n", $this->post('body'));
        $name = $this->post('name');
        if ($body === '' || mb_strlen($body) > 300) {
            $this->fail('コメントを300文字以内で入力してください');
        }
        if ($board['named'] && ($name === '' || mb_strlen($name) > 20)) {
            $this->fail('名前を20文字以内で入力してください');
        }
        if ($board['total'] >= Board::MAX_POSTS) {
            $this->fail('投稿がいっぱいになりました。先生に知らせてください');
        }
        // 連打やいたずらを抑える。時刻はこの端末との通信の間だけ覚えておき、投稿には残さない
        if (time() - ($_SESSION['posted_at'] ?? 0) < 3) {
            $this->fail('少し時間をおいてから，もう一度送ってください');
        }
        $_SESSION['posted_at'] = time();
        $model->post($board['id'], $board['named'] ? $name : null, $body);
    }

    private function _averages()
    {
        return ['averages' => (new Inventory)->summary($this->_publishedInventory())['averages']];
    }
}
