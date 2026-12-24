'use strict';
// コメントの本文に下線を付けて表示する。一覧（board-show.js）と、プロジェクターの画面（board-screen.js）で共通
// linesは [[始まり, 終わり], ...]。重なりはなく、前から順に並んでいる
Teach.showPostBody = (element, body, lines) => {
    element.replaceChildren();
    let position = 0;
    for (const [start, end] of lines) {
        const underline = document.createElement('u');
        underline.textContent = body.slice(start, end);
        element.append(body.slice(position, start), underline);
        position = end;
    }
    element.append(body.slice(position));
};
