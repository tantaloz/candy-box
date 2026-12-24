<?php

namespace Tech;

class Controller
{
    private $_errors = [];
    private $_values = [];

    public function __construct()
    {
        if (!isset($_SESSION['token'])) {
            $_SESSION['token'] = bin2hex(random_bytes(32));
        }
    }

    // 画面に出すエラーと、入力し直すときに残す値
    protected function setError($key, $error)
    {
        $this->_errors[$key] = $error;
    }

    public function getError($key)
    {
        return $this->_errors[$key] ?? '';
    }

    protected function setValue($key, $value)
    {
        $this->_values[$key] = $value;
    }

    public function getValue($key)
    {
        return $this->_values[$key] ?? '';
    }

    protected function hasError()
    {
        return $this->_errors !== [];
    }

    protected function isLoggedIn()
    {
        return !empty($_SESSION['me']);
    }

    // 送信された文字列。ないときは空文字
    protected function post($key)
    {
        $value = $_POST[$key] ?? '';
        return is_string($value) ? trim($value) : '';
    }

    // 前後の空白も残した、送信されたままの文字列（ユーザーネームとパスワード用）
    protected function rawPost($key)
    {
        return is_string($_POST[$key] ?? null) ? $_POST[$key] : '';
    }

    // JSON形式で送信された配列。形式が違うときは空の配列
    protected function postArray($key)
    {
        $value = json_decode($this->post($key), true);
        return is_array($value) ? $value : [];
    }

    // 送信元がこのサイトの画面かどうか（CSRF対策）
    public function hasValidToken()
    {
        return hash_equals($_SESSION['token'], $this->post('token'));
    }

    protected function requireToken()
    {
        if (!$this->hasValidToken()) {
            $this->respond(['status' => false, 'message' => '画面の有効期限が切れました。再読み込みしてください'], 403);
        }
    }

    protected function respond(array $data, $code = 200)
    {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }

    protected function fail($message)
    {
        $this->respond(['status' => false, 'message' => $message]);
    }

    protected function redirect($path)
    {
        header('Location: ' . SITE_URL . $path);
        exit;
    }
}
