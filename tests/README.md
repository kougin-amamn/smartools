# 試験

公開しないフォルダです(`.assetsignore` で除外)。必要な物(Node・Python・Playwright と Chromium)は開発環境に入っている物を使います。CDN のライブラリは読み込まず、止めるか `stubs/` の偽物に差し替えます。

| コマンド | 確かめること | かかる時間の目安 |
| --- | --- | --- |
| `node tests/core.js` | 計算部分(`*-core.js` と `common/env.js`)の試験を全部 | 1秒 |
| `node tests/core.js env` | 名前が `env` で始まる試験だけ | 1秒 |
| `node tests/smoke.js tools/<slug>` | そのページの起動・昼夜のテーマ・テーマボタン・幅 390px・環境情報12行・エラーが無いこと | 1ページ2〜3秒 |
| `node tests/smoke.js all` | 一覧・ランチャー・全ツールで同じ確認 | 2〜3分 |
| `node tests/smoke.js tools/<slug> --logs` | 上に加えて、各ページのログを出す | — |
| `node tests/scenarios/file-transfer.js` | ファイル転送の通し試験(2つのタブ・確認番号・圧縮・切断からの再開) | 10秒 |
| `node tests/scenarios/concept-basics.js` | コンセプトの基本: 弱い文字のコントラスト 4.5 以上(ライト・ダーク)、ヘッダのボタンの大きさ、動きを減らす設定 | 3秒 |
| `node tests/scenarios/calculator.js` | 電卓: キーボードの入力(小数点・%・クリア・Backspace)、対応する画面のキーの見た目、00 が無い、履歴に入る | 2秒 |
| `node tests/scenarios/headache-forecast.js` | 頭痛予報: 偽の気圧の予報で、見通し・グラフ・注意する時間・記録・感じやすさ(残る)・英語の画面 | 5秒 |
| `node tests/scenarios/beercss.js` | Beer CSS の試し: 読み込めた時だけ data-beer に .beer が付く、読み込めない時は前の見た目、どちらもキッチンタイマーが動き、時間の輪が消えない | 3秒 |
| `node tests/scenarios/tool-sort.js` | ツールの並べ替え: 開くと記録され、一覧が 最近・よく使う・名前 の順になる、選んだ並びが残る | 4秒 |
| `node tests/scenarios/color-theme.js` | カラーテーマ: 一覧から選ぶと色が変わる、読み込み直しても残る、標準に戻せる、エラーが出ない | 3秒 |
| `node tests/scenarios/page-exit.js` | ページを離れる時の終了処理と保存、カメラの自動停止、QR 読み取り・懐中電灯のカメラの停止、メモ帳の保存(偽のカメラと ZXing の偽物) | 5秒 |
| `THREE_JS_DIR=… node tests/scenarios/launcher-3d.js` | 3Dランチャー(本棚・美術館)の起動・本のタップ・three.js が無い時の 2D の一覧 | 20秒 |

出力は合格なら `OK <名前>` の1行、不合格なら理由を並べます。

## 中身

| 場所 | 役割 |
| --- | --- |
| `lib/harness.js` | サイトを http で配信し、ページを開いてログを集める共通部品(`launch()` → `open(パス, 設定)`) |
| `core/*.test.js` | 計算部分の試験(`assert` を使う。1ファイル1対象) |
| `scenarios/*.js` | ツールごとの通し試験 |
| `stubs/fake-peer.js` | PeerJS の偽物(同じブラウザのタブ間を BroadcastChannel でつなぐ。`window.__delay` で遅らせ、`window.__drop()` で切る) |
| `stubs/fake-zxing.js` | ZXing の偽物(QR 読み取りの試験用。`window.__qr('文字')` で読めたことにする。`reset` で映像を止める) |
| `stubs/fake-tf.js` | TensorFlow.js の偽物(画像分類の試験用。どの画像でも「トラ猫」を返す) |

## 書き足す時

- 計算部分を作ったら `core/<slug>.test.js` を足す。
- 画面の操作が複雑なツール(通信・カメラ・音)は `scenarios/<slug>.js` を足し、`lib/harness.js` の `open()` を使う。
- 3D ランチャーは、three.js r128 を手元に置いた時(`THREE_JS_DIR`)だけ 3D を動かす(`tests/scenarios/launcher-3d.js`)。置いていない時は、three.js が読めない時の 2D の一覧だけを確かめる。
