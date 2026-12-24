-- update-2026-12.sql を実行済みのデータベースに、コメントへの書き込み（スタンプ・一言・下線）を足す（1回だけ実行する）
-- 使い方: mysql -u root TeachTools < update-2026-12-marks.sql
ALTER TABLE boardPosts ADD marks TEXT AFTER shown;
