<?php
// 教員用の操作の受け口。処理は teachApp/lib/Controller/Teacher.php
require_once __DIR__ . '/../../teachApp/config/config.php';
(new Tech\Controller\Teacher)->handleAction();
