<?php

namespace Tech\Model;

class User extends \Tech\Model
{
    public function create($username, $password)
    {
        $this->query(
            'INSERT INTO users (username, password, prefix) VALUES (?, ?, ?)',
            [$this->encode($username), password_hash($password, PASSWORD_DEFAULT), $this->_newPrefix()]
        );
    }

    // まだ使われていないprefixを作る
    private function _newPrefix()
    {
        do {
            $prefix = bin2hex(random_bytes(5));
        } while ($this->query('SELECT 1 FROM users WHERE prefix = ?', [$prefix])->fetchColumn());
        return $prefix;
    }

    // ユーザー情報。ユーザーネームかパスワードが違えばnull
    public function login($username, $password)
    {
        $user = $this->query(
            'SELECT id, username, password, prefix FROM users WHERE username = ?',
            [$this->encode($username)]
        )->fetchObject();

        // 以前の登録では & や < などを変換してから保存していたため、その形でも照合する
        if (
            !$user
            || (!password_verify($password, $user->password) && !password_verify(h($password), $user->password))
        ) {
            return null;
        }

        // セッションに保存されるため、ハッシュは含めない
        unset($user->password);
        return $user;
    }

    // Candy Box（右の列のアプリ置き場）の中身。一度も保存していなければnull
    public function launcher($user_id)
    {
        return json_decode((string)$this->query('SELECT launcher FROM users WHERE id = ?', [$user_id])->fetchColumn(), true);
    }

    public function setLauncher($user_id, array $items)
    {
        $this->query('UPDATE users SET launcher = ? WHERE id = ?', [json_encode($items, JSON_UNESCAPED_UNICODE), $user_id]);
    }

    // 登録解除。本人のデータをすべて削除する
    public function withdraw($user_id)
    {
        return $this->transaction(function () use ($user_id) {
            // usersを参照している行が残っていると削除できないため、先に消す
            foreach (['inventoryItems', 'inventory', 'clickerScale', 'clicker'] as $table) {
                $this->query("DELETE FROM $table WHERE user_id = ?", [$user_id]);
            }
            return $this->query('DELETE FROM users WHERE id = ?', [$user_id])->rowCount() === 1;
        });
    }
}
