<?php

namespace Tech;

// パスワードの総当たりを防ぐ。同じ接続元・同じユーザーネームでの失敗が続いたら、しばらく受け付けない
class LoginThrottle
{
    private const MAX_FAILURES = 10;
    private const WINDOW = 600; // 秒

    private $_file;

    public function __construct($username)
    {
        $dir = sys_get_temp_dir() . '/teach-login';
        if (!is_dir($dir)) {
            @mkdir($dir, 0700, true);
        }
        $this->_file = $dir . '/' . hash('sha256', DSN . "\0" . $username . "\0" . ($_SERVER['REMOTE_ADDR'] ?? ''));
    }

    private function _failures()
    {
        $times = is_file($this->_file) ? file($this->_file, FILE_IGNORE_NEW_LINES) : [];
        return array_filter($times, fn($time) => (int)$time > time() - self::WINDOW);
    }

    public function isBlocked()
    {
        return count($this->_failures()) >= self::MAX_FAILURES;
    }

    public function fail()
    {
        file_put_contents($this->_file, implode("\n", [...$this->_failures(), time()]) . "\n", LOCK_EX);
    }

    public function clear()
    {
        if (is_file($this->_file)) {
            unlink($this->_file);
        }
    }
}
