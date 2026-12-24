-- update-2026-12-marks.sql まで実行済みのデータベースに、コメントボードの設問の保存を足す（1回だけ実行する）
-- 使い方: mysql -u root TeachTools < update-2026-12-questions.sql
CREATE TABLE `boardQuestions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `named` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `boardQuestions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
