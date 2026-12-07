/**
 * Chấm điểm theo VIDEO MẪU (reference-based).
 *
 * Mỗi video QIPEDC được trích sẵn điểm mốc (MediaPipe Holistic: bàn tay 21 điểm + mũi/vai) và nén thành
 * 16 khung đặc trưng trong public/ai/sign-refs.json (xem scripts/build-sign-refs.mjs). Khi luyện tập, chuỗi
 * điểm mốc trực tiếp từ camera được so khớp với mẫu bằng DTW (căn chỉnh thời gian), chấm 3 tiêu chí:
 *  - Hình dạng tay: độ duỗi, độ thẳng, độ xòe từng ngón, hướng lòng bàn tay (bất biến tỉ lệ/xoay).
 *  - Vị trí: tâm bàn tay so với vai/mũi (cần thấy vai), quy đổi theo bề rộng vai.
 *  - Chuyển động: quỹ đạo tâm bàn tay đã chuẩn hoá theo cỡ bàn tay.
 * Dùng chung cho build (Node) và trình duyệt để đặc trưng hai bên giống hệt nhau.
 */

import { meetsPracticeThreshold } from '../data/config.js';

export const FRAMES = 16;
const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Đặc trưng hình dạng tay 2D (16 chiều). p: 21 điểm [x,y] cùng thang đo; isRight: tay phải thật của người ký. */
export function shapeOf(p, isRight) {
  const L = d2(p[0], p[9]) || 1e-6;
  const out = [];
  for (const [m, a, b, tip] of FINGERS) out.push(d2(p[tip], p[0]) / L);
  for (const [m, a, b, tip] of FINGERS) out.push(d2(p[tip], p[m]) / Math.max(1e-6, d2(p[m], p[a]) + d2(p[a], p[b]) + d2(p[b], p[tip])));
  out.push(d2(p[8], p[12]) / L, d2(p[12], p[16]) / L, d2(p[16], p[20]) / L, d2(p[4], p[8]) / L);
  out.push(d2(p[5], p[17]) / L);
  const cross = (p[5][0] - p[0][0]) * (p[17][1] - p[0][1]) - (p[5][1] - p[0][1]) * (p[17][0] - p[0][0]);
  out.push(Math.tanh((cross / (L * L)) * 3) * (isRight ? 1 : -1));
  return out;
}
const SHAPE_W = [1, 1.2, 1.2, 1, 1, 0.6, 0.8, 0.8, 0.8, 0.8, 0.7, 0.7, 0.7, 0.9, 0.6, 0.9];

const center = (p) => [0, 5, 9, 13, 17].reduce((s, i) => [s[0] + p[i][0] / 5, s[1] + p[i][1] / 5], [0, 0]);

/** Một khung: tay chính d, tay phụ n (có thể null), thân pose [mũi, vai, vai] (có thể null). */
export function frameOf(d, n, pose, isRight) {
  const c = center(d), L = d2(d[0], d[9]);
  let loc = null, nloc = null;
  if (pose) {
    const [nose, a, b] = pose;
    const sc = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sw = d2(a, b);
    if (sw > 1e-3) {
      const side = isRight ? 1 : -1;
      loc = [((c[0] - sc[0]) / sw) * side, (c[1] - sc[1]) / sw, (c[1] - nose[1]) / sw];
      if (n) { const cn = center(n); nloc = [((cn[0] - sc[0]) / sw) * side, (cn[1] - sc[1]) / sw]; }
    }
  }
  return { s: shapeOf(d, isRight), c, L, loc, two: !!n, nloc };
}

function resample(list, k = FRAMES) {
  if (!list.length) return [];
  return Array.from({ length: k }, (_, i) => list[Math.min(list.length - 1, Math.round((i * (list.length - 1)) / Math.max(1, k - 1)))]);
}

/** Chuỗi khung → mẫu so khớp gọn (dùng cho cả mẫu và người học). */
export function templateOf(frames) {
  const r = resample(frames);
  if (!r.length) return null;
  const Ls = r.map((f) => f.L).sort((a, b) => a - b), L = Ls[Math.floor(Ls.length / 2)] || 1e-6;
  const mx = r.reduce((s, f) => s + f.c[0], 0) / r.length, my = r.reduce((s, f) => s + f.c[1], 0) / r.length;
  const path = r.slice(1).reduce((s, f, i) => s + d2(f.c, r[i].c), 0) / L;
  return {
    s: r.map((f) => f.s),
    m: r.map((f) => [(f.c[0] - mx) / L, (f.c[1] - my) / L]),
    loc: r.map((f) => f.loc),
    two: r.filter((f) => f.two).length / r.length,
    path,
  };
}

const shapeDist = (a, b) => { let s = 0, w = 0; for (let i = 0; i < a.length; i++) { s += Math.abs(a[i] - b[i]) * SHAPE_W[i]; w += SHAPE_W[i]; } return s / w; };

