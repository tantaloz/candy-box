<?php
// 回答者用の操作の受け口。処理は teachApp/lib/Controller/Guest.php
require_once __DIR__ . '/../../teachApp/config/config.php';
(new Tech\Controller\Guest)->handleAction();
