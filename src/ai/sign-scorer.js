/**
 * Bộ chấm Độ chính xác (0–100%) theo thời gian thực – chạy hoàn toàn trên thiết bị.
 *
 * 1) Ký tự chữ/số (A–F, 0–9): khoảng cách hình học 3D tới mẫu tham chiếu của đúng ký tự mục tiêu
 *    (pose-templates, trích từ ảnh mẫu Blue Family bằng MediaPipe) + xác suất CNN 3.3 cho ký tự đó.
 * 2) Từ vựng VSL: chấm theo 4 tham số âm vị của mô tả chuẩn (TT 17/2020, Từ điển NNKH):
 *    hình dạng bàn tay · hướng lòng bàn tay (21 điểm mốc 3D) · vị trí so với mặt/vai (MoveNet)
 *    · chuyển động (quỹ đạo cổ tay). Đây là chấm theo luật từ mô tả chuẩn, chưa phải mô hình
 *    học sâu hiểu nghĩa từ – kết quả hiển thị kèm từng tiêu chí để người học tự đối chiếu.
 */
import { LEARNING_CONFIG, meetsPracticeThreshold } from '../data/config.js';
import { poseDistance } from './pose-features.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const P = (q) => [q.x, q.y, q.z ?? 0];

/* ------------------------------------------------------------------ parsing */

const SHAPE_LABEL = {
  open: 'xòe các ngón', flat: 'duỗi thẳng và khép các ngón', fist: 'nắm bàn tay', index: 'chỉ ngón trỏ',
  pinch: 'chụm các đầu ngón', cupped: 'khum bàn tay', two: 'giơ ngón trỏ và ngón giữa',
};
const PALM_LABEL = { forward: 'hướng ra phía trước', toward: 'hướng về phía bạn', up: 'ngửa lên', down: 'úp xuống', side: 'hướng sang ngang', facing: 'hướng vào nhau' };
const MOVE_LABEL = { wave: 'vẫy qua lại', forward: 'đưa tay ra phía trước', down: 'đưa tay xuống', up: 'đưa tay lên', circle: 'xoay tay thành vòng', tap: 'chạm nhẹ vài lần', hold: 'giữ yên tay' };
export const ZONE_LABEL = { forehead: 'trán', temple: 'thái dương', face: 'ngang mặt', mouth: 'miệng', chin: 'cằm', cheek: 'má', nose: 'mũi', neck: 'cổ', shoulder: 'vai', chest: 'trước ngực', wrist: 'cổ tay' };

/** Chuyển mô tả âm vị (tiếng Việt) thành mục tiêu đo được. Trường nào không suy ra chắc chắn → null (không chấm). */
export function parseSpec(note) {
  if (!note || note.noScore) return null;
  const hs = (note.handshape || '').toLowerCase();
  const pm = (note.palm || '').toLowerCase();
  const mv = (note.movement || '').toLowerCase();
  const loc = (note.location || '').toLowerCase();
  const all = `${hs} ${loc} ${mv}`;
  const hands = /hai (bàn )?tay|hai cánh tay|tay trái/.test(all) ? 2 : 1;
  let shapes = null;
  if (/chữ cái|dạng chữ|chữ [a-zđ]\b|số \d/.test(hs)) shapes = null; // đánh vần – không ép một hình
  else if (/chụm/.test(hs)) shapes = ['pinch'];
  else if (/khum|cong/.test(hs)) shapes = ['cupped', 'open'];
  else if (/trỏ/.test(hs) && /giữa/.test(hs)) shapes = ['two'];
  else if (/trỏ/.test(hs)) shapes = ['index'];
  else if (/nắm/.test(hs)) shapes = ['fist'];
  else if (/xòe|xoè|mở/.test(hs)) shapes = ['open', 'flat'];
  else if (/khép|duỗi/.test(hs)) shapes = ['flat', 'open'];
  else if (/giơ/.test(hs)) shapes = ['open', 'flat'];
  const first = pm.split(/;|,| rồi | sau đó /)[0];
  let palm = null;
  if (/vào nhau/.test(first)) palm = ['facing'];
  else if (/ngửa/.test(first)) palm = ['up'];
  else if (/úp|hướng xuống/.test(first)) palm = ['down'];
  else if (/ra ngoài|ra trước|hướng ra/.test(first)) palm = ['forward'];
  else if (/về phía người|hướng vào|vào trong|vào thân|về phía miệng|hướng về/.test(first)) palm = ['toward'];
  else if (/sang trái|sang phải|áp/.test(first)) palm = ['side', 'toward'];
  let movement = null;
  if (/vẫy|lắc/.test(mv)) movement = 'wave';
  else if (/xoay|vòng/.test(mv)) movement = 'circle';
  else if (/gõ|vỗ|chạm.*(hai|2) lần|nhịp/.test(mv)) movement = 'tap';
  else if (/vuốt xuống|hạ xuống|kéo xuống|phất xuống|xuống/.test(mv)) movement = 'down';
  else if (/nâng lên|đưa lên|kéo lên/.test(mv)) movement = 'up';
  else if (/ra trước|ra phía trước|đẩy|đưa tay ra|hướng ra trước/.test(mv)) movement = 'forward';
  else if (/^đặt|giữ|áp|chạm/.test(mv)) movement = 'hold';
  const zone = note.zone && ZONE_LABEL[note.zone] ? note.zone : null;
  const usable = [shapes, palm, movement, zone].filter(Boolean).length;
  return usable ? { hands, shapes, palm, movement, zone, source: note.locale } : null;
}

