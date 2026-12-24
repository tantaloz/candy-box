<?php

// HTMLとして表示できる形に変換する
function h($s)
{
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

// DBの値の表示用。変換済みで保存された値も二重に変換しない
function e($s)
{
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8', false);
}

// 教員ごとのID（10桁の16進数）。テーブル名とファイル名に使うため必ず確認する
function is_prefix($s)
{
    return is_string($s) && preg_match('/\A[0-9a-f]{10}\z/', $s) === 1;
}

// CSSやJSのURL。更新日時を付け、変更後に古いファイルが使われないようにする
function asset($path)
{
    $file = $_SERVER['DOCUMENT_ROOT'] . '/teach/' . $path;
    return '/teach/' . $path . (is_file($file) ? '?v=' . filemtime($file) : '');
}