function dtw(A, B, cost) {
  const n = A.length, m = B.length, D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(Infinity));
  D[0][0] = 0;
  for (let i = 1; i <= n; i++) for (let j = Math.max(1, i - 5); j <= Math.min(m, i + 5); j++) D[i][j] = cost(i - 1, j - 1) + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]);
  const path = []; let i = n, j = m;
  while (i > 0 && j > 0) { path.push([i - 1, j - 1]); const a = D[i - 1][j - 1], b = D[i - 1][j], c = D[i][j - 1]; if (a <= b && a <= c) { i--; j--; } else if (b <= c) i--; else j--; }
  return path.reverse();
}

/** Khoảng cách thành phần giữa mẫu người học (u) và mẫu chuẩn (r). */
export function compare(u, r) {
  const path = dtw(u.s, r.s, (i, j) => shapeDist(u.s[i], r.s[j]) + 0.25 * d2(u.m[i], r.m[j]));
  let shape = 0, move = 0, loc = 0, nl = 0;
  const best = [];
  for (const [i, j] of path) {
    const sd = shapeDist(u.s[i], r.s[j]); shape += sd; best.push(sd);
    move += d2(u.m[i], r.m[j]);
    if (u.loc[i] && r.loc[j]) { loc += Math.hypot(u.loc[i][0] - r.loc[j][0], u.loc[i][1] - r.loc[j][1], 0.6 * (u.loc[i][2] - r.loc[j][2])); nl++; }
  }
  best.sort((a, b) => a - b);
  const key = best.slice(0, Math.max(2, Math.ceil(best.length / 4))).reduce((s, v) => s + v, 0) / Math.max(2, Math.ceil(best.length / 4));
  const amp = Math.abs(Math.log((u.path + 0.6) / (r.path + 0.6)));
  return { shape: shape / path.length, key, move: move / path.length + 0.35 * amp, loc: nl >= path.length * 0.5 ? loc / nl : null, two: Math.abs(u.two - r.two) };
}

/** Quy đổi khoảng cách → điểm 0..1 (các mốc được hiệu chỉnh khi build, xem meta.calibration). */
// Hiệu chỉnh trên 209 video QIPEDC: cùng từ – khác vùng (p25) gần như trùng khớp; từ khác nhau: hình dạng p50 ≈ 0.21,
// vị trí p50 ≈ 0.63, chuyển động p50 ≈ 1.9. Mốc được nới để người học làm đúng đạt ~75–95%.
export const DEFAULT_KNOTS = { shape: [0.065, 0.13, 0.2, 0.3], move: [0.75, 1.4, 2.2, 3.0], loc: [0.2, 0.4, 0.6, 0.85] };
const knot = (d, [a, b, c, e]) => (d <= a ? 1 : d <= b ? 1 - 0.15 * ((d - a) / (b - a)) : d <= c ? 0.85 - 0.4 * ((d - b) / (c - b)) : d <= e ? 0.45 - 0.45 * ((d - c) / (e - c)) : 0);

export function scoreParts(c, knots = DEFAULT_KNOTS) {
  const shape = Math.max(knot(c.shape, knots.shape), 0.92 * knot(c.key, knots.shape));
  const movement = knot(c.move, knots.move);
  const location = c.loc == null ? null : knot(c.loc, knots.loc);
  let acc = location == null ? shape * 0.7 + movement * 0.3 : shape * 0.5 + location * 0.3 + movement * 0.2;
  if (c.two > 0.55) acc = Math.min(acc, 0.62);
  return { acc, parts: { shape, location, movement } };
}

function coreOf(ref) {
  // Chỉ thử phần giữa khi việc bỏ hai đầu video làm quãng đường giảm đáng kể.
  const indices = resample(ref.m.map((_, index) => index).slice(2, -2), ref.m.length);
  const motion = indices.map((i) => ref.m[i]);
  const path = motion.slice(1).reduce((sum, p, i) => sum + d2(p, motion[i]), 0);
  if (path < 1.15 || path >= ref.path * 0.7) return null;
  const x = motion.reduce((sum, p) => sum + p[0], 0) / motion.length;
  const y = motion.reduce((sum, p) => sum + p[1], 0) / motion.length;
  return { ...ref, s: indices.map((i) => ref.s[i]), m: motion.map((p) => [p[0] - x, p[1] - y]), loc: indices.map((i) => ref.loc[i]), path };
}

