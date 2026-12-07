// Kiểm tra bộ chấm theo video mẫu: mẫu nhiễu (co giãn, dịch, nhiễu điểm mốc, cắt đầu/cuối) của chính từ đó
// phải đạt điểm cao; mẫu của từ khác phải thấp. Đây là kiểm tra đường chạy & hiệu chỉnh, không phải độ chính xác trên người thật.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createReferenceMatcher, frameOf, templateOf } from '../src/ai/ref-scorer.js';
const raw = JSON.parse(readFileSync(new URL('./data/qipedc-landmarks.json', import.meta.url), 'utf8'));
const { refs, calibration } = JSON.parse(readFileSync(new URL('../public/ai/sign-refs.json', import.meta.url), 'utf8'));
let seed = 11; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const codes = Object.keys(refs);
const perturb = (code) => {
  const { frames, right } = raw[code]; const s = 0.85 + rand() * 0.3, dx = (rand() - 0.5) * 0.3, dy = (rand() - 0.5) * 0.2;
  const J = ([x, y]) => [x * s + dx + (rand() - 0.5) * 0.008, y * s + dy + (rand() - 0.5) * 0.008];
  const a = Math.floor(rand() * frames.length * 0.15), b = frames.length - Math.floor(rand() * frames.length * 0.15);
  return frames.slice(a, b).map((f) => frameOf(f.d.map(J), f.n ? f.n.map(J) : null, f.p ? f.p.map(J) : null, right));
};
const own = [], other = [];
for (const c of codes) {
  const match = createReferenceMatcher(refs[c], calibration);
  own.push(match(templateOf(perturb(c))).acc);
  for (let k = 0; k < 3; k++) { const o = codes[Math.floor(rand() * codes.length)]; if (o.slice(0, 6) !== c.slice(0, 6)) other.push(match(templateOf(perturb(o))).acc); }
}
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(p * a.length)];
const passOwn = own.filter((v) => v >= 0.7).length / own.length, passOther = other.filter((v) => v >= 0.7).length / other.length;
assert.ok(passOwn >= 0.9, 'Mẫu đúng phải qua ngưỡng 70%');
assert.ok(passOther <= 0.15, 'Mẫu từ khác không được qua ngưỡng');

const originalFrames = (code) => raw[code].frames.map((f) => frameOf(f.d, f.n ?? null, f.p ?? null, raw[code].right));
const greeting = originalFrames('W00489');
const matchGreeting = createReferenceMatcher(refs.W00489, calibration);
const shortGreeting = templateOf(greeting.slice(Math.floor(greeting.length * 0.21), Math.floor(greeting.length * 0.73)));
assert.ok(matchGreeting(shortGreeting).acc >= 0.7, 'Chào đúng nhưng bỏ động tác chuẩn bị và kết thúc vẫn đạt');
assert.ok(matchGreeting(templateOf([greeting[Math.floor(greeting.length * 0.45)]])).acc < 0.7, 'Chỉ giữ bàn tay yên chưa đủ để đạt ký hiệu Chào');
assert.ok(matchGreeting(templateOf(originalFrames('W03075'))).acc < 0.7, 'Không chấm Tạm biệt thành Chào');
assert.ok(matchGreeting({ ...shortGreeting, two: 1 }).acc <= 0.62, 'Giữ giới hạn điểm khi sai số bàn tay');
console.log(`PASS reference scorer: ${codes.length} video mẫu · đúng từ qua 70%: ${(passOwn * 100).toFixed(1)}% (trung vị ${(q(own, 0.5) * 100).toFixed(0)}%) · từ khác qua 70%: ${(passOther * 100).toFixed(1)}% (trung vị ${(q(other, 0.5) * 100).toFixed(0)}%)`);
