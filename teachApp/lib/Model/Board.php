<?php

namespace Tech\Model;

// コメントボードの設問（boardQuestions）、募集（boards。教員1人につき1件）、投稿（boardPosts）
// 文字は変換せずそのまま保存する。画面に出すときに h() や textContent で安全にする
class Board extends \Tech\Model
{
    public const MAX_POSTS = 500;
    public const MAX_QUESTIONS = 200;
    private const KEEP_DAYS = 7;

    // ---- 設問（前もって作って保存しておくもの） ----

    public function questions($user_id)
    {
        return $this->query('SELECT id, title, named FROM boardQuestions WHERE user_id = ? ORDER BY id', [$user_id])->fetchAll();
    }

    public function addQuestion($user_id, $title, $named)
    {
        $this->query('INSERT INTO boardQuestions (user_id, title, named) VALUES (?, ?, ?)', [$user_id, $title, (int)$named]);
        return (int)$this->db->lastInsertId();
    }

    public function updateQuestion($user_id, $id, $title, $named)
    {
        $this->query('UPDATE boardQuestions SET title = ?, named = ? WHERE id = ? AND user_id = ?', [$title, (int)$named, $id, $user_id]);
    }

    public function deleteQuestion($user_id, $id)
    {
        $this->query('DELETE FROM boardQuestions WHERE id = ? AND user_id = ?', [$id, $user_id]);
    }

    // ---- 募集 ----

    // ['id', 'title', 'named' => 記名か, 'is_open' => 受付中か, 'total' => 投稿の数]。なければnull
    public function find($prefix)
    {
        $this->_deleteOldPosts();
        $row = $this->query(
            'SELECT b.id, b.title, b.named, b.is_open, (SELECT COUNT(*) FROM boardPosts p WHERE p.board_id = b.id) AS total
            FROM boards b JOIN users u ON u.id = b.user_id WHERE u.prefix = ?',
            [$prefix]
        )->fetch();
        return $row ? [
            'id' => (int)$row['id'],
            'title' => $row['title'],
            'named' => (bool)$row['named'],
            'is_open' => (bool)$row['is_open'],
            'total' => (int)$row['total'],
        ] : null;
    }

    // 前の募集と投稿を消して、新しく始める
    public function start($user_id, $title, $named)
    {
        $this->transaction(function () use ($user_id, $title, $named) {
            $this->delete($user_id);
            $this->query('INSERT INTO boards (user_id, title, named) VALUES (?, ?, ?)', [$user_id, $title, (int)$named]);
        });
    }

    public function setOpen($user_id, $isOpen)
    {
        $this->query('UPDATE boards SET is_open = ? WHERE user_id = ?', [(int)$isOpen, $user_id]);
    }

    // 投稿も一緒に消える
    public function delete($user_id)
    {
        $this->query('DELETE FROM boards WHERE user_id = ?', [$user_id]);
    }

    // ---- 投稿（長くは残さない） ----

    private function _deleteOldPosts()
    {
        $this->query('DELETE FROM boardPosts WHERE created < NOW() - INTERVAL ' . self::KEEP_DAYS . ' DAY');
    }

    // $nameは匿名ならnull。誰の投稿かが分かる情報は、ほかに何も保存しない
    public function post($board_id, $name, $body)
    {
        $this->query('INSERT INTO boardPosts (board_id, name, body) VALUES (?, ?, ?)', [$board_id, $name, $body]);
    }

    // 先生の書き込みを配列に直す。
    // ['stamps' => スタンプの名前, 'note' => 先生の一言, 'lines' => 下線 [[始まり, 終わり], ...]]
    private function _withMarks(array $posts)
    {
        foreach ($posts as &$post) {
            $post['marks'] = json_decode((string)$post['marks'], true) ?? ['stamps' => [], 'note' => '', 'lines' => []];
        }
        return $posts;
    }

    public function setMarks($board_id, $post_id, array $marks)
    {
        $this->query('UPDATE boardPosts SET marks = ? WHERE id = ? AND board_id = ?', [json_encode($marks, JSON_UNESCAPED_UNICODE), $post_id, $board_id]);
    }

    // $afterより新しい投稿。古い順
    public function posts($board_id, $after = 0)
    {
        return $this->_withMarks($this->query(
            "SELECT id, name, body, marks, DATE_FORMAT(created, '%Y-%m-%d %H:%i') AS time FROM boardPosts WHERE board_id = ? AND id > ? ORDER BY id",
            [$board_id, $after]
        )->fetchAll());
    }

    // プロジェクターに出す投稿。選んだ順（shownは選んだ順の番号。0は出さない）
    public function shownPosts($board_id)
    {
        return $this->_withMarks($this->query('SELECT id, name, body, marks FROM boardPosts WHERE board_id = ? AND shown > 0 ORDER BY shown, id', [$board_id])->fetchAll());
    }

    public function show($board_id, $post_id)
    {
        $next = 1 + (int)$this->query('SELECT MAX(shown) FROM boardPosts WHERE board_id = ?', [$board_id])->fetchColumn();
        $this->query('UPDATE boardPosts SET shown = ? WHERE id = ? AND board_id = ? AND shown = 0', [$next, $post_id, $board_id]);
    }

    public function hide($board_id, $post_id)
    {
        $this->query('UPDATE boardPosts SET shown = 0 WHERE id = ? AND board_id = ?', [$post_id, $board_id]);
    }

    // まだ映していない投稿を、届いた順にすべて映す。$last_idより後に届いたものは含めない
    public function showAll($board_id, $last_id)
    {
        $last = (int)$this->query('SELECT MAX(shown) FROM boardPosts WHERE board_id = ?', [$board_id])->fetchColumn();
        // 同じ番号のものは、届いた順（id順）に並ぶ
        $this->query('UPDATE boardPosts SET shown = ? WHERE board_id = ? AND shown = 0 AND id <= ?', [$last + 1, $board_id, $last_id]);
    }

    public function hideAll($board_id)
    {
        $this->query('UPDATE boardPosts SET shown = 0 WHERE board_id = ?', [$board_id]);
    }

    public function deletePost($board_id, $post_id)
    {
        $this->query('DELETE FROM boardPosts WHERE id = ? AND board_id = ?', [$post_id, $board_id]);
    }
}
