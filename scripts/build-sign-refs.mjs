/**
 * Sinh public/ai/sign-refs.json – mẫu so khớp cho bộ chấm theo video (src/ai/ref-scorer.js).
 * Đầu vào: scripts/data/qipedc-landmarks.json (điểm mốc MediaPipe Holistic đã trích từ video QIPEDC, 60 khung/video,
 * x đã lật gương và nhân tỉ lệ khung 16:9). Đồng thời hiệu chỉnh mốc điểm bằng cách so mẫu với chính nó
 * (có nhiễu, co giãn thời gian, dịch chuyển) và với các từ khác.
 *   node scripts/build-sign-refs.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { frameOf, templateOf, compare, DEFAULT_KNOTS } from '../src/ai/ref-scorer.js';

const raw = JSON.parse(readFileSync(new URL('./data/qipedc-landmarks.json', import.meta.url), 'utf8'));
let seed = 7; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const r3 = (v) => Math.round(v * 1000) / 1000;
const framesOf = (code) => raw[code].frames.map((f) => frameOf(f.d, f.n || null, f.p || null, raw[code].right));
function perturb(code) {
  const { frames, right } = raw[code];
  const s = 0.85 + rand() * 0.3, dx = (rand() - 0.5) * 0.3, dy = (rand() - 0.5) * 0.2, noise = 0.006;
  const J = ([x, y]) => [x * s + dx + (rand() - 0.5) * noise, y * s + dy + (rand() - 0.5) * noise];
  // co giãn thời gian: bỏ/nhân đôi khung ngẫu nhiên, cắt bớt đầu/cuối
  const a = Math.floor(rand() * frames.length * 0.15), b = frames.length - Math.floor(rand() * frames.length * 0.15);
  const list = [];
  for (const f of frames.slice(a, b)) { const k = rand() < 0.25 ? 0 : rand() < 0.2 ? 2 : 1; for (let i = 0; i < k; i++) list.push(f); }
  return list.map((f) => frameOf(f.d.map(J), f.n ? f.n.map(J) : null, f.p ? f.p.map(J) : null, right));
}
const codes = Object.keys(raw).filter((c) => raw[c].frames.length >= 4);
const T = Object.fromEntries(codes.map((c) => [c, templateOf(framesOf(c))]));
// Thống kê kiểm chứng: mẫu nhiễu của chính nó và các từ khác nhau.
const self = { shape: [], move: [], loc: [] }, other = { shape: [], move: [], loc: [] };
for (const c of codes) {
  for (let k = 0; k < 2; k++) { const r = compare(templateOf(perturb(c)), T[c]); self.shape.push(Math.min(r.shape, r.key / 0.92)); self.move.push(r.move); if (r.loc != null) self.loc.push(r.loc); }
  for (let k = 0; k < 4; k++) {
    const o = codes[Math.floor(rand() * codes.length)]; if (o.slice(0, 6) === c.slice(0, 6)) continue;
    const r = compare(T[o], T[c]); other.shape.push(Math.min(r.shape, r.key / 0.92)); other.move.push(r.move); if (r.loc != null) other.loc.push(r.loc);
  }
}
const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const knots = DEFAULT_KNOTS;
const out = { version: 1, frames: 16, source: 'QIPEDC · MediaPipe Holistic landmarks', calibration: knots, refs: {} };
for (const c of codes) {
  const t = T[c];
  out.refs[c] = { s: t.s.map((v) => v.map(r3)), m: t.m.map((v) => v.map(r3)), loc: t.loc.map((v) => (v ? v.map(r3) : null)), two: r3(t.two), path: r3(t.path) };
}
writeFileSync(new URL('../public/ai/sign-refs.json', import.meta.url), JSON.stringify(out));
const score = (d, [a, b, c, e]) => (d <= a ? 1 : d <= b ? 1 - 0.15 * ((d - a) / (b - a)) : d <= c ? 0.85 - 0.4 * ((d - b) / (c - b)) : d <= e ? 0.45 - 0.45 * ((d - c) / (e - c)) : 0);
for (const k of ['shape', 'move', 'loc']) console.log(k, '· mẫu nhiễu p50', r3(score(q(self[k], 0.5), knots[k])), 'p10', r3(score(q(self[k], 0.9), knots[k])), '· từ khác p50', r3(score(q(other[k], 0.5), knots[k])), 'p90', r3(score(q(other[k], 0.1), knots[k])));
console.log('refs', codes.length, 'size', (JSON.stringify(out).length / 1024).toFixed(0) + 'KB');
