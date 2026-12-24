<?php
// Tech\Model\User → lib/Model/User.php のように、クラス名に合うファイルを読み込む
spl_autoload_register(function ($class) {
    $file = __DIR__ . '/../lib/' . str_replace('\\', '/', substr($class, strlen('Tech\\'))) . '.php';
    if (str_starts_with($class, 'Tech\\') && is_file($file)) {
        require $file;
    }
});