/* ------------------------------------------------------------------ features */

const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];

/** Độ duỗi từng ngón (0 co → 1 duỗi), độ xòe (độ), độ chụm, kích thước lòng tay. */
export function handFeatures(world) {
  if (!world || world.length !== 21) return null;
  const p = world.map(P);
  if (p.flat().some((v) => !Number.isFinite(v))) return null;
  const palm = (len(sub(p[5], p[0])) + len(sub(p[17], p[0])) + len(sub(p[9], p[0]))) / 3;
  if (palm < 1e-5) return null;
  const ext = FINGERS.map((f, i) => {
    if (i === 0) {
      // Ngón cái: khoảng cách đầu ngón cái tới gốc ngón trỏ so với lòng tay.
      const r = len(sub(p[4], p[5])) / palm;
      const straight = len(sub(p[4], p[2])) / (len(sub(p[3], p[2])) + len(sub(p[4], p[3])) || 1);
      return clamp01(((r - 0.35) / 0.55) * 0.6 + ((straight - 0.75) / 0.25) * 0.4);
    }
    const r = len(sub(p[f[3]], p[0])) / len(sub(p[f[0]], p[0]));
    return clamp01((r - 1.15) / (1.9 - 1.15));
  });
  const dirs = [1, 2, 3, 4].map((i) => unit(sub(p[FINGERS[i][3]], p[FINGERS[i][0]])));
  let spread = 0;
  for (let i = 0; i < 3; i++) spread += (Math.acos(Math.max(-1, Math.min(1, dot(dirs[i], dirs[i + 1])))) * 180) / Math.PI;
  spread /= 3;
  const pinch = Math.min(len(sub(p[8], p[4])), len(sub(p[12], p[4]))) / palm;
  return { ext, spread, pinch, palm };
}

const PROTO = {
  open: { ext: [1, 1, 1, 1, 1], spread: [9, 60] },
  flat: { ext: [null, 1, 1, 1, 1], spread: [0, 13] },
  fist: { ext: [null, 0, 0, 0, 0] },
  index: { ext: [null, 1, 0, 0, 0] },
  two: { ext: [null, 1, 1, 0, 0] },
  cupped: { ext: [null, 0.55, 0.55, 0.55, 0.5], pinchMin: 0.45 },
  pinch: { ext: [null, 0.5, 0.5, null, null], pinchMax: 0.42 },
};

export function shapeScores(f) {
  const out = {};
  for (const [k, pr] of Object.entries(PROTO)) {
    let err = 0, n = 0;
    pr.ext.forEach((v, i) => { if (v !== null) { err += Math.abs(f.ext[i] - v); n++; } });
    let s = 1 - err / n * 1.35;
    if (pr.spread) {
      const [lo, hi] = pr.spread;
      if (f.spread < lo) s -= (lo - f.spread) / 25;
      if (f.spread > hi) s -= (f.spread - hi) / 25;
    }
    if (pr.pinchMax != null) s = Math.min(s, 1 - Math.max(0, f.pinch - pr.pinchMax) * 1.6);
    if (pr.pinchMin != null) s = Math.min(s, 1 - Math.max(0, pr.pinchMin - f.pinch) * 2.2);
    out[k] = clamp01(s);
  }
  return out;
}

/** Vectơ pháp tuyến hướng ra khỏi lòng bàn tay, trong hệ toạ độ camera (x phải, y xuống, z xa camera). */
export function palmNormal(world, isRight) {
  const p = world.map(P);
  const n = unit(cross(sub(p[5], p[0]), sub(p[17], p[0])));
  return isRight ? n : [-n[0], -n[1], -n[2]];
}

