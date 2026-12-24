<?php

namespace Tech\Controller;

class Signup extends \Tech\Controller
{
    public function run()
    {
        if ($this->isLoggedIn()) {
            $this->redirect('/');
        }
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->_signup();
        }
    }

    private function _signup()
    {
        $username = $this->rawPost('username');
        $password = $this->rawPost('password');
        $this->setValue('username', $username);

        if (!$this->hasValidToken()) {
            $this->setError('username', '画面の有効期限が切れました。もう一度お試しください');
        }
        if (trim($username) === '') {
            $this->setError('username', 'ユーザーネームを入力してください');
        }
        if (!preg_match('/\A(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{6,}\z/s', $password)) {
            $this->setError('password', '半角の英大文字，英小文字，数字がそれぞれ1文字以上含まれる，6文字以上のパスワードを設定してください');
        }
        if ($this->hasError()) {
            return;
        }

        try {
            (new \Tech\Model\User)->create($username, $password);
        } catch (\PDOException $e) {
            if ($e->getCode() === '23000') {
                $this->setError('username', 'このユーザーネームは既に使用されています');
            } else {
                error_log('エラー：' . $e->getMessage());
                $this->setError('username', '登録できませんでした。ユーザーネームが長すぎる場合は短くしてください');
            }
            return;
        }
        $this->redirect('/login.php');
    }
}
