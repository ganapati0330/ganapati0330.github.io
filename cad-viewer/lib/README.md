# DWG変換ライブラリ

このフォルダの `libredwg-web.js` / `libredwg-web.wasm` は、
[@mlightcad/libredwg-web](https://github.com/mlightcad/libredwg-web) v0.9.10（npm パッケージ、無改変）です。
GNU [LibreDWG](https://www.gnu.org/software/libredwg/) を WebAssembly 化したもので、ライセンスは GPL-3.0 です（全文は `COPYING`）。

- ソースコード: https://github.com/mlightcad/libredwg-web （v0.9.10）／ https://git.savannah.gnu.org/cgit/libredwg.git
- npm: https://www.npmjs.com/package/@mlightcad/libredwg-web/v/0.9.10

CADビューアは DWG を開くときだけこのライブラリを読み込みます。このフォルダが無い場合は jsDelivr から同じ版を読み込みます。