const PALM_DIR = { forward: [0, 0, -1], toward: [0, 0, 1], up: [0, -1, 0], down: [0, 1, 0] };
export function palmScore(n, cats, others = []) {
  if (!cats) return null;
  let best = 0;
  for (const c of cats) {
    let d;
    if (c === 'side') d = Math.abs(n[0]);
    else if (c === 'facing') d = others.length ? others[0] : Math.abs(n[0]);
    else d = dot(n, PALM_DIR[c]);
    best = Math.max(best, clamp01((d + 0.05) / 0.8));
  }
  return best;
}

/** Điểm mục tiêu theo vùng cơ thể – toạ độ pixel trong khung đã lật gương (như người học nhìn thấy). */
export function zoneTarget(zone, pose, side) {
  if (!pose) return null;
  const k = (i) => pose[i];
  const ok = (i) => k(i) && k(i).score > 0.3;
  if (!ok(0) || !(ok(5) && ok(6))) return null;
  const nose = k(0);
  const ear = ok(3) && ok(4) ? Math.abs(k(3).x - k(4).x) : ok(1) && ok(2) ? Math.abs(k(1).x - k(2).x) * 2.4 : null;
  const sh = [(k(5).x + k(6).x) / 2, (k(5).y + k(6).y) / 2];
  const shoulderW = Math.abs(k(5).x - k(6).x);
  const faceW = ear || shoulderW * 0.45;
  const faceH = faceW * 1.25;
  const dx = side === 'right' ? 1 : -1; // phía tay thuận trên ảnh gương
  const pts = {
    forehead: [nose.x, nose.y - faceH * 0.55], temple: [nose.x + dx * faceW * 0.45, nose.y - faceH * 0.3],
    face: [nose.x + dx * faceW * 0.35, nose.y], nose: [nose.x, nose.y], mouth: [nose.x, nose.y + faceH * 0.27],
    chin: [nose.x, nose.y + faceH * 0.5], cheek: [nose.x + dx * faceW * 0.42, nose.y + faceH * 0.12],
    neck: [lerp(nose.x, sh[0], 0.6), lerp(nose.y + faceH * 0.5, sh[1], 0.55)],
    shoulder: side === 'right' ? [Math.max(k(5).x, k(6).x), sh[1]] : [Math.min(k(5).x, k(6).x), sh[1]],
    chest: [sh[0], sh[1] + shoulderW * 0.42], wrist: [sh[0], sh[1] + shoulderW * 0.7],
  };
  const pt = pts[zone];
  if (!pt) return null;
  const radius = ['chest', 'wrist'].includes(zone) ? shoulderW * 0.5 : zone === 'face' ? faceW * 0.75 : faceW * 0.5;
  return { x: pt[0], y: pt[1], radius, faceW };
}

/* ------------------------------------------------------------------ movement */

function movementScore(type, hist, handSize) {
  if (!type) return null;
  if (hist.length < 3) return 0.25;
  const xs = hist.map((h) => h.x), ys = hist.map((h) => h.y), ss = hist.map((h) => h.s);
  const s = handSize || 1;
  const span = (a) => Math.max(...a) - Math.min(...a);
  let reversals = 0, prev = 0;
  for (let i = 1; i < xs.length; i++) {
    const d = xs[i] - xs[i - 1];
    if (Math.abs(d) < s * 0.03) continue;
    const sg = Math.sign(d);
    if (prev && sg !== prev) reversals++;
    prev = sg;
  }
  const path = hist.slice(1).reduce((a, h, i) => a + Math.hypot(h.x - hist[i].x, h.y - hist[i].y), 0);
  const netY = ys[ys.length - 1] - Math.min(...ys.slice(0, Math.ceil(ys.length / 2)));
  const upY = Math.max(...ys.slice(0, Math.ceil(ys.length / 2))) - ys[ys.length - 1];
  const grow = ss[ss.length - 1] / Math.max(1e-6, Math.min(...ss)) - 1;
  switch (type) {
    case 'wave': return clamp01(reversals / 3) * 0.6 + clamp01(span(xs) / (s * 0.8)) * 0.4;
    case 'down': return clamp01(netY / (s * 0.9));
    case 'up': return clamp01(upY / (s * 0.9));
    case 'forward': return Math.max(clamp01(grow / 0.18), clamp01(path / (s * 1.6)) * 0.7);
    case 'circle': {
      const cx = xs.reduce((a, b) => a + b) / xs.length, cy = ys.reduce((a, b) => a + b) / ys.length;
      let sweep = 0;
      for (let i = 1; i < xs.length; i++) {
        let d = Math.atan2(ys[i] - cy, xs[i] - cx) - Math.atan2(ys[i - 1] - cy, xs[i - 1] - cx);
        if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        sweep += d;
      }
      return clamp01(Math.abs(sweep) / (1.7 * Math.PI)) * clamp01(span(xs) / (s * 0.5));
    }
    case 'tap': {
      let rev = 0, pv = 0;
      for (let i = 1; i < ys.length; i++) { const d = ys[i] - ys[i - 1]; if (Math.abs(d) < s * 0.025) continue; const g = Math.sign(d); if (pv && g !== pv) rev++; pv = g; }
      return clamp01(rev / 3);
    }
    case 'hold': return clamp01(1 - path / (s * 2.5));
    default: return null;
  }
}

