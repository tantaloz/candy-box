-- 授業支援ツールのデータベース（稼働中の構造と同じ）
-- 使い方: パスワードを決めて書き換え、mysql -u root < init.sql
CREATE DATABASE TeachTools DEFAULT CHARACTER SET utf8mb4;
CREATE USER 'TeachUser'@'localhost' IDENTIFIED BY 'CHANGE_ME';
-- 投票を始めるたびに投票テーブルを作り直すため、CREATE と DROP も必要
GRANT ALL PRIVILEGES ON TeachTools.* TO 'TeachUser'@'localhost';

USE TeachTools;

-- 教員。prefix は回答ページのファイル名と投票テーブル名、clickerstatus は投票受付中のクリッカーのID（0は停止中）、inventory_id は公開中のアンケートのID、launcher はCandy Box（右の列のアプリ置き場）の中身（JSON）
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `created` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `modified` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `prefix` varchar(255) DEFAULT NULL,
  `clickerstatus` varchar(255) DEFAULT NULL,
  `inventory_id` varchar(80) DEFAULT NULL,
  `inventory_status` varchar(80) DEFAULT NULL,
  `launcher` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`username`),
  UNIQUE KEY `prefix` (`prefix`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- クリッカー
CREATE TABLE `clicker` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `clickername` varchar(255) DEFAULT NULL,
  `created` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `modified` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `question` varchar(512) DEFAULT NULL,
  `groupname` varchar(80) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `clicker_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- クリッカーの選択肢
CREATE TABLE `clickerScale` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `table_id` int DEFAULT NULL,
  `clickerscale` varchar(255) DEFAULT NULL,
  `created` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `modified` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `table_id` (`table_id`),
  KEY `clickerScale_ibfk_1` (`user_id`),
  CONSTRAINT `clickerScale_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `clickerScale_ibfk_2` FOREIGN KEY (`table_id`) REFERENCES `clicker` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 選択肢を保存したら、クリッカーの更新日時も新しくする
CREATE TRIGGER update_clicker_modified AFTER INSERT ON clickerScale FOR EACH ROW
UPDATE clicker SET modified = CURRENT_TIMESTAMP WHERE id = NEW.table_id;

-- アンケート。anchor は選択肢のラベル（JSON）、memo は集計と比べる値（先行研究の平均値など。JSON）
CREATE TABLE `inventory` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `instruction` varchar(255) DEFAULT NULL,
  `created` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `anchor` varchar(512) DEFAULT NULL,
  `memo` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`,`title`),
  CONSTRAINT `inventory_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- アンケートの質問。factor はグループ名
CREATE TABLE `inventoryItems` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `inventory_id` int DEFAULT NULL,
  `item` varchar(255) DEFAULT NULL,
  `factor` varchar(255) DEFAULT NULL,
  `reverse` tinyint(1) DEFAULT NULL,
  `created` datetime DEFAULT CURRENT_TIMESTAMP,
  `modified` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `inventory_id` (`inventory_id`),
  CONSTRAINT `inventoryItems_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `inventoryItems_ibfk_2` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- アンケートの回答（グループごとの平均点のJSON）。username は回答した端末のID
CREATE TABLE `inventoryData` (
  `id` int NOT NULL AUTO_INCREMENT,
  `inventory_id` int DEFAULT NULL,
  `inventory_Scores` varchar(512) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `created` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  KEY `inventory_id` (`inventory_id`),
  CONSTRAINT `inventoryData_ibfk_1` FOREIGN KEY (`inventory_id`) REFERENCES `inventory` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- コメントボードの募集。教員1人につき1件。named は記名、is_open は受付中
CREATE TABLE `boards` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `named` tinyint(1) NOT NULL DEFAULT 0,
  `is_open` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `boards_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- コメントボードの設問。前もって作って保存しておくもの。named は記名
CREATE TABLE `boardQuestions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `named` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `boardQuestions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- コメントボードの投稿。name は記名のときだけ。shown はプロジェクターに出す順（0は出さない）。marks は先生の書き込み（JSON）
CREATE TABLE `boardPosts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `board_id` int NOT NULL,
  `name` varchar(50) DEFAULT NULL,
  `body` varchar(500) NOT NULL,
  `shown` int NOT NULL DEFAULT 0,
  `marks` text,
  `created` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `board_id` (`board_id`),
  KEY `created` (`created`),
  CONSTRAINT `boardPosts_ibfk_1` FOREIGN KEY (`board_id`) REFERENCES `boards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 投票テーブル（テーブル名は教員の prefix）は、投票を始めるときにアプリが作る（lib/Model/Clicker.php の resetVotes）
