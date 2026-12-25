# CADビューア

https://ganapati0330.github.io/cad-viewer/

造成・土木の平面図や測量図・地積図（DXF / DWG / JWW）をブラウザで開き、レイヤーを切り替えて確認し、距離・面積を測るためのツールです。編集はできません。

- 開いた図面はブラウザの中だけで処理し、どこにも送信しません。
- 1つのHTMLファイル（`index.html`）で動きます。`lib/` を同じ場所に置けば DWG もインターネット接続なしで開けます。

## 主な機能

| 分類 | 内容 |
|---|---|
| 計測 | 距離・面積・離隔（垂直距離）。図形をクリックして長さ・面積（円・円弧・バルジは厳密値）を取得 |
| スナップ | 端点・中点・交点・中心・四半円点・線上 |
| 単位 | ファイルの単位（$INSUNITS 全21種）を使用。単位の無い図面は計測前に確認を求める。既知の距離での校正 |
| JWW | 図形のレイヤグループの縮尺で実寸換算。縮尺の異なるグループをまたぐ計測は警告 |
| 読込診断 | 正常／一部未表示／読込異常を常時表示。未対応図形・外部参照・欠落ブロックなどを一覧 |
| レイヤー | 表示切替、単独表示、範囲へ拡大、初期状態に戻す、表示状態の保存 |
| その他 | 文字検索、計測結果のCSV保存、画面のPNG保存、ペーパー空間の切替 |

## 対応表

| 形式 | 対応 | 備考 |
|---|---|---|
| DXF R12〜R2018（ASCII） | ○ | Shift_JIS / UTF-8 自動判別（手動指定も可）。バイナリDXFは非対応 |
| DWG R13〜R2018 | ○ | LibreDWG で DXF に変換して表示。変換精度はライブラリに依存 |
| JWW（Jw_cad） | ○ | 線・円弧・楕円弧・点・文字・寸法・ソリッド・ブロック |
| JWC | × | Jw_cad で JWW か DXF に保存し直してください |

| DXF図形 | 表示 |
|---|---|
| LINE, LWPOLYLINE, POLYLINE(2D/3D/メッシュ/ポリフェース), CIRCLE, ARC, ELLIPSE, SPLINE | ○ |
| TEXT, MTEXT, ATTRIB, INSERT(配列・入れ子), DIMENSION, LEADER, MULTILEADER | ○ |
| HATCH | ○（塗り・模様線。細かすぎる模様は半透明塗り） |
| SOLID, TRACE, 3DFACE, POINT | ○ |
| MLINE | △ 中心線のみ |
| IMAGE, WIPEOUT, 3DSOLID, REGION, 外部参照など | × 読込診断に表示 |

線種（破線など）、線の太さ（370）、ACI色・トゥルーカラーに対応。距離・面積はXY平面上の水平値です。

## テスト

```
pip install playwright ezdxf && playwright install chromium
python tests/run_tests.py
```

`tests/data/` の図面（`tests/gen_testdata.py` で生成）を読み込み、交点スナップ・円の面積・単位・ブロック表示・外れ値・JWW縮尺など30項目を正解値と照合します。

© 泉正道