/* ------------------------------------------------------------------ scorers */

const WEIGHTS = { shape: 0.35, palm: 0.2, location: 0.3, movement: 0.15 };

/** Chấm từ vựng VSL theo mô tả âm vị. */
export class PhonologyScorer {
  constructor(spec) { this.spec = spec; this.hist = []; this.ema = null; }
  reset() { this.hist = []; this.ema = null; }
  update({ hands, pose, width, height, t, bodyReady = false }) {
    const spec = this.spec;
    if (!spec) return null;
    if (!hands.length) { this.hist = []; this.ema = this.ema == null ? null : this.ema * 0.6; return { acc: this.ema ?? 0, parts: {}, hint: 'Đưa bàn tay vào khung hình.', noHand: true }; }
    const px = (q) => ({ x: q.x * width, y: q.y * height });
    // Chọn tay thuận: tay gần vùng mục tiêu nhất (nếu thấy cơ thể), nếu không thì tay lớn nhất.
    const info = hands.map((h) => {
      const c = px(h.points[9]); const w = px(h.points[0]);
      const size = Math.hypot(c.x - w.x, c.y - w.y);
      const isRight = /left/i.test(h.handedness || '') ? true : /right/i.test(h.handedness || '') ? false : c.x > width / 2;
      return { h, c, size, isRight, side: c.x > width / 2 ? 'right' : 'left' };
    });
    const poseIn = pose && pose.map((k) => ({ x: k.x * width, y: k.y * height, score: k.score }));
    let main = info.reduce((a, b) => (b.size > a.size ? b : a));
    let zt = spec.zone ? zoneTarget(spec.zone, poseIn, main.side) : null;
    if (zt && info.length > 1) {
      main = info.reduce((a, b) => (Math.hypot(b.c.x - zt.x, b.c.y - zt.y) < Math.hypot(a.c.x - zt.x, a.c.y - zt.y) ? b : a));
      zt = zoneTarget(spec.zone, poseIn, main.side);
    }
    const parts = {};
    const feat = handFeatures(main.h.worldPoints);
    if (spec.shapes && feat) {
      const sc = shapeScores(feat);
      parts.shape = Math.max(...spec.shapes.map((k) => sc[k] ?? 0));
    }
    if (spec.palm && main.h.worldPoints) {
      const n = palmNormal(main.h.worldPoints, main.isRight);
      let facing = [];
      if (spec.palm.includes('facing') && info.length > 1) {
        const other = info.find((o) => o !== main);
        const toOther = [other.c.x - main.c.x, 0, 0];
        facing = [dot(n, unit(toOther))];
      }
      parts.palm = palmScore(n, spec.palm, facing);
    }
    if (zt) {
      const tips = [4, 8, 12, 16, 20, 9].map((i) => px(main.h.points[i]));
      const d = Math.min(...tips.map((q) => Math.hypot(q.x - zt.x, q.y - zt.y)));
      parts.location = clamp01(Math.exp(-((d / zt.radius) ** 2)) * 1.08);
      parts.locVec = { dx: zt.x - main.c.x, dy: zt.y - main.c.y };
    }
    this.hist.push({ x: main.c.x, y: main.c.y, s: main.size, t });
    while (this.hist.length > 3 && t - this.hist[0].t > 2000) this.hist.shift();
    if (spec.movement) parts.movement = movementScore(spec.movement, this.hist, main.size);
    let sum = 0, wsum = 0;
    for (const [k, w] of Object.entries(WEIGHTS)) if (parts[k] != null) { sum += parts[k] * w; wsum += w; }
    let raw = wsum ? sum / wsum : 0;
    if (spec.hands === 2 && hands.length < 2) raw = Math.min(raw, 0.6);
    // Vị trí là tham số bắt buộc: khi mô hình cơ thể sẵn sàng mà chưa thấy mặt/vai thì chưa cho đạt.
    const needBody = spec.zone && bodyReady && !zt;
    if (needBody) raw = Math.min(raw, 0.7);
    this.ema = this.ema == null ? raw : this.ema * 0.65 + raw * 0.35;
    return { acc: this.ema, raw, parts, hint: needBody ? 'Lùi ra một chút để camera thấy cả mặt và vai – AI cần đo vị trí tay.' : hintFor(spec, parts, hands.length), measured: { location: !!zt }, zone: zt ? { x: zt.x / width, y: zt.y / height, r: zt.radius / width } : null };
  }
}

