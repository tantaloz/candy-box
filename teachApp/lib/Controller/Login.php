<?php

namespace Tech\Controller;

class Login extends \Tech\Controller
{
    public function run()
    {
        if ($this->isLoggedIn()) {
            $this->redirect('/');
        }
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->_login();
        }
    }

    private function _login()
    {
        $username = $this->rawPost('username');
        $password = $this->rawPost('password');
        $this->setValue('username', $username);
        if (!$this->hasValidToken()) {
            $this->setError('login', '画面の有効期限が切れました。もう一度お試しください');
            return;
        }
        if ($username === '' || $password === '') {
            $this->setError('login', 'ユーザーネームとパスワードを入力してください');
            return;
        }
        $throttle = new \Tech\LoginThrottle($username);
        if ($throttle->isBlocked()) {
            $this->setError('login', 'ログインの失敗が続いたため、一時的に受け付けていません。10分ほどおいてお試しください');
            return;
        }
        $user = (new \Tech\Model\User)->login($username, $password);
        if (!$user) {
            $throttle->fail();
            $this->setError('login', 'ユーザーネームまたはパスワードが違います');
            return;
        }

        $throttle->clear();
        session_regenerate_id(true);
        $_SESSION['me'] = $user;
        $this->redirect('/');
    }
}