export function createReferenceMatcher(ref, knots = DEFAULT_KNOTS) {
  const core = coreOf(ref);
  const relaxed = { shape: knots.shape, move: knots.move.map((d) => d * 1.04), loc: knots.loc.map((d) => d * 1.05) };
  const motionFloor = Math.max(0.55, Math.min(1.25, ref.path * 0.22));

  return (sample) => {
    const moving = sample.path >= motionFloor;
    const full = scoreParts(compare(sample, ref), moving ? relaxed : knots);
    if (!core || !moving || full.acc >= 0.76 || full.parts.shape < 0.8 || full.parts.location == null) return full;

    const partial = scoreParts(compare(sample, core), relaxed);
    const { shape, location, movement } = partial.parts;
    if (partial.acc <= full.acc || shape < 0.8 || location == null || location < 0.6 || movement < 0.55) return full;

    // Giữ điểm của mẫu đầy đủ làm nền và giới hạn phần cộng do so với đoạn rút gọn.
    const gain = partial.acc - full.acc;
    const weight = Math.min(0.6, (0.88 - full.acc) / gain);
    const blend = (a, b) => a + (b - a) * weight;
    return {
      acc: blend(full.acc, partial.acc),
      parts: {
        shape: blend(full.parts.shape, shape),
        location: blend(full.parts.location, location),
        movement: blend(full.parts.movement, movement),
      },
    };
  };
}

/* ------------------------------------------------------------------ trình duyệt: chấm trực tiếp */

let refsPromise;
export function loadRefs(base) {
  refsPromise ??= fetch(base + 'sign-refs.json').then((r) => (r.ok ? r.json() : null)).catch(() => { refsPromise = undefined; return null; });
  return refsPromise;
}

const HINTS = {
  shape: 'Đối chiếu lại hình dạng bàn tay trong video mẫu (ngón nào duỗi, ngón nào co).',
  location: 'Đặt tay đúng vị trí so với mặt/vai như video mẫu.',
  movement: 'Làm chuyển động rõ hơn, đúng hướng và nhịp như video mẫu.',
};

/**
 * Chấm theo thời gian thực: giữ bộ đệm ~3 giây khung hình, thử nhiều cửa sổ thời gian và lấy điểm cao nhất
 * (người học làm nhanh hay chậm hơn mẫu đều được). Điểm được làm mượt để vòng % không giật.
 */
export class RefScorer {
  constructor(ref, knots = DEFAULT_KNOTS) {
    this.match = createReferenceMatcher(ref, knots); this.buf = []; this.ema = 0; this.side = null;
  }
  reset() { this.buf = []; this.ema = 0; }
  update({ hands, pose, width, height, t }) {
    const A = (width || 640) / (height || 480);
    const P = (pt) => [pt.x * A, pt.y];
    const body = pose && pose[5]?.score > 0.3 && pose[6]?.score > 0.3 ? [P(pose[0]), P(pose[5]), P(pose[6])] : null;
    // Tay chính: tay có chuyển động/hiện diện nhiều hơn trong bộ đệm (ổn định, không nhảy qua lại).
    // Tay phải/trái thật: ưu tiên đối chiếu cổ tay với cổ tay của khung xương MoveNet (9 = trái, 10 = phải);
    // không có thân người thì dùng nhãn MediaPipe (đã kiểm chứng trên video QIPEDC: nhãn "Right" = tay phải thật trong hệ đã lật gương).
    const isRightOf = (h) => {
      if (pose && pose[9]?.score > 0.2 && pose[10]?.score > 0.2) {
        const w = P(h.points[0]), dl = d2(w, P(pose[9])), dr = d2(w, P(pose[10]));
        if (Math.abs(dl - dr) > 0.03) return dr < dl;
      }
      return /right/i.test(h.handedness || '') ? true : /left/i.test(h.handedness || '') ? false : h.points[9].x > 0.5;
    };
    if (hands.length) {
      if (this.side == null) this.side = isRightOf(hands[0]);
      const main = hands.find((h) => isRightOf(h) === this.side) || hands[0];
      const other = hands.find((h) => h !== main) || null;
      this.buf.push({ t, f: frameOf(main.points.map(P), other ? other.points.map(P) : null, body, isRightOf(main)) });
    } else this.buf.push({ t, f: null });
    this.buf = this.buf.filter((b) => t - b.t <= 4200);
    const present = this.buf.filter((b) => b.f);
    if (present.length < 3) { this.ema *= 0.7; if (!hands.length) this.side = null; return { acc: this.ema, parts: {}, hint: 'Đưa tay vào khung và thực hiện ký hiệu như video mẫu.', measured: false }; }
    let best = null;
    for (const win of [1300, 2100, 3200, 4200]) {
      const frames = present.filter((b) => t - b.t <= win).map((b) => b.f);
      if (frames.length < 3) continue;
      const r = this.match(templateOf(frames));
      if (!best || r.acc > best.acc) best = r;
    }
    if (!best) return { acc: this.ema, parts: {}, hint: '', measured: false };
    this.ema = this.ema * 0.55 + best.acc * 0.45;
    const parts = Object.fromEntries(Object.entries(best.parts).filter(([, v]) => v != null));
    const weakest = Object.entries(parts).sort((a, b) => a[1] - b[1])[0];
    const hint = meetsPracticeThreshold(this.ema) ? 'Rất tốt! Giữ nhịp như video mẫu…' : !body ? 'Lùi ra một chút để camera thấy cả mặt và vai.' : HINTS[weakest?.[0]] || '';
    return { acc: this.ema, raw: best.acc, parts, hint, measured: true };
  }
}
