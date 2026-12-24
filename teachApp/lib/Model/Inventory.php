<?php

namespace Tech\Model;

// アンケートの質問（inventory, inventoryItems）と、回答（inventoryData）
class Inventory extends \Tech\Model
{
    // ---- 質問 ----

    // 本人のアンケートのID。他人のものや存在しないものは0
    public function ownId($user_id, $inventory_id)
    {
        return (int)$this->query('SELECT id FROM inventory WHERE id = ? AND user_id = ?', [(int)$inventory_id, $user_id])->fetchColumn();
    }

    public function findAll($user_id)
    {
        return $this->query('SELECT id, title, modified FROM inventory WHERE user_id = ? ORDER BY id', [$user_id])->fetchAll();
    }

    /**
     * アンケート1件（入力したときの文字）
     * groups: [['name' => グループ名, 'items' => [['id' => ID, 'text' => 質問文, 'reverse' => 逆転項目か], ...]], ...]
     */
    public function find($inventory_id)
    {
        $row = $this->query('SELECT title, instruction, anchor FROM inventory WHERE id = ?', [$inventory_id])->fetch();
        if (!$row) {
            return null;
        }
        $groups = [];
        foreach ($this->query('SELECT id, item, factor, reverse FROM inventoryItems WHERE inventory_id = ? ORDER BY id', [$inventory_id]) as $item) {
            $name = 'g:' . $item['factor']; // 数字だけのグループ名も文字列のキーとして扱う
            $groups[$name] ??= ['name' => $item['factor'], 'items' => []];
            $groups[$name]['items'][] = ['id' => (int)$item['id'], 'text' => $item['item'], 'reverse' => (bool)$item['reverse']];
        }
        return [
            'inventory_id' => (int)$inventory_id,
            'title' => $this->decode($row['title']),
            'instruction' => $this->decode($row['instruction']),
            'anchors' => json_decode((string)$row['anchor'], true) ?: [],
            'groups' => array_values($groups),
        ];
    }

    // 同じタイトルがあれば上書き、なければ追加し、IDを返す
    public function save($user_id, $title, $instruction, array $anchors, array $groups)
    {
        return $this->transaction(function () use ($user_id, $title, $instruction, $anchors, $groups) {
            $title = $this->encode($title);
            $values = [$this->encode($instruction), json_encode($anchors, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)];
            $id = (int)$this->query('SELECT id FROM inventory WHERE user_id = ? AND title = ?', [$user_id, $title])->fetchColumn();
            if ($id) {
                $this->_moveReference($id, count($anchors), array_column($groups, 'name'));
                $this->query('UPDATE inventory SET instruction = ?, anchor = ? WHERE id = ?', [...$values, $id]);
                $this->query('DELETE FROM inventoryItems WHERE inventory_id = ?', [$id]);
            } else {
                $this->query('INSERT INTO inventory (instruction, anchor, user_id, title) VALUES (?, ?, ?, ?)', [...$values, $user_id, $title]);
                $id = (int)$this->db->lastInsertId();
            }
            $stmt = $this->db->prepare('INSERT INTO inventoryItems (user_id, inventory_id, item, factor, reverse) VALUES (?, ?, ?, ?, ?)');
            foreach ($groups as $group) {
                foreach ($group['items'] as $item) {
                    $stmt->execute([$user_id, $id, $item['text'], $group['name'], (int)$item['reverse']]);
                }
            }
            return $id;
        });
    }

    public function delete($inventory_id)
    {
        $this->query('DELETE FROM inventory WHERE id = ?', [$inventory_id]);
    }

    public function deleteAll($user_id)
    {
        $this->query('DELETE FROM inventory WHERE user_id = ?', [$user_id]);
    }

    // ---- 比較する値（先行研究の平均値など。memo列にJSONで保存する） ----

    // ['label' => 名前, 'values' => [グループ1の値, ...]]。値を決めていないグループはnull。未設定ならnull
    public function reference($inventory_id)
    {
        $memo = $this->query('SELECT memo FROM inventory WHERE id = ?', [$inventory_id])->fetchColumn();
        $reference = json_decode((string)$memo, true);
        return is_array($reference) && isset($reference['label'], $reference['values']) ? $reference : null;
    }

