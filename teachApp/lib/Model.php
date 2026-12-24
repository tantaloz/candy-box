<?php

namespace Tech;

class Model
{
    private static $_connection;
    protected $db;

    public function __construct()
    {
        self::$_connection ??= $this->_connect();
        $this->db = self::$_connection;
    }

    private function _connect()
    {
        try {
            return new \PDO(DSN, DB_USERNAME, DB_USERPASS, [
                \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
                \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
            ]);
        } catch (\PDOException $e) {
            error_log('エラー：' . $e->getMessage());
            http_response_code(503);
            exit('データベースに接続できません。時間をおいて再度お試しください。');
        }
    }

    protected function query($sql, array $params = [])
    {
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }

    // まとめて実行し、途中で失敗したらすべて取り消す
    protected function transaction(callable $callback)
    {
        $this->db->beginTransaction();
        try {
            $result = $callback();
            $this->db->commit();
            return $result;
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    // 名前・タイトル・質問文などは、以前からHTML用に変換した形で保存している。
    // 既存のデータと照合できるよう同じ形で保存し、入力欄に戻すときに元の文字へ直す
    protected function encode($s)
    {
        return h($s);
    }

    protected function decode($s)
    {
        return htmlspecialchars_decode((string)$s, ENT_QUOTES);
    }
}
