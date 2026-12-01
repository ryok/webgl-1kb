# webgl-1kb

r/creativecoding「1kb WebGL demo (2 lines of code)」の再現と、それに曲を入れた小品（RIOKADA、2026-11）。

- 見る: https://ryok.github.io/webgl-1kb/ （クリックで音と動きが始まる。WebGL2 が必要）
- 元のコード: r/creativecoding の u/Tasty-Ad-3753 の投稿（2026-11-26）https://www.reddit.com/r/creativecoding/comments/1y5yjc0/1kb_webgl_demo_2_lines_of_code/ （フラクタルの描き方は投稿者のコードのもの。曲と、音と絵をつなぐ式を足した）

A 1.6 KB HTML file where the same two formula strings drive both the song (Web Audio) and the fractal (GLSL). Based on the "1kb WebGL demo" posted to r/creativecoding by u/Tasty-Ad-3753.

## 作品（`index.html`、1,590 バイト）

曲も同じ HTML の中にコードで書いた。**同じ式の文字列が、音と絵の両方に入る**。

- `k='exp(-fract(t*2.)*5.)'`（キックの減衰、120BPM）: 音ではパッドの音量を下げ（サイドチェイン）、絵では球の反転の強さを 1.3 → 1.55 に跳ねさせる（拍ごとに構造が膨らむ）
- `n='floor(fract(t/8.)*4.)'`（和音の番号、2 秒ごと・4 つで 8 秒）: 音では根音を 5 半音ずつ（0・5・10・3、m7 の 4 和音＋1 オクターブ下）、絵では色相をずらす
- この 2 本は JS と GLSL の両方で読める書き方にしてある（`2.` は JS でも数、`fract` は JS 側で定義）
- 音: 16 秒のバッファを式で埋めてループ（キック・パッド・裏拍のハット）。開くと t=0 の絵で止まっていて、クリックで音と動きが始まる。絵の時計は AudioContext の再生時刻
- `node render-audio.mjs [秒] [出力]`: index.html の音の式をそのまま取り出して WAV にする
- `export.html?export=landscape&sec=32`: index.html を読み込み、時刻を フレーム番号/60 に差し替えてオフライン描画 → mp4（映像のみ）。音は ffmpeg で合わせる:
  `ffmpeg -i 1kb-av-landscape.mp4 -i out/loop32.wav -c:v copy -c:a aac -b:a 320k -shortest out/1kb-av.mp4`
- `recorder.js`・`mp4.js` は nested clock（https://github.com/ryok/nested-clock ）から流用

## 再現（`original.html`）

- `original.html`: 投稿本文のコード（1,012 バイト）。Reddit の表示で `*` が斜体の記号として消えていたので、掛け算の位置を補って復元した（下記）
- `readable.html`: 同じ絵を出す展開版。日本語のコメント付き。`?t=秒` で時刻を止める
- 動かし方: `python3 -m http.server 8742` → http://127.0.0.1:8742/ （作品）・/original.html（再現）。WebGL2 が必要

## 復元した箇所

投稿の表示では `*` が対になって斜体に化け、消えていた。補ったのは次の 6 組（12 か所）。

- 頂点: `i%2*4-1, i/2*4-1`（表示は `i%24-1`）
- `p.xy*=mat2(cos(p.z*.2+…))`
- `p=2.*fract(p*.5+.5)-1.`
- `p*=k, s*=k`
- `gl_FragCoord.xy*2.-r.xy` と `c=vec3(0,.7,t*.3)`
- `…vec3(0,1,2)))*t*(1.-i/99.)`

確認: 復元版がエラーなくリンクし、時間とともに動くこと。`readable.html?t=0` と `original.html`（t=0 で止めたもの）の 1280×720 の画面が 1 画素も違わないこと（2026-11-29、agent-browser）。元の投稿の動画とは見比べていない。

## 仕組み（要点）

- 頂点バッファなしで、画面を覆う三角形1枚（`gl_VertexID`）
- 距離関数: 奥に進むほど xy をねじり、「箱への折りたたみ（`fract`）＋球での反転（`1.3/dot(p,p)`）」を 8 回。アポロニウスの詰め込み型のフラクタル（Kleinian 系）
- レイマーチング最大 99 歩。色相は拡大率の対数（入れ子の深さ）と時間、明るさは法線と視線の内積、歩数で影（簡易 AO）、`pow(t,60.)` でハイライト、`exp(z*.15)` で霧