function hintFor(spec, parts, handCount) {
  if (spec.hands === 2 && handCount < 2) return 'Ký hiệu này cần cả hai tay – đưa thêm tay còn lại vào khung.';
  const items = [];
  if (parts.shape != null) items.push(['shape', parts.shape]);
  if (parts.palm != null) items.push(['palm', parts.palm]);
  if (parts.location != null) items.push(['location', parts.location]);
  if (parts.movement != null) items.push(['movement', parts.movement]);
  if (!items.length) return 'Giữ tay rõ trong khung.';
  const [k, v] = items.reduce((a, b) => (b[1] < a[1] ? b : a));
  if (meetsPracticeThreshold(v)) return 'Rất tốt! Giữ ổn định thêm một chút.';
  if (k === 'shape') return `Hình dạng tay: hãy ${SHAPE_LABEL[spec.shapes[0]]}.`;
  if (k === 'palm') return `Hướng lòng bàn tay: ${PALM_LABEL[spec.palm[0]]}.`;
  if (k === 'location') {
    const { dx, dy } = parts.locVec;
    const dir = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'đưa tay lên cao hơn' : 'hạ tay xuống thấp hơn') : (dx < 0 ? 'dịch tay sang trái' : 'dịch tay sang phải');
    return `Vị trí: ${dir}, gần ${ZONE_LABEL[spec.zone]}.`;
  }
  return `Chuyển động: ${MOVE_LABEL[spec.movement]}.`;
}

/** Điểm cho ký tự chữ/số: khoảng cách tới mẫu của chính ký tự mục tiêu (+ CNN nếu có). */
export function symbolAccuracy(features, templates, target, domain, cnnProbs) {
  if (!features || !templates?.[target]) return { acc: 0, nearest: null };
  const labels = domain === 'letters' ? 'ABCDEF' : '0123456789';
  const dist = (lab) => Math.min(...templates[lab].map((t) => poseDistance(features, t)));
  const dt = dist(target);
  let nearest = target, nd = dt;
  for (const lab of labels) { if (lab === target) continue; const d = dist(lab); if (d < nd) { nd = d; nearest = lab; } }
  // d ≤ 0.10 → 100%, 0.20 → 80% (ngưỡng nhận của bộ so khớp), 0.30 → 45%, ≥ 0.38 → 0%
  const knots = [[0.1, 1], [0.2, 0.8], [0.3, 0.45], [0.38, 0]];
  let geo = dt <= knots[0][0] ? 1 : 0;
  for (let i = 1; i < knots.length; i++) if (dt <= knots[i][0]) { const [x0, y0] = knots[i - 1], [x1, y1] = knots[i]; geo = y0 + ((dt - x0) / (x1 - x0)) * (y1 - y0); break; }
  let acc = geo;
  // CNN 3.3 là tín hiệu phụ (miền ảnh khác camera thật): chỉ cộng điểm khi CNN đồng ý, không kéo điểm xuống.
  if (cnnProbs && Number.isFinite(cnnProbs[target]) && cnnProbs[target] >= 0.72) acc = Math.min(1, acc + 0.05);
  if (nearest !== target && dt - nd > 0.02) acc = Math.min(acc, 0.6);
  return { acc: clamp01(acc), nearest, distance: dt };
}

/** Cổng hoàn thành: đạt ngưỡng liên tục trong một khoảng thời gian. */
export class HoldGate {
  constructor(threshold = LEARNING_CONFIG.practice.accuracyThreshold, holdMs = LEARNING_CONFIG.practice.holdMs) { this.threshold = threshold; this.holdMs = holdMs; this.since = null; }
  reset() { this.since = null; }
  feed(acc, t) {
    if (meetsPracticeThreshold(acc, this.threshold)) { this.since ??= t; } else this.since = null;
    const progress = this.since == null ? 0 : clamp01((t - this.since) / this.holdMs);
    return { progress, passed: progress >= 1 };
  }
}

export const LABELS = { SHAPE_LABEL, PALM_LABEL, MOVE_LABEL };
