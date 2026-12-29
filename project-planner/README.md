# 工程プランナー

https://ganapati0330.github.io/project-planner/

Microsoft Project の主な機能を、ブラウザだけで使えるようにした工程管理アプリです。入力した内容は使う人のブラウザの中だけに保存され、外部には送りません。

- `src/` を直して `python3 build.py` を実行すると、`index.html` と `sw.js` ができます
- 修正のたびに `src/app.js` の `VERSION` を上げます（`sw.js` のキャッシュ名は自動でそろいます）
- 検査：`node tests/engine.test.js`（日程計算）、`python3 tests/e2e.py`（画面）

## 変更履歴

- v1.0.0 初版

© 泉正道
