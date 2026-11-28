// index.html の音の式をそのまま取り出して、16 秒の WAV に書き出す（聴いて確かめる用・動画の音）
//   node render-audio.mjs [秒=16] [出力=out/loop.wav]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const k = html.match(/k='([^']+)'/)[1], n = html.match(/n='([^']+)'/)[1];
const body = html.match(/eval\(`(f=t=>\{.*?\})`\)/)[1].replaceAll('${k}', k).replaceAll('${n}', n);
const sec = Number(process.argv[2] || 16), out = process.argv[3] || 'out/loop.wav', R = 48000;
const f = new Function('Math', `const fract=x=>x-Math.floor(x);let K,C,u,y,v,s,j;with(Math){return ${body.slice(2)}}`)(Math);
const N = Math.round(sec * R), pcm = Buffer.alloc(44 + N * 2);
let peak = 0, sum = 0, nan = 0;
for (let i = 0; i < N; i++) {
  let x = f((i % (16 * R)) / R); // ブラウザでは 16 秒のバッファをループする
  if (!Number.isFinite(x)) { nan++; x = 0; }
  peak = Math.max(peak, Math.abs(x)); sum += x * x;
  pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x)) * 32767), 44 + i * 2);
}
const h = (o, s) => pcm.write(s, o, 'ascii');
h(0, 'RIFF'); pcm.writeUInt32LE(36 + N * 2, 4); h(8, 'WAVEfmt '); pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(R, 24); pcm.writeUInt32LE(R * 2, 28);
pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); h(36, 'data'); pcm.writeUInt32LE(N * 2, 40);
mkdirSync('out', { recursive: true }); writeFileSync(out, pcm);
console.log(`${out}: ${sec}s peak=${peak.toFixed(3)} rms=${Math.sqrt(sum / N).toFixed(3)} nan=${nan}`);
