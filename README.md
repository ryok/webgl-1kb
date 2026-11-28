# webgl-1kb（再現）

r/creativecoding「1kb WebGL demo (2 lines of code)」の再現。
https://www.reddit.com/r/creativecoding/comments/1y5yjc0/1kb_webgl_demo_2_lines_of_code/

- `index.html`: 投稿本文のコード（1,012 バイト）。Reddit の表示で `*` が斜体の記号として消えていたので、掛け算の位置を補って復元した（下記）
- `readable.html`: 同じ絵を出す展開版。日本語のコメント付き。`?t=秒` で時刻を止める
- 動かし方: `python3 -m http.server 8742` → http://127.0.0.1:8742/ （WebGL2 が必要）

## 復元した箇所

投稿の表示では `*` が対になって斜体に化け、消えていた。補ったのは次の 6 組（12 か所）。

- 頂点: `i%2*4-1, i/2*4-1`（表示は `i%24-1`）
- `p.xy*=mat2(cos(p.z*.2+…))`
- `p=2.*fract(p*.5+.5)-1.`
- `p*=k, s*=k`
- `gl_FragCoord.xy*2.-r.xy` と `c=vec3(0,.7,t*.3)`
- `…vec3(0,1,2)))*t*(1.-i/99.)`

確認: 復元版がエラーなくリンクし、時間とともに動くこと。`readable.html?t=0` と `index.html`（t=0 で止めたもの）の 1280×720 の画面が 1 画素も違わないこと（2026-11-29、agent-browser）。元の投稿の動画とは見比べていない。

## 仕組み（要点）

- 頂点バッファなしで、画面を覆う三角形1枚（`gl_VertexID`）
- 距離関数: 奥に進むほど xy をねじり、「箱への折りたたみ（`fract`）＋球での反転（`1.3/dot(p,p)`）」を 8 回。アポロニウスの詰め込み型のフラクタル（Kleinian 系）
- レイマーチング最大 99 歩。色相は拡大率の対数（入れ子の深さ）と時間、明るさは法線と視線の内積、歩数で影（簡易 AO）、`pow(t,60.)` でハイライト、`exp(z*.15)` で霧
