<?php

namespace Tech\Model;

// クリッカーの質問（clicker, clickerScale）と、投票（教員ごとの投票テーブル）
class Clicker extends \Tech\Model
{
    // ---- 質問 ----

    // 本人のクリッカーのID。他人のものや存在しないものは0
    public function ownId($user_id, $table_id)
    {
        return (int)$this->query('SELECT id FROM clicker WHERE id = ? AND user_id = ?', [(int)$table_id, $user_id])->fetchColumn();
    }

    public function findAll($user_id, $order = 'id')
    {
        $order = $order === 'modified' ? 'modified DESC, id DESC' : 'id';
        return $this->query("SELECT id, clickername, groupname, modified FROM clicker WHERE user_id = ? ORDER BY $order", [$user_id])->fetchAll();
    }

    // タイトル・質問・選択肢（入力したときの文字）
    public function find($table_id)
    {
        $row = $this->query('SELECT clickername, question FROM clicker WHERE id = ?', [$table_id])->fetch();
        if (!$row) {
            return null;
        }
        $scales = $this->query('SELECT clickerscale FROM clickerScale WHERE table_id = ? ORDER BY id', [$table_id])->fetchAll(\PDO::FETCH_COLUMN);
        return [
            'table_id' => (int)$table_id,
            'title' => $this->decode($row['clickername']),
            'question' => $this->decode($row['question']),
            'scales' => array_map([$this, 'decode'], $scales),
        ];
    }

    // 同じタイトルがあれば上書き、なければ追加し、IDを返す
    public function save($user_id, $title, $question, array $scales)
    {
        return $this->transaction(function () use ($user_id, $title, $question, $scales) {
            $title = $this->encode($title);
            $question = $this->encode($question);
            $id = (int)$this->query('SELECT id FROM clicker WHERE user_id = ? AND clickername = ?', [$user_id, $title])->fetchColumn();
            if ($id) {
                $this->query('UPDATE clicker SET question = ? WHERE id = ?', [$question, $id]);
                $this->query('DELETE FROM clickerScale WHERE table_id = ?', [$id]);
            } else {
                $this->query('INSERT INTO clicker (user_id, clickername, question) VALUES (?, ?, ?)', [$user_id, $title, $question]);
                $id = (int)$this->db->lastInsertId();
            }
            $stmt = $this->db->prepare('INSERT INTO clickerScale (user_id, table_id, clickerscale) VALUES (?, ?, ?)');
            foreach ($scales as $scale) {
                $stmt->execute([$user_id, $id, $this->encode($scale)]);
            }
            return $id;
        });
    }

    public function setGroup($table_id, $group)
    {
        $this->query('UPDATE clicker SET groupname = ? WHERE id = ?', [$this->encode($group), $table_id]);
    }

    public function delete($table_id)
    {
        $this->query('DELETE FROM clicker WHERE id = ?', [$table_id]);
    }

    public function deleteAll($user_id)
    {
        $this->query('DELETE FROM clicker WHERE user_id = ?', [$user_id]);
    }

    // ---- 投票の受付 ----

    // 受付中のクリッカーのID。停止中は0
    public function votingId($prefix)
    {
        return (int)$this->query('SELECT clickerstatus FROM users WHERE prefix = ?', [$prefix])->fetchColumn();
    }

    public function setVotingId($prefix, $table_id)
    {
        $this->query('UPDATE users SET clickerstatus = ? WHERE prefix = ?', [(int)$table_id, $prefix]);
    }

    // 投票テーブル名。形式が違う値は実行前に止める
    private function _voteTable($prefix)
    {
        if (!is_prefix($prefix)) {
            throw new \InvalidArgumentException('prefixの形式が不正です');
        }
        return "`$prefix`";
    }

    public function hasVoteTable($prefix)
    {
        return (bool)$this->query(
            'SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?',
            [$prefix]
        )->fetchColumn();
    }

    public function dropVotes($prefix)
    {
        $this->db->exec('DROP TABLE IF EXISTS ' . $this->_voteTable($prefix));
    }

    // 前回の投票を消し、空の投票テーブルを作る
    public function resetVotes($prefix)
    {
        $table = $this->_voteTable($prefix);
        $this->dropVotes($prefix);
        $this->db->exec("CREATE TABLE $table (
            id INT NOT NULL AUTO_INCREMENT,
            vote VARCHAR(255),
            table_id INT,
            created DATETIME DEFAULT CURRENT_TIMESTAMP,
            modified DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            guest_id VARCHAR(255) UNIQUE,
            PRIMARY KEY(id),
            FOREIGN KEY(table_id) REFERENCES clicker(id) ON DELETE CASCADE ON UPDATE CASCADE
        )");
    }

    // 1票を記録する。同じ端末がすでに投票していればfalse
    public function vote($prefix, $table_id, $vote, $guest_id)
    {
        try {
            $this->query(
                'INSERT INTO ' . $this->_voteTable($prefix) . ' (table_id, vote, guest_id) VALUES (?, ?, ?)',
                [$table_id, $vote, $guest_id]
            );
            return true;
        } catch (\PDOException $e) {
            if ($e->getCode() === '23000') {
                return false;
            }
            throw $e;
        }
    }

    // 投票されたクリッカーのID。1票もなければ0
    public function votedId($prefix)
    {
        if (!$this->hasVoteTable($prefix)) {
            return 0;
        }
        return (int)$this->query('SELECT table_id FROM ' . $this->_voteTable($prefix) . ' LIMIT 1')->fetchColumn();
    }

    // 選択肢の番号(1〜7) => 人数
    public function countVotes($prefix)
    {
        if (!$this->hasVoteTable($prefix)) {
            return [];
        }
        return $this->query('SELECT vote, COUNT(*) FROM ' . $this->_voteTable($prefix) . ' GROUP BY vote')->fetchAll(\PDO::FETCH_KEY_PAIR);
    }
}