    // $referenceがnullなら設定を消す
    public function setReference($inventory_id, ?array $reference)
    {
        $memo = $reference ? json_encode($reference, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) : null;
        $this->query('UPDATE inventory SET memo = ? WHERE id = ?', [$memo, $inventory_id]);
    }

    // アンケートを上書きする前に呼ぶ。値を同じ名前のグループへ引き継ぐ。選択肢の数が変わると尺度が変わるので消す
    private function _moveReference($inventory_id, $anchorCount, array $names)
    {
        $reference = $this->reference($inventory_id);
        if (!$reference) {
            return;
        }
        $old = $this->find($inventory_id);
        $values = [];
        foreach ($old['groups'] as $i => $group) {
            $values['g:' . $group['name']] = $reference['values'][$i] ?? null;
        }
        $reference['values'] = array_map(fn($name) => $values['g:' . $name] ?? null, $names);
        $keep = count($old['anchors']) === $anchorCount && array_filter($reference['values'], 'is_numeric');
        $this->setReference($inventory_id, $keep ? $reference : null);
    }

    // ---- 公開 ----

    // 公開中のアンケートのID。なければ0
    public function publishedId($prefix)
    {
        return (int)$this->query(
            'SELECT i.id FROM users u JOIN inventory i ON i.id = u.inventory_id AND i.user_id = u.id WHERE u.prefix = ?',
            [$prefix]
        )->fetchColumn();
    }

    public function publish($prefix, $inventory_id)
    {
        $this->query('UPDATE users SET inventory_id = ? WHERE prefix = ?', [$inventory_id, $prefix]);
    }

    public function isPublished($inventory_id)
    {
        return (bool)$this->query(
            'SELECT 1 FROM users u JOIN inventory i ON i.id = u.inventory_id AND i.user_id = u.id WHERE i.id = ? LIMIT 1',
            [$inventory_id]
        )->fetchColumn();
    }

    // ---- 回答（グループごとの平均点。長くは残さない） ----

    public function countGroups($inventory_id)
    {
        return count($this->find($inventory_id)['groups'] ?? []);
    }

    // 回答は1台の端末につき1件だけ残す。答え直すと前の回答は置き換わる
    public function saveScores($inventory_id, array $scores, $guest_id)
    {
        $this->transaction(function () use ($inventory_id, $scores, $guest_id) {
            $this->query('DELETE FROM inventoryData WHERE username = ?', [$guest_id]);
            $this->query(
                'INSERT INTO inventoryData (inventory_id, inventory_Scores, username) VALUES (?, ?, ?)',
                [$inventory_id, json_encode($scores), $guest_id]
            );
        });
    }

    // 全員の回答。[[グループ1の得点, グループ2の得点, ...], ...]。未回答のグループはnull
    private function _allScores($inventory_id, $count)
    {
        $all = [];
        foreach ($this->query('SELECT inventory_Scores FROM inventoryData WHERE inventory_id = ?', [$inventory_id]) as $row) {
            $scores = json_decode($this->decode($row['inventory_Scores']), true);
            // 質問グループを変更する前の回答は、数が合わないので含めない
            if (is_array($scores) && count($scores) === $count) {
                $all[] = array_map(fn($score) => is_numeric($score) ? (float)$score : null, array_values($scores));
            }
        }
        return $all;
    }

    // 回答した人数と、グループごとの回答者全員の平均点（回答がないグループはnull）
    public function summary($inventory_id)
    {
        $count = $this->countGroups($inventory_id);
        $all = $this->_allScores($inventory_id, $count);
        $averages = [];
        for ($i = 0; $i < $count; $i++) {
            $scores = array_filter(array_column($all, $i), fn($score) => $score !== null);
            $averages[] = $scores ? round(array_sum($scores) / count($scores), 2) : null;
        }
        return ['total' => count($all), 'averages' => $averages];
    }

    public function deleteScores($inventory_id)
    {
        return $this->query('DELETE FROM inventoryData WHERE inventory_id = ?', [$inventory_id])->rowCount();
    }
}
