import { Children, cloneElement, createContext, isValidElement, memo, useContext, useId, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Bối cảnh truyện vẽ bằng SVG (1600×900, phủ kín khung với preserveAspectRatio slice).
 * Phong cách storybook 2.5D: phối cảnh tầng xa – giữa – gần, đổ bóng mềm, ánh sáng ấm, chất liệu (gỗ, ngói, giấy dán tường).
 * time: day | evening | night. Thêm bối cảnh mới: viết một hàm trong SETS.
 */

/* ---------------------------------------------------------------- bảng màu theo thời điểm */
const PAL = {
  day: {
    sky: ['#4FA6EE', '#9ED3FF', '#E9F6FF'], sun: '#FFE38C', glow: '#FFF3C4', cloud: '#FFFFFF', cloudShade: '#D6E7FA',
    mtn: ['#B5D2EC', '#97BDE0'], line: '#7FB5A5', hill: ['#A7DE9F', '#86CB8E'], hill2: ['#8CD08A', '#62B072'], rim: '#D9F6BC',
    glass: ['#CFEBFF', '#8EC6F0'], window: '#BFE3FF', shade: '#2C4A7A', warm: '#FFF2C9',
  },
  evening: {
    sky: ['#5F69BE', '#F2A08C', '#FFDDB0'], sun: '#FF9A5A', glow: '#FFD1A0', cloud: '#FFE7DA', cloudShade: '#E7B6B4',
    mtn: ['#C7A3BE', '#A688B4'], line: '#8F9E95', hill: ['#B3CF91', '#8EB47F'], hill2: ['#98BE7E', '#6E9B6A'], rim: '#FFE2A8',
    glass: ['#FFE0B8', '#F0A889'], window: '#FFD58A', shade: '#4A3466', warm: '#FFD7A6',
  },
  night: {
    sky: ['#121845', '#28306C', '#4B4E91'], sun: '#FFF4CF', glow: '#C8D1FF', cloud: '#56609E', cloudShade: '#3D4682',
    mtn: ['#38417D', '#2D356B'], line: '#2E4B5E', hill: ['#3E6B6B', '#2F5A5F'], hill2: ['#335F60', '#264D54'], rim: '#6F95A0',
    glass: ['#FFE6A1', '#F7C25E'], window: '#FFD57A', shade: '#0C1236', warm: '#FFD98A',
  },
};
const Ctx = createContext({ k: '', t: 'day', P: PAL.day });
const useArt = () => { const c = useContext(Ctx); return { ...c, u: (n) => `url(#${n}${c.k})` }; };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------------------------------------------------------------- defs dùng chung */
function Defs() {
  const { k, P, t } = useArt();
  const night = t === 'night';
  return (
    <defs>
      <linearGradient id={'sky' + k} x2="0" y2="1"><stop stopColor={P.sky[0]} /><stop offset=".55" stopColor={P.sky[1]} /><stop offset="1" stopColor={P.sky[2]} /></linearGradient>
      <radialGradient id={'glow' + k}><stop stopColor={P.glow} stopOpacity=".95" /><stop offset=".35" stopColor={P.glow} stopOpacity=".45" /><stop offset="1" stopColor={P.glow} stopOpacity="0" /></radialGradient>
      <radialGradient id={'sun' + k} cx=".4" cy=".38"><stop stopColor="#FFFDF0" /><stop offset=".55" stopColor={P.sun} /><stop offset="1" stopColor={night ? '#E9E2C0' : P.sun} /></radialGradient>
      <linearGradient id={'mtn' + k} x2="0" y2="1"><stop stopColor={P.mtn[1]} /><stop offset="1" stopColor={P.sky[2]} /></linearGradient>
      <linearGradient id={'mtn2' + k} x2="0" y2="1"><stop stopColor={P.mtn[0]} /><stop offset="1" stopColor={P.sky[2]} stopOpacity=".9" /></linearGradient>
      <linearGradient id={'hill' + k} x2="0" y2="1"><stop stopColor={P.hill[0]} /><stop offset="1" stopColor={P.hill[1]} /></linearGradient>
      <linearGradient id={'hill2' + k} x2="0" y2="1"><stop stopColor={P.hill2[0]} /><stop offset="1" stopColor={P.hill2[1]} /></linearGradient>
      <linearGradient id={'glass' + k} x1="0" y1="0" x2=".6" y2="1"><stop stopColor={P.glass[0]} /><stop offset="1" stopColor={P.glass[1]} /></linearGradient>
      <linearGradient id={'wood' + k} x2="0" y2="1"><stop stopColor="#D9AE85" /><stop offset="1" stopColor="#B5845E" /></linearGradient>
      <linearGradient id={'woodDark' + k} x2="0" y2="1"><stop stopColor="#A9714F" /><stop offset="1" stopColor="#82543A" /></linearGradient>
      <linearGradient id={'trunk' + k} x2="1"><stop stopColor="#7B513B" /><stop offset=".45" stopColor="#9C6C4E" /><stop offset="1" stopColor="#6C4532" /></linearGradient>
      <linearGradient id={'path' + k} x2="0" y2="1"><stop stopColor="#EBD2AE" /><stop offset="1" stopColor="#D9B88C" /></linearGradient>
      <linearGradient id={'road' + k} x2="0" y2="1"><stop stopColor="#8E96AE" /><stop offset="1" stopColor="#6F7690" /></linearGradient>
      <linearGradient id={'water' + k} x2="0" y2="1"><stop stopColor={night ? '#3B4B86' : '#7CC4EE'} /><stop offset="1" stopColor={night ? '#24305F' : '#4D9BD2'} /></linearGradient>
      <linearGradient id={'beam' + k} x1="0" y1="0" x2=".7" y2="1"><stop stopColor={P.warm} stopOpacity={night ? 0.18 : 0.45} /><stop offset="1" stopColor={P.warm} stopOpacity="0" /></linearGradient>
      <radialGradient id={'contact' + k}><stop stopColor="#1E2C4A" stopOpacity=".38" /><stop offset="1" stopColor="#1E2C4A" stopOpacity="0" /></radialGradient>
      <radialGradient id={'lamp' + k}><stop stopColor="#FFF3B8" stopOpacity=".85" /><stop offset=".4" stopColor="#FFE08A" stopOpacity=".35" /><stop offset="1" stopColor="#FFD36A" stopOpacity="0" /></radialGradient>
      <pattern id={'tiles' + k} width="36" height="22" patternUnits="userSpaceOnUse"><rect width="36" height="22" fill="#E8735C" /><path d="M0 22 Q9 12 18 22 Q27 12 36 22" fill="#D45E49" /><path d="M0 11 H36" stroke="#C9513E" strokeWidth="1.2" opacity=".5" /></pattern>
      <pattern id={'brick' + k} width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#F1DCC4" /><path d="M0 .5 H40 M0 10.5 H40 M10 0 V10 M30 10 V20" stroke="#E2C6A8" strokeWidth="1.2" /></pattern>
      <pattern id={'planks' + k} width="180" height="34" patternUnits="userSpaceOnUse"><rect width="180" height="34" fill="#E2B98F" /><rect y="17" width="180" height="17" fill="#D9AE83" /><path d="M0 .6 H180 M0 17.4 H180 M62 0 V17 M140 17 V34" stroke="#C3926A" strokeWidth="1.3" /><path d="M10 6 Q40 4 70 7 M90 24 Q120 22 160 26" stroke="#EDCCA7" strokeWidth="1.4" opacity=".7" fill="none" /></pattern>
      <pattern id={'grass' + k} width="64" height="40" patternUnits="userSpaceOnUse"><path d="M8 30 q2 -9 4 -12 q0 7 1 12 M40 18 q2 -8 3 -10 q1 6 1 10 M28 38 q1 -7 3 -9 q0 5 0 9" stroke={night ? '#2C5154' : '#5FAE6C'} strokeWidth="2" fill="none" strokeLinecap="round" opacity=".55" /></pattern>
      <pattern id={'dots' + k} width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="2.6" fill="#fff" opacity=".7" /><circle cx="34" cy="34" r="2.6" fill="#fff" opacity=".7" /></pattern>
      <pattern id={'stripes' + k} width="54" height="10" patternUnits="userSpaceOnUse"><rect width="27" height="10" fill="#fff" opacity=".28" /></pattern>
      <pattern id={'sidewalk' + k} width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#E9DCCB" /><path d="M0 .5 H80 M.5 0 V40" stroke="#D3C2AC" strokeWidth="1.5" /></pattern>
    </defs>
  );
}

/* ---------------------------------------------------------------- trời & khí quyển */
function Sky() {
  const { u, t, P } = useArt();
  const night = t === 'night';
  return (
    <g data-depth="far">
      <rect width="1600" height="900" fill={u('sky')} />
      <circle cx="1310" cy="178" r="300" fill={u('glow')} opacity={night ? 0.45 : 0.85} />
      {night ? (
        <g>
          <path d="M1310 118 A60 60 0 1 0 1310 238 A46 60 0 1 1 1310 118Z" fill={u('sun')} transform="rotate(-24 1310 178)" />
          <circle cx="1290" cy="190" r="6" fill="#E6DDB6" opacity=".6" /><circle cx="1278" cy="160" r="4" fill="#E6DDB6" opacity=".5" />
          {Array.from({ length: 46 }, (_, i) => <circle key={i} className="twinkle" cx={rnd(i, 1) * 1600} cy={rnd(i, 2) * 430} r={0.8 + rnd(i, 3) * 2} fill="#fff" style={{ animationDelay: `${-rnd(i, 4) * 4}s` }} />)}
        </g>
      ) : (
        <g>
          <circle cx="1310" cy="178" r="74" fill={u('sun')} />
          <circle cx="1310" cy="178" r="92" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" />
          <g fill="none" stroke={P.shade} strokeWidth="3.4" strokeLinecap="round" opacity=".45" className="drift" style={{ animationDuration: '26s' }}>
            <path d="M520 190 q10 -9 20 0 q10 -9 20 0" /><path d="M580 160 q8 -7 16 0 q8 -7 16 0" /><path d="M470 150 q7 -6 14 0 q7 -6 14 0" />
          </g>
        </g>
      )}
      <Cloud x={250} y={168} s={1.05} />
      <Cloud x={820} y={110} s={0.78} />
      <Cloud x={1500} y={300} s={0.62} />
      <Cloud x={1080} y={250} s={0.45} o={0.8} />
    </g>
  );
}

function Cloud({ x, y, s = 1, o = 1 }) {
  const { P } = useArt();
  return (
    <g className="drift" style={{ animationDuration: `${18 + s * 10}s` }} opacity={o}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-120 24 Q-134 -6 -98 -18 Q-92 -56 -48 -52 Q-26 -92 22 -76 Q62 -96 86 -52 Q128 -52 126 -12 Q142 18 106 26 Z" fill={P.cloud} />
        <path d="M-120 24 Q-70 34 -4 28 Q60 36 106 26 Q130 18 124 -2 Q98 18 44 12 Q-22 22 -66 10 Q-104 6 -120 24Z" fill={P.cloudShade} />
        <path d="M-78 -32 Q-56 -54 -28 -48 M8 -68 Q40 -78 64 -56" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".75" fill="none" />
      </g>
    </g>
  );
}

/** Núi xa + rặng cây xa + đồi giữa – phối cảnh không khí (xa nhạt dần về đường chân trời). */
function Landscape({ horizon = 540, hills = true }) {
  const { u, P } = useArt();
  const h = horizon;
  return (
    <>
      <g data-depth="far">
        <path d={`M-40 ${h - 40} L120 ${h - 170} L230 ${h - 95} L360 ${h - 215} L520 ${h - 70} L640 ${h - 150} L780 ${h - 60} L930 ${h - 190} L1090 ${h - 80} L1220 ${h - 160} L1380 ${h - 70} L1500 ${h - 140} L1640 ${h - 60} V${h + 60} H-40Z`} fill={u('mtn')} />
        <path d={`M360 ${h - 215} L392 ${h - 178} L370 ${h - 182} L350 ${h - 160} L330 ${h - 186} Z M930 ${h - 190} L962 ${h - 152} L940 ${h - 158} L918 ${h - 138} L898 ${h - 160} Z`} fill="#fff" opacity=".55" />
        <path d={`M-40 ${h + 10} Q160 ${h - 90} 380 ${h - 30} T820 ${h - 50} T1250 ${h - 40} T1640 ${h - 30} V${h + 80} H-40Z`} fill={u('mtn2')} />
        <g fill={P.line} opacity=".75">
          {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={i * 56 - 20} cy={h + 8 - rnd(i, 9) * 18} rx={30 + rnd(i, 3) * 14} ry={22 + rnd(i, 4) * 16} />)}
        </g>
      </g>
      {hills && (
        <g data-depth="far">
          <path d={`M-40 ${h + 40} Q300 ${h - 50} 640 ${h + 20} T1300 ${h + 6} T1640 ${h + 20} V900 H-40z`} fill={u('hill')} />
          <path d={`M-40 ${h + 40} Q300 ${h - 50} 640 ${h + 20} T1300 ${h + 6} T1640 ${h + 20}`} stroke={P.rim} strokeWidth="5" fill="none" opacity=".8" />
        </g>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- thực vật */
function Tree({ x, y, s = 1, tone = 0 }) {
  const { u, t } = useArt();
  const night = t === 'night';
  const C = [
    ['#3C8C5F', '#56AE70', '#83CE83', '#C8EFA3'],
    ['#3E8A6A', '#5BB383', '#8ED79A', '#D2F3B5'],
    ['#4E8F4A', '#79B85A', '#A9D772', '#E6F6A6'],
  ][tone % 3].map((c) => (night ? shade(c, -0.45) : c));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="14" cy="8" rx="110" ry="18" fill={u('contact')} />
      <path d="M-18 8 C-12 -38 -10 -82 -14 -126 L14 -126 C11 -82 13 -38 22 8 Q2 14 -18 8Z" fill={u('trunk')} />
      <path d="M-4 -70 C-20 -84 -36 -98 -50 -122 M6 -88 C24 -104 40 -120 54 -144" stroke="#7B513B" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M-6 -110 Q-4 -60 -8 0" stroke="#C08F6B" strokeWidth="5" strokeLinecap="round" opacity=".55" />
      <path d="M-30 8 q12 -10 18 -2 M18 8 q8 -8 16 0" stroke="#6C4532" strokeWidth="6" strokeLinecap="round" fill="none" />
      <g className="sway" style={{ animationDelay: `${(x % 9) * -0.7}s` }}>
        {[[-62, -130, 56], [62, -140, 60], [0, -206, 66], [-10, -142, 74], [-48, -188, 50], [48, -196, 54]].map(([cx, cy, r], i) => <circle key={'d' + i} cx={cx + 10} cy={cy + 12} r={r} fill={C[0]} />)}
        {[[-62, -136, 54], [60, -146, 58], [0, -210, 64], [-8, -150, 70], [-46, -194, 48], [46, -202, 52]].map(([cx, cy, r], i) => <circle key={'b' + i} cx={cx} cy={cy} r={r} fill={C[1]} />)}
        {[[-60, -150, 34], [-30, -208, 34], [8, -232, 34], [44, -166, 32], [-6, -172, 36]].map(([cx, cy, r], i) => <circle key={'l' + i} cx={cx - 6} cy={cy - 6} r={r} fill={C[2]} />)}
        {[[-70, -160], [-40, -220], [0, -244], [36, -178], [-14, -184]].map(([cx, cy], i) => <ellipse key={'h' + i} cx={cx} cy={cy} rx="12" ry="7" fill={C[3]} opacity=".85" transform={`rotate(-25 ${cx} ${cy})`} />)}
        {Array.from({ length: 10 }, (_, i) => <path key={'f' + i} d={`M${-80 + rnd(i, 11) * 160} ${-110 - rnd(i, 12) * 120} q6 -8 12 0 q-6 6 -12 0Z`} fill={C[3]} opacity=".55" />)}
        <path d="M-118 -120 A120 120 0 0 0 70 -86" stroke={C[0]} strokeWidth="10" fill="none" opacity=".35" />
      </g>
    </g>
  );
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
  return `#${((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1)}`;
}

function Bush({ x, y, s = 1, flowers = null, tone = 0 }) {
  const { u, t } = useArt();
  const C = [['#3F8E62', '#5DB574', '#8BD487'], ['#3C8670', '#5AAE88', '#8FD5A6']][tone % 2].map((c) => (t === 'night' ? shade(c, -0.45) : c));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="6" cy="16" rx="96" ry="14" fill={u('contact')} />
      {[[-48, 2, 36], [0, -16, 46], [46, 0, 38], [-20, 6, 34], [24, 8, 34]].map(([cx, cy, r], i) => <circle key={i} cx={cx + 6} cy={cy + 6} r={r} fill={C[0]} />)}
      {[[-48, -2, 34], [0, -20, 44], [46, -4, 36], [-20, 2, 32], [24, 4, 32]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={C[1]} />)}
      {[[-54, -14, 18], [-6, -40, 22], [38, -18, 18]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={C[2]} />)}
      {flowers && [[-50, -20], [-14, -46], [22, -28], [52, -12], [-28, -6], [10, -10]].map(([fx, fy], i) => <Bloom key={i} x={fx} y={fy} c={flowers[i % flowers.length]} r={7} />)}
    </g>
  );
}

function Bloom({ x, y, c = '#FF8FA3', r = 8 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.5} ry={r * 0.68} fill={c} transform={`rotate(${a})`} />)}
      <circle r={r * 0.36} fill="#FFE38C" /><circle r={r * 0.16} cx={-r * 0.1} cy={-r * 0.12} fill="#fff" opacity=".7" />
    </g>
  );
}

function FlowerBed({ x, y, n = 8, w = 34, colors = ['#FF8FA3', '#FFC83D', '#B19CFF', '#FF9F6B'] }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const fx = x + i * w + rnd(i, x) * 10, fy = y + rnd(i, 3) * 18;
        return (
          <g key={i}>
            <path d={`M${fx} ${fy + 30} Q${fx - 2} ${fy + 14} ${fx} ${fy}`} stroke="#3E8E5C" strokeWidth="3" fill="none" />
            <path d={`M${fx} ${fy + 22} q-14 -4 -16 -14 q12 0 16 14Z M${fx} ${fy + 18} q12 -6 14 -16 q-12 2 -14 16Z`} fill="#5DB574" />
            <Bloom x={fx} y={fy} c={colors[i % colors.length]} r={8 + rnd(i, 7) * 3} />
          </g>
        );
      })}
    </g>
  );
}

function GrassField({ y = 640, h = 260, d = 'M-40 640 Q420 560 820 640 T1640 620 V900 H-40z' }) {
  const { u, P } = useArt();
  return (
    <g>
      <path d={d} fill={u('hill2')} />
      <path d={d} fill={u('grass')} />
      <path d={d.split('V')[0]} stroke={P.rim} strokeWidth="4" fill="none" opacity=".6" />
      <g fill={P.hill2[1]} opacity=".55">
        {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${rnd(i, 21) * 1600} ${y + 40 + rnd(i, 22) * (h - 60)} q3 -16 7 -22 q1 12 2 22 q4 -12 9 -16 q-3 8 -2 16Z`} />)}
      </g>
    </g>
  );
}

function Fence({ x, y, n = 9, gap = 62, h = 70 }) {
  const { u } = useArt();
  return (
    <g>
      <ellipse cx={x + (n * gap) / 2} cy={y + 8} rx={(n * gap) / 2 + 30} ry="12" fill={u('contact')} opacity=".7" />
      <rect x={x - 10} y={y - h * 0.62} width={n * gap + 20} height="12" rx="5" fill="#F3EBDD" stroke="#CBBBA2" strokeWidth="2" />
      <rect x={x - 10} y={y - h * 0.3} width={n * gap + 20} height="12" rx="5" fill="#F3EBDD" stroke="#CBBBA2" strokeWidth="2" />
      {Array.from({ length: n + 1 }, (_, i) => (
        <g key={i} transform={`translate(${x + i * gap} ${y})`}>
          <path d={`M-9 0 V${-h + 12} L0 ${-h} L9 ${-h + 12} V0Z`} fill="#FFFDF7" stroke="#CBBBA2" strokeWidth="2" strokeLinejoin="round" />
          <path d={`M4 -6 V${-h + 14}`} stroke="#E8DDCB" strokeWidth="4" />
        </g>
      ))}
    </g>
  );
}

/* ---------------------------------------------------------------- kiến trúc */
function Win({ x, y, w = 80, h = 80, frame = '#FFFFFF', sill = true, box = null, curtain = null, arch = false }) {
  const { u, t } = useArt();
  const lit = t !== 'day';
  return (
    <g>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={arch ? w / 2 : 10} fill={frame} />
      <rect x={x} y={y} width={w} height={h} rx={arch ? w / 2 - 6 : 6} fill={u('glass')} />
      {lit && <rect x={x} y={y} width={w} height={h} rx={arch ? w / 2 - 6 : 6} fill="#FFD98A" opacity=".35" />}
      <path d={`M${x + 6} ${y + h * 0.55} L${x + w * 0.5} ${y + 6} H${x + w * 0.66} L${x + 6} ${y + h * 0.78}Z`} fill="#fff" opacity=".35" />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke={frame} strokeWidth="5" />
      {curtain && <g fill={curtain} opacity=".95"><path d={`M${x} ${y} h${w * 0.26} q-6 ${h * 0.5} -${w * 0.2} ${h} h-${w * 0.06}z`} /><path d={`M${x + w} ${y} h-${w * 0.26} q6 ${h * 0.5} ${w * 0.2} ${h} h${w * 0.06}z`} /></g>}
      {sill && <rect x={x - 12} y={y + h + 4} width={w + 24} height="9" rx="4" fill="#E7D7C3" />}
      {box && <g><rect x={x - 4} y={y + h + 12} width={w + 8} height="16" rx="4" fill="#B5754F" />{Array.from({ length: Math.round(w / 18) }, (_, i) => <Bloom key={i} x={x + 6 + i * 18} y={y + h + 8} c={box[i % box.length]} r={6} />)}</g>}
    </g>
  );
}

function Smoke({ x, y }) {
  return <g fill="#fff" opacity=".7">{[0, 1, 2].map((i) => <circle key={i} className="smoke" cx={x} cy={y} r={10 + i * 5} style={{ animationDelay: `${i * -1.6}s` }} />)}</g>;
}

/* ---------------------------------------------------------------- nội thất */
function Room({ wall = '#FFF6EA', trim = '#F1DFCC', pattern = 'dots', wainscot = '#F7E9D8', floor = 'planks', floorTint = null, y = 690 }) {
  const { u, t } = useArt();
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <radialGradient id={'wall' + id} cx=".3" cy=".15" r="1.1"><stop stopColor="#FFFFFF" /><stop offset=".5" stopColor={wall} /><stop offset="1" stopColor={trim} /></radialGradient>
        <linearGradient id={'floorShade' + id} x2="0" y2="1"><stop stopColor="#5B3A28" stopOpacity=".32" /><stop offset=".25" stopColor="#5B3A28" stopOpacity="0" /><stop offset=".55" stopColor="#FFFFFF" stopOpacity=".12" /><stop offset="1" stopColor="#5B3A28" stopOpacity=".12" /></linearGradient>
        <linearGradient id={'side' + id} x2="1"><stop stopColor="#2A3D63" stopOpacity=".16" /><stop offset=".12" stopColor="#2A3D63" stopOpacity="0" /><stop offset=".88" stopColor="#2A3D63" stopOpacity="0" /><stop offset="1" stopColor="#2A3D63" stopOpacity=".16" /></linearGradient>
      </defs>
      <rect x="-25" width="1650" height={y} fill={`url(#wall${id})`} />
      {pattern && <rect x="-25" width="1650" height={y - 160} fill={u(pattern)} opacity=".55" />}
      <rect x="-25" y="0" width="1650" height="26" fill={trim} /><rect x="-25" y="26" width="1650" height="6" fill="#fff" opacity=".8" />
      <rect x="-25" y={y - 165} width="1650" height="165" fill={wainscot} />
      <rect x="-25" y={y - 170} width="1650" height="10" rx="3" fill="#FFFFFF" /><rect x="-25" y={y - 160} width="1650" height="4" fill={trim} />
      {Array.from({ length: 11 }, (_, i) => <rect key={i} x={i * 150 + 18} y={y - 140} width="116" height="106" rx="8" fill="none" stroke={trim} strokeWidth="3" />)}
      <rect x="-25" y={y - 20} width="1650" height="20" fill="#FFFFFF" /><rect x="-25" y={y - 4} width="1650" height="6" fill="#B79A86" opacity=".4" />
      <rect x="-25" y={y} width="1650" height={900 - y} fill={u(floor)} />
      {floorTint && <rect x="-25" y={y} width="1650" height={900 - y} fill={floorTint} opacity=".35" style={{ mixBlendMode: 'multiply' }} />}
      <rect x="-25" y={y} width="1650" height={900 - y} fill={`url(#floorShade${id})`} />
      <rect x="-25" width="1650" height="900" fill={`url(#side${id})`} />
      {t === 'night' && <rect x="-25" width="1650" height="900" fill="#141B4D" opacity=".28" />}
    </g>
  );
}

function RoomWindow({ x, y, w, h, curtains = '#F7A9A0', rod = true }) {
  const { u, t, P } = useArt();
  const night = t === 'night';
  return (
    <g>
      {t !== 'night' && <path d={`M${x} ${y + h} L${x + w} ${y + h} L${x + w + 520} 900 L${x + 120} 900Z`} fill={u('beam')} style={{ mixBlendMode: 'screen' }} />}
      <rect x={x - 22} y={y - 16} width={w + 44} height={h + 44} rx="20" fill="#7C5E4E" opacity=".14" />
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx="16" fill="#FFFFFF" />
      <rect x={x} y={y} width={w} height={h} rx="8" fill={u('sky')} />
      {night ? <g><circle cx={x + w * 0.7} cy={y + h * 0.28} r={h * 0.1} fill="#FFF4CF" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} className="twinkle" cx={x + 20 + rnd(i, x) * (w - 40)} cy={y + 14 + rnd(i, y) * h * 0.4} r="2.2" fill="#fff" style={{ animationDelay: `${-i}s` }} />)}</g>
        : <circle cx={x + w * 0.72} cy={y + h * 0.3} r={h * 0.1} fill={P.sun} />}
      <path d={`M${x} ${y + h * 0.62} Q${x + w * 0.3} ${y + h * 0.48} ${x + w * 0.55} ${y + h * 0.58} T${x + w} ${y + h * 0.54} V${y + h} H${x}Z`} fill={P.hill[1]} opacity=".9" />
      <g fill={P.hill2[1]}>{[0.12, 0.3, 0.82].map((f) => <circle key={f} cx={x + w * f} cy={y + h * 0.66} r={h * 0.09} />)}</g>
      <path d={`M${x + 10} ${y + h * 0.5} L${x + w * 0.42} ${y + 10} H${x + w * 0.55} L${x + 10} ${y + h * 0.68}Z`} fill="#fff" opacity=".28" />
      <rect x={x + w / 2 - 5} y={y} width="10" height={h} fill="#FFFFFF" /><rect x={x} y={y + h / 2 - 5} width={w} height="10" fill="#FFFFFF" />
      <rect x={x - 26} y={y + h + 8} width={w + 52} height="18" rx="6" fill="#E2CDB6" /><rect x={x - 26} y={y + h + 4} width={w + 52} height="10" rx="5" fill="#FFFBF3" />
      {curtains && <g>
        {rod && <path d={`M${x - 50} ${y - 30} H${x + w + 50}`} stroke="#A68068" strokeWidth="7" strokeLinecap="round" />}
        <path d={`M${x - 46} ${y - 28} h70 q-14 ${h * 0.55} 6 ${h + 60} h-80 q-10 -${h * 0.5} 4 -${h + 60}z`} fill={curtains} />
        <path d={`M${x + w + 46} ${y - 28} h-70 q14 ${h * 0.55} -6 ${h + 60} h80 q10 -${h * 0.5} -4 -${h + 60}z`} fill={curtains} />
        <path d={`M${x - 26} ${y - 20} q-8 ${h * 0.6} 4 ${h + 46} M${x + w + 26} ${y - 20} q8 ${h * 0.6} -4 ${h + 46}`} stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none" />
        <path d={`M${x - 14} ${y - 20} q-6 ${h * 0.6} 6 ${h + 46} M${x + w + 14} ${y - 20} q6 ${h * 0.6} -6 ${h + 46}`} stroke="#000" strokeOpacity=".08" strokeWidth="6" fill="none" />
      </g>}
    </g>
  );
}

function Frame({ x, y, w = 160, h = 120, art = 'hills' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="6" y="8" width={w} height={h} rx="10" fill="#6E5446" opacity=".16" />
      <rect width={w} height={h} rx="9" fill="#C69B78" /><rect x="8" y="8" width={w - 16} height={h - 16} rx="5" fill="#FFFDF6" />
      <rect x="18" y="18" width={w - 36} height={h - 36} rx="3" fill={art === 'sea' ? '#CDE9FB' : '#E1EEFA'} />
      {art === 'sea' ? <><circle cx={w * 0.7} cy={h * 0.38} r="10" fill="#FFD781" /><path d={`M18 ${h * 0.62} Q${w * 0.3} ${h * 0.55} ${w * 0.5} ${h * 0.62} T${w - 18} ${h * 0.6} V${h - 18} H18Z`} fill="#6FB2DE" /></>
        : <><circle cx={w * 0.72} cy={h * 0.36} r="11" fill="#FFD781" /><path d={`M18 ${h - 18} L${w * 0.35} ${h * 0.45} L${w * 0.55} ${h * 0.68} L${w * 0.72} ${h * 0.52} L${w - 18} ${h - 18}Z`} fill="#8EC0A3" /></>}
    </g>
  );
}

function Clock({ x, y, r = 46, rim = '#C4A58E' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="5" cy="7" r={r + 4} fill="#6E5446" opacity=".14" /><circle r={r} fill={rim} /><circle r={r - 7} fill="#FFFDF7" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M0 ${-r + 12}v${i % 3 ? 4 : 7}`} transform={`rotate(${i * 30})`} stroke="#9CA7BA" strokeWidth={i % 3 ? 2 : 3} strokeLinecap="round" />)}
      <path d={`M0 0 V${-r * 0.5} M0 0 L${r * 0.36} ${r * 0.2}`} stroke="#4D6386" strokeWidth="4.5" strokeLinecap="round" />
      <circle r="4" fill="#E08A6A" />
    </g>
  );
}

function Plant({ x, y, s = 1, pot = '#D98E72' }) {
  const { u } = useArt();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="6" rx="62" ry="12" fill={u('contact')} />
      <path d="M-36 -70 H36 L28 2 Q28 8 20 8 H-20 Q-28 8 -28 2Z" fill={pot} /><rect x="-42" y="-80" width="84" height="16" rx="6" fill={shade(pot, 0.2)} />
      <path d="M-20 -60 L-16 0" stroke="#fff" strokeOpacity=".3" strokeWidth="6" strokeLinecap="round" />
      <g className="sway">
        {[[-8, -150, -30], [-34, -120, -58], [26, -138, 28], [36, -104, 60], [-44, -94, -74], [6, -110, 6], [-18, -176, -12]].map(([lx, ly, a], i) => (
          <g key={i} transform={`translate(${lx} ${ly}) rotate(${a})`}><path d="M0 34 Q-24 6 0 -34 Q24 6 0 34Z" fill={i % 2 ? '#5FB386' : '#3F9A6E'} /><path d="M0 28 V-26" stroke="#D1F1D2" strokeOpacity=".55" strokeWidth="2" /></g>
        ))}
      </g>
    </g>
  );
}

function Rug({ x, y, rx = 420, ry = 70, c1 = '#C9D8F6', c2 = '#A8BEEA' }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 12} rx={rx + 14} ry={ry + 10} fill="#2D3E5E" opacity=".12" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={c2} /><ellipse cx={x} cy={y - 4} rx={rx - 16} ry={ry - 12} fill={c1} />
      <ellipse cx={x} cy={y - 4} rx={rx - 46} ry={ry - 28} fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="14 10" opacity=".55" />
    </g>
  );
}

function Lamp({ x, y, h = 250 }) {
  const { u, t } = useArt();
  return (
    <g transform={`translate(${x} ${y})`}>
      {t !== 'day' && <circle cx="0" cy={-h + 20} r="190" fill={u('lamp')} />}
      <ellipse cx="0" cy="6" rx="64" ry="12" fill={u('contact')} />
      <rect x="-6" y={-h + 50} width="12" height={h - 50} rx="5" fill="#AD9A8A" /><ellipse cx="0" cy="2" rx="46" ry="11" fill="#9F8775" />
      <path d={`M-58 ${-h + 54} L-34 ${-h - 30} H34 L58 ${-h + 54} Q0 ${-h + 66} -58 ${-h + 54}Z`} fill="#F9D879" stroke="#DCAA52" strokeWidth="2" />
      <path d={`M-40 ${-h + 46} L-22 ${-h - 22}`} stroke="#FFF6CB" strokeWidth="5" opacity=".7" />
    </g>
  );
}

/* ---------------------------------------------------------------- phòng khách */
function LivingRoom() {
  const { u } = useArt();
  return (
    <>
      <Room wall="#FFF7EA" trim="#F0DCC7" pattern="dots" wainscot="#F6E6D3" />
      <RoomWindow x={180} y={150} w={360} h={260} curtains="#F7A9A0" />
      <Frame x={660} y={170} w={238} h={168} />
      <Frame x={930} y={200} w={120} h={150} art="sea" />
      <Clock x={1200} y={250} />
      <Rug x={820} y={792} rx={500} ry={84} />
      <Lamp x={110} y={700} />
      <Plant x={640} y={706} s={1.05} />
      {/* kệ sách */}
      <g transform="translate(790 440)">
        <rect x="8" y="10" width="206" height="262" rx="12" fill="#6E5446" opacity=".16" />
        <rect width="200" height="256" rx="10" fill={u('wood')} /><rect x="-8" y="-6" width="216" height="16" rx="6" fill="#E3C3A1" />
        {[24, 138].map((sy, k) => <g key={sy}><rect x="14" y={sy} width="172" height="94" rx="5" fill="#8E654C" opacity=".45" />
          {Array.from({ length: 7 }, (_, i) => <g key={i}><rect x={22 + i * 23} y={sy + 10 + (i % 3) * 7} width="19" height={84 - (i % 3) * 7} rx="3" fill={['#7CA7DF', '#F2C675', '#85BCA4', '#E8A7AA', '#B49CE6'][(i + k) % 5]} /><rect x={25 + i * 23} y={sy + 22 + (i % 3) * 7} width="13" height="4" rx="2" fill="#fff" opacity=".5" /></g>)}
        </g>)}
        <rect x="0" y="122" width="200" height="12" rx="4" fill="#E1B794" />
      </g>
      {/* sofa */}
      <g transform="translate(1070 486)">
        <ellipse cx="190" cy="250" rx="240" ry="30" fill={u('contact')} />
        <rect x="22" y="196" width="24" height="44" rx="9" fill="#7E635A" /><rect x="334" y="196" width="24" height="44" rx="9" fill="#7E635A" />
        <rect x="0" y="18" width="380" height="196" rx="48" fill="#6E8DDB" />
        <rect x="0" y="18" width="380" height="80" rx="40" fill="#8FA8EC" opacity=".6" />
        <rect x="34" y="36" width="152" height="118" rx="28" fill="#9DB4F0" stroke="#6A88D2" strokeWidth="2" /><rect x="192" y="36" width="152" height="118" rx="28" fill="#9DB4F0" stroke="#6A88D2" strokeWidth="2" />
        <path d="M56 52 H160 M214 52 H320" stroke="#E3ECFF" strokeWidth="5" opacity=".5" strokeLinecap="round" />
        <rect x="18" y="138" width="344" height="88" rx="28" fill="#89A3EA" stroke="#6A88D2" strokeWidth="2" /><path d="M190 142 v78" stroke="#6A88D2" strokeWidth="2" />
        <rect x="-22" y="102" width="68" height="128" rx="32" fill="#7C99E3" /><rect x="334" y="102" width="68" height="128" rx="32" fill="#7C99E3" />
        <rect x="-14" y="108" width="20" height="100" rx="10" fill="#fff" opacity=".22" />
        <g transform="translate(64 48) rotate(-11 46 36)"><rect x="-3" y="-4" width="92" height="78" rx="18" fill="#FFD67C" stroke="#E9B652" strokeWidth="2" /><path d="M9 8 H75 V62H9Z" stroke="#FFF9D8" strokeDasharray="4 5" fill="none" opacity=".7" /></g>
        <g transform="translate(236 60) rotate(7 45 32)"><rect width="90" height="70" rx="15" fill="#F2B8D6" stroke="#D493B6" strokeWidth="2" /><path d="M8 54 L37 13 L72 54" stroke="#FCE3F1" strokeWidth="3" opacity=".85" fill="none" /></g>
      </g>
      {/* bàn trà */}
      <g transform="translate(560 690)">
        <ellipse cx="150" cy="86" rx="170" ry="18" fill={u('contact')} />
        <rect x="20" y="22" width="14" height="62" rx="5" fill="#9C6C4E" /><rect x="266" y="22" width="14" height="62" rx="5" fill="#9C6C4E" />
        <rect x="0" y="0" width="300" height="28" rx="12" fill={u('wood')} /><rect x="10" y="3" width="280" height="6" rx="3" fill="#fff" opacity=".35" />
        <g transform="translate(70 -24)"><path d="M0 0 h40 l-4 22 h-32z" fill="#FFFFFF" stroke="#C9D6EA" strokeWidth="2" /><path d="M40 6 q12 0 10 10 q-2 6 -10 4" stroke="#C9D6EA" strokeWidth="3" fill="none" /></g>
        <g transform="translate(170 -38)"><ellipse cx="34" cy="38" rx="44" ry="8" fill="#E8B07A" />{[[10, 30, '#F2674E'], [30, 22, '#FFC83D'], [50, 30, '#7CCB92']].map(([fx, fy, c], i) => <circle key={i} cx={fx} cy={fy} r="11" fill={c} />)}</g>
      </g>
    </>
  );
}

/* ---------------------------------------------------------------- các bối cảnh */
const SETS = {
  'home-out': (t) => (
    <>
      <Sky /><Landscape horizon={520} />
      <GrassField y={620} d="M-40 640 Q420 580 820 640 T1640 620 V900 H-40z" />
      <Tree x={180} y={720} s={1.15} />
      <Tree x={1480} y={690} s={0.85} tone={1} />
      {/* ngôi nhà 2.5D */}
      <g transform="translate(780 260)" data-depth="mid">
        <ellipse cx="290" cy="440" rx="360" ry="36" fill="url(#contact)" />
        <path d="M480 150 L620 110 V420 L480 440Z" fill="#EBCDA9" /><path d="M480 150 L620 110 V420 L480 440Z" fill="url(#brick)" opacity=".5" />
        <rect x="40" y="150" width="440" height="290" fill="#FFF2DE" /><rect x="40" y="150" width="440" height="290" fill="url(#brick)" opacity=".55" />
        <rect x="40" y="400" width="440" height="40" fill="#E5CBA9" />
        <path d="M-4 170 L260 -14 L524 170Z" fill="url(#tiles)" /><path d="M-4 170 L260 -14 L524 170" stroke="#B9483A" strokeWidth="16" fill="none" strokeLinejoin="round" />
        <path d="M524 170 L260 -14 L360 -40 L656 120Z" fill="#C9594A" /><path d="M260 -14 L360 -40" stroke="#B9483A" strokeWidth="12" strokeLinecap="round" />
        <rect x="370" y="-20" width="50" height="96" fill="#C9705C" /><rect x="362" y="-30" width="66" height="16" rx="4" fill="#B35E4B" />
        <Smoke x={395} y={-46} />
        <Win x={80} y={220} w={110} h={100} box={['#FF8FA3', '#FFC83D', '#B19CFF']} curtain="#FFC4B8" />
        <Win x={330} y={220} w={110} h={100} box={['#FFC83D', '#FF8FA3']} curtain="#FFC4B8" />
        <Win x={530} y={210} w={56} h={80} frame="#F6EAD9" sill={false} />
        <g transform="translate(212 268)">
          <rect x="-10" y="-10" width="116" height="182" rx="52" fill="#E2C39F" />
          <rect width="96" height="172" rx="46" fill="#9C6B4E" /><rect x="10" y="14" width="76" height="60" rx="30" fill="#B98666" />
          <rect x="14" y="90" width="68" height="70" rx="8" fill="#B98666" /><circle cx="78" cy="98" r="6" fill="#FFC83D" />
          <rect x="-30" y="166" width="156" height="14" rx="5" fill="#D9C2A6" /><rect x="-44" y="178" width="184" height="14" rx="5" fill="#CDB394" />
        </g>
        <g transform="translate(196 278)"><rect x="-4" y="0" width="8" height="18" fill="#6F5A4E" /><path d="M-12 18 h24 l-4 24 h-16z" fill="#FFE38C" stroke="#C99A42" strokeWidth="2" />{t !== 'day' && <circle cx="0" cy="30" r="60" fill="url(#lamp)" />}</g>
      </g>
      <path d="M980 900 Q1010 800 1000 712 h100 q16 90 80 188z" fill="url(#path)" />
      {[[1020, 760, 26], [1060, 820, 30], [1012, 870, 34]].map(([sx, sy, r], i) => <ellipse key={i} cx={sx + 30} cy={sy} rx={r} ry={r * 0.42} fill="#D2B48E" />)}
      <Fence x={100} y={760} n={10} />
      <Bush x={760} y={730} flowers={['#FF8FA3', '#FFF']} /><Bush x={1340} y={760} s={1.15} tone={1} />
      <FlowerBed x={250} y={790} n={9} />
      <g transform="translate(1250 690)"><rect x="-4" y="0" width="8" height="70" fill="#8C6A54" /><rect x="-30" y="-36" width="60" height="40" rx="12" fill="#5B9BFA" /><rect x="-30" y="-36" width="60" height="14" rx="7" fill="#7FB3FF" /><rect x="22" y="-46" width="6" height="22" fill="#F2674E" /></g>
    </>
  ),
  'home-in': () => <LivingRoom />,
  dining: (t) => (
    <>
      <Room wall="#FFF3E8" trim="#F6DCC7" pattern="stripes" wainscot="#F3DFCB" />
      <RoomWindow x={1080} y={150} w={330} h={240} curtains="#F3C969" />
      <Frame x={180} y={190} w={200} h={150} art="sea" />
      <Clock x={520} y={240} r={40} />
      {/* tủ bát */}
      <g transform="translate(120 420)">
        <rect x="8" y="10" width="300" height="290" rx="12" fill="#6E5446" opacity=".15" />
        <rect width="300" height="280" rx="12" fill="url(#wood)" /><rect x="-8" y="-8" width="316" height="18" rx="6" fill="#E3C3A1" />
        <rect x="18" y="22" width="264" height="120" rx="8" fill="#F8EEE2" stroke="#C69B78" strokeWidth="3" />
        {Array.from({ length: 5 }, (_, i) => <g key={i}><ellipse cx={50 + i * 52} cy="70" rx="22" ry="22" fill="#FFFFFF" stroke="#BFD4EE" strokeWidth="3" /><circle cx={50 + i * 52} cy="70" r="9" fill="#DDEBFA" /></g>)}
        <rect x="24" y="110" width="252" height="8" rx="3" fill="#C69B78" />
        <rect x="18" y="160" width="128" height="100" rx="8" fill="#C7966F" /><rect x="154" y="160" width="128" height="100" rx="8" fill="#C7966F" />
        <circle cx="130" cy="210" r="6" fill="#F3D9A0" /><circle cx="170" cy="210" r="6" fill="#F3D9A0" />
      </g>
      <g transform="translate(800 0)">
        <path d="M0 0 V190" stroke="#8C89AE" strokeWidth="4" />
        {t !== 'day' && <circle cx="0" cy="290" r="260" fill="url(#lamp)" />}
        <path d="M-96 268 Q-90 196 0 186 Q90 196 96 268Z" fill="#FFC83D" stroke="#E3A41F" strokeWidth="3" /><ellipse cx="0" cy="268" rx="96" ry="16" fill="#F5AE13" /><ellipse cx="0" cy="270" rx="46" ry="10" fill="#FFF7D6" />
        <path d="M-60 250 Q-50 210 -10 200" stroke="#FFF1B8" strokeWidth="6" opacity=".7" fill="none" strokeLinecap="round" />
      </g>
      {/* bàn ăn */}
      <g transform="translate(400 560)">
        <ellipse cx="400" cy="250" rx="470" ry="40" fill="url(#contact)" />
        {[[40, 40], [720, 40]].map(([cx]) => <rect key={cx} x={cx} y="40" width="28" height="210" rx="6" fill="#9C6C4E" />)}
        <rect x="-20" y="0" width="840" height="48" rx="20" fill="url(#wood)" />
        <path d="M-10 6 H810 V58 Q760 82 700 58 Q640 82 580 58 Q520 82 460 58 Q400 82 340 58 Q280 82 220 58 Q160 82 100 58 Q40 82 -10 58Z" fill="#FFF7EE" />
        <path d="M-10 6 H810 V26 H-10Z" fill="#F2674E" opacity=".18" />
        <g transform="translate(400 -28)">
          <ellipse cx="0" cy="26" rx="120" ry="22" fill="#D9573F" /><path d="M-110 24 Q-104 -38 0 -44 Q104 -38 110 24Z" fill="#F2674E" /><ellipse cx="0" cy="-44" rx="40" ry="10" fill="#E0503A" /><rect x="-12" y="-62" width="24" height="18" rx="6" fill="#C9452F" />
          <path d="M-80 -6 Q-70 -32 -40 -36" stroke="#FFB1A2" strokeWidth="8" opacity=".6" fill="none" strokeLinecap="round" />
          <g fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".75">{[-30, 0, 30].map((sx, i) => <path key={sx} className="steam" d={`M${sx} -76 q-14 -26 0 -48 q14 -22 0 -46`} style={{ animationDelay: `${i * -0.9}s` }} />)}</g>
        </g>
        {[120, 230, 570, 680].map((bx, i) => <g key={bx} transform={`translate(${bx} -6)`}><ellipse cx="0" cy="8" rx="50" ry="14" fill="#fff" stroke="#D6E2F2" strokeWidth="3" /><path d="M-36 0 Q0 -40 36 0Z" fill="#FFFDF6" /><ellipse cx="0" cy="-2" rx="36" ry="10" fill="#FFF8E5" /><path d={`M${i % 2 ? 44 : -44} -20 L${i % 2 ? 70 : -70} 16`} stroke="#B5754F" strokeWidth="5" strokeLinecap="round" /></g>)}
      </g>
      {[[260, 640], [1300, 640]].map(([cx, cy]) => <g key={cx} transform={`translate(${cx} ${cy})`}><rect x="-60" y="-120" width="120" height="140" rx="24" fill="#E8A77E" /><rect x="-60" y="10" width="120" height="30" rx="12" fill="#D9936A" /><rect x="-50" y="40" width="14" height="110" rx="5" fill="#B5754F" /><rect x="36" y="40" width="14" height="110" rx="5" fill="#B5754F" /><rect x="-44" y="-104" width="88" height="20" rx="10" fill="#fff" opacity=".25" /></g>)}
      <Plant x={1500} y={720} s={0.9} pot="#6FA3D9" />
    </>
  ),
  school: (t) => (
    <>
      <Sky /><Landscape horizon={510} />
      <GrassField y={640} d="M-40 650 Q420 610 820 650 T1640 640 V900 H-40z" />
      <g transform="translate(300 220)" data-depth="mid">
        <ellipse cx="500" cy="482" rx="600" ry="40" fill="url(#contact)" />
        <rect x="0" y="110" width="1000" height="370" rx="10" fill="#FFF1DC" /><rect x="0" y="110" width="1000" height="370" fill="url(#brick)" opacity=".45" />
        <rect x="0" y="290" width="1000" height="18" fill="#F2826B" /><rect x="0" y="440" width="1000" height="40" fill="#E8CFAF" />
        <path d="M-30 120 L60 40 H940 L1030 120Z" fill="url(#tiles)" /><path d="M-30 120 H1030" stroke="#B9483A" strokeWidth="14" strokeLinecap="round" />
        <g transform="translate(400 -60)">
          <rect x="0" y="60" width="200" height="140" fill="#FFF1DC" /><path d="M-24 70 L100 -24 L224 70Z" fill="url(#tiles)" /><path d="M-24 70 L100 -24 L224 70" stroke="#B9483A" strokeWidth="12" fill="none" strokeLinejoin="round" />
          <circle cx="100" cy="110" r="38" fill="#fff" stroke="#8C89AE" strokeWidth="5" /><path d="M100 110 v-24 M100 110 h18" stroke="#2B3A66" strokeWidth="5" strokeLinecap="round" />
        </g>
        <rect x="330" y="140" width="340" height="56" rx="12" fill="#2F6FD6" /><text x="500" y="178" fill="#fff" fontSize="30" fontWeight="800" fontFamily="Nunito, sans-serif" textAnchor="middle">TRƯỜNG TIỂU HỌC</text>
        {[50, 180, 720, 850].map((wx) => <g key={wx}><Win x={wx} y={150} w={100} h={110} frame="#FFFFFF" sill /><Win x={wx} y={330} w={100} h={90} frame="#FFFFFF" sill={false} /></g>)}
        {[330, 510].map((wx) => <Win key={wx} x={wx} y={220} w={160} h={56} frame="#FFFFFF" sill={false} />)}
        <g transform="translate(420 310)"><rect x="-8" y="-8" width="176" height="178" rx="14" fill="#E2C39F" /><rect width="160" height="170" rx="10" fill="#4F8BE8" /><rect x="78" width="4" height="170" fill="#fff" opacity=".6" /><rect x="8" y="10" width="64" height="70" rx="6" fill="#7DAEF5" /><rect x="88" y="10" width="64" height="70" rx="6" fill="#7DAEF5" /></g>
        {[300, 700].map((cx) => <rect key={cx} x={cx} y="290" width="26" height="190" rx="6" fill="#FFF9F0" stroke="#E5CBA9" strokeWidth="3" />)}
      </g>
      <g transform="translate(1390 300)">
        <rect x="-5" y="0" width="10" height="420" rx="4" fill="#A6A9C2" /><circle cx="0" cy="-6" r="10" fill="#FFD35C" />
        <g className="flag"><path d="M5 10 Q60 0 110 14 Q90 44 110 74 Q60 60 5 70Z" fill="#E8443A" /><path d="M54 26 l7 15 h16 l-13 10 5 16 -15 -10 -14 10 5 -16 -13 -10 h16z" fill="#FFD94A" /></g>
        <ellipse cx="0" cy="420" rx="40" ry="8" fill="url(#contact)" />
      </g>
      <rect x="0" y="736" width="1600" height="164" fill="url(#path)" />
      <path d="M0 736 H1600" stroke="#C7A57D" strokeWidth="6" opacity=".6" />
      <g stroke="#fff" strokeWidth="6" opacity=".55" fill="none"><path d="M420 900 L520 760 H1080 L1180 900" /><circle cx="800" cy="826" r="44" /></g>
      <Tree x={150} y={740} s={1.15} /><Tree x={1530} y={760} s={1.0} tone={1} />
      <Bush x={300} y={748} flowers={['#FFC83D', '#FF8FA3']} /><Bush x={1260} y={752} tone={1} />
    </>
  ),
  classroom: () => (
    <>
      <Room wall="#F3F7FF" trim="#D9E7FB" pattern="dots" wainscot="#E6EEFC" floor="planks" />
      <Bunting y={58} from={-20} to={1620} />
      <g transform="translate(400 150)">
        <rect x="8" y="12" width="776" height="356" rx="24" fill="#3E4E66" opacity=".16" />
        <rect width="780" height="350" rx="22" fill="#C88A61" /><rect x="16" y="16" width="748" height="318" rx="12" fill="#2F6B58" />
        <rect x="16" y="16" width="748" height="318" rx="12" fill="url(#dots)" opacity=".08" />
        <path d="M30 40 L360 300" stroke="#fff" strokeOpacity=".05" strokeWidth="80" />
        <text x="60" y="110" fill="#FDFDF5" fontSize="60" fontFamily="Nunito, sans-serif" fontWeight="800" opacity=".93">Xin chào lớp 1A!</text>
        <path d="M66 180 q50 -36 100 0 t100 0 t100 0" stroke="#FFD966" strokeWidth="6" fill="none" strokeLinecap="round" />
        <g stroke="#FFE38C" strokeWidth="5" fill="none" opacity=".85" strokeLinecap="round"><circle cx="610" cy="150" r="36" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M610 96 v-16" transform={`rotate(${i * 45} 610 150)`} />)}<path d="M596 156 q14 12 28 0" /><circle cx="598" cy="142" r="2" fill="#FFE38C" /><circle cx="622" cy="142" r="2" fill="#FFE38C" /></g><g stroke="#fff" strokeWidth="5" fill="none" opacity=".75" strokeLinecap="round" strokeLinejoin="round"><path d="M540 290 V240 L590 205 L640 240 V290Z M576 290 V262 H604 V290" /></g>
        <text x="66" y="280" fill="#BFE6FF" fontSize="40" fontFamily="Nunito, sans-serif" fontWeight="800" opacity=".8">A  B  C  1  2  3</text>
        <rect x="40" y="338" width="700" height="14" rx="5" fill="#B27A54" />
        {[[120, '#fff'], [170, '#FFD966'], [210, '#9FD7FF']].map(([cx, c]) => <rect key={cx} x={cx} y="330" width="26" height="8" rx="3" fill={c} />)}
      </g>
      <RoomWindow x={1260} y={170} w={250} h={290} curtains={null} />
      <Clock x={240} y={210} r={44} />
      {[['A', '#FF8FA3'], ['B', '#FFC83D'], ['C', '#7CCB92'], ['D', '#7FB3FF']].map(([l, c], i) => <g key={l} transform={`translate(${130 + i * 70} 330) rotate(${(i % 2 ? 4 : -4)})`}><rect width="58" height="70" rx="10" fill="#fff" stroke={c} strokeWidth="4" /><text x="29" y="50" textAnchor="middle" fontSize="38" fontWeight="800" fontFamily="Nunito, sans-serif" fill={c}>{l}</text></g>)}
      <g transform="translate(1450 590)"><ellipse cx="0" cy="116" rx="70" ry="12" fill="url(#contact)" /><rect x="-60" y="30" width="120" height="86" rx="10" fill="url(#wood)" /><rect x="-4" y="-40" width="8" height="72" fill="#8C89AE" /><circle cx="0" cy="-70" r="46" fill="#7FB3FF" /><path d="M-30 -96 q20 10 10 30 q-14 6 -6 22 M14 -110 q14 18 2 26 q12 12 26 4" stroke="#5DBB7A" strokeWidth="14" strokeLinecap="round" fill="none" /><circle cx="-14" cy="-86" r="10" fill="#fff" opacity=".4" /></g>
      {[[230, 690, 1], [780, 690, 1.04], [1330, 690, 1]].map(([dx, dy, s]) => (
        <g key={dx} transform={`translate(${dx} ${dy}) scale(${s})`}>
          <ellipse cx="0" cy="168" rx="180" ry="20" fill="url(#contact)" />
          <rect x="-150" y="0" width="300" height="34" rx="12" fill="#EFA982" /><rect x="-150" y="0" width="300" height="10" rx="5" fill="#FFC6A6" />
          <rect x="-128" y="30" width="18" height="140" rx="5" fill="#B9764F" /><rect x="110" y="30" width="18" height="140" rx="5" fill="#B9764F" />
          <rect x="-140" y="30" width="280" height="40" rx="8" fill="#D98C65" opacity=".7" />
          <g transform="translate(-94 -26)"><rect width="76" height="26" rx="5" fill="#5B9BFA" /><rect x="6" y="-4" width="64" height="8" rx="3" fill="#fff" /></g>
          <g transform="translate(16 -20) rotate(-8)"><rect width="66" height="20" rx="4" fill="#FFD966" /><rect x="66" y="6" width="14" height="8" fill="#F3A1A1" /></g>
          <path d="M90 -4 l30 -14" stroke="#F2674E" strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  park: (t) => (
    <>
      <Sky /><Landscape horizon={540} />
      <GrassField y={620} d="M-40 620 Q420 570 820 630 T1640 610 V900 H-40z" />
      <Tree x={200} y={700} s={1.3} /><Tree x={1400} y={690} s={1.1} tone={1} /><Tree x={1060} y={620} s={0.6} tone={2} />
      <path d="M-40 900 Q200 760 520 760 Q700 760 760 900Z" fill="url(#path)" />
      <g transform="translate(870 770)">
        <ellipse cx="0" cy="8" rx="330" ry="76" fill="#4C8F72" opacity=".35" />
        <ellipse cx="0" cy="0" rx="316" ry="66" fill="url(#water)" />
        <ellipse cx="-30" cy="-14" rx="230" ry="30" fill="#fff" opacity=".22" />
        {[[-180, 10], [120, 24], [220, -6]].map(([lx, ly], i) => <g key={i} transform={`translate(${lx} ${ly})`}><ellipse rx="26" ry="9" fill="#5DB574" /><path d="M0 0 L22 -4" stroke="#3E8E5C" strokeWidth="3" />{i === 1 && <Bloom x={-6} y={-6} c="#FFB3C7" r={7} />}</g>)}
        <g className="ripple" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".6"><ellipse cx="-60" cy="10" rx="30" ry="6" /><ellipse cx="80" cy="-4" rx="24" ry="5" /></g>
        {[[-110, -10], [30, 14]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><g className="bob" style={{ animationDelay: `${i * -1.2}s` }}><ellipse cx="0" cy="0" rx="22" ry="13" fill="#fff" /><circle cx="16" cy="-14" r="10" fill="#fff" /><path d="M24 -14 l12 4 -12 4z" fill="#FFB648" /><circle cx="19" cy="-16" r="1.8" fill="#2B3A66" /><path d="M-8 -4 q6 -6 14 0" stroke="#E4EAF4" strokeWidth="3" fill="none" /></g></g>)}
      </g>
      <g transform="translate(400 690)">
        <ellipse cx="110" cy="74" rx="140" ry="14" fill="url(#contact)" />
        <rect x="18" y="20" width="14" height="54" rx="4" fill="#5B5888" /><rect x="188" y="20" width="14" height="54" rx="4" fill="#5B5888" />
        {[-42, -20].map((by) => <rect key={by} x="0" y={by} width="220" height="16" rx="6" fill="url(#wood)" />)}
        <rect x="-6" y="8" width="232" height="18" rx="7" fill="#C58B62" /><rect x="-6" y="8" width="232" height="6" rx="3" fill="#E7B48C" />
      </g>
      <g transform="translate(700 560)"><rect x="-6" y="0" width="12" height="200" rx="4" fill="#4F5B86" /><path d="M-26 -6 h52 l-10 -30 h-32z" fill="#4F5B86" /><circle cx="0" cy="-16" r="13" fill={t === 'day' ? '#FFF7D6' : '#FFE27A'} />{t !== 'day' && <circle cx="0" cy="-16" r="140" fill="url(#lamp)" />}</g>
      <FlowerBed x={1120} y={800} n={9} colors={['#FF8FA3', '#FFFFFF', '#FFC83D']} />
      <Bush x={1240} y={720} flowers={['#FF8FA3', '#FFF']} tone={1} />
      <g transform="translate(1120 260)"><g className="bob"><path d="M0 0 l40 50 l-40 50 l-40 -50z" fill="#FF8FA3" /><path d="M0 0 V100 M-40 50 H40" stroke="#fff" strokeWidth="3" /><path d="M0 100 q-20 40 10 80 q30 40 -10 90" stroke="#8C89AE" strokeWidth="2" fill="none" /></g></g>
    </>
  ),
  road: (t) => (
    <>
      <Sky /><Landscape horizon={540} />
      <GrassField y={600} d="M-40 640 Q420 600 820 640 T1640 630 V900 H-40z" />
      <g data-depth="far" opacity=".85">{[[120, 150, '#C9D7F0'], [260, 210, '#B7C8EA'], [380, 130, '#D2DDF2'], [1180, 190, '#C2D2EE'], [1320, 140, '#D5E0F3'], [1440, 220, '#B9CAEB']].map(([bx, bh, c]) => <g key={bx}><rect x={bx} y={600 - bh} width="100" height={bh} fill={c} />{Array.from({ length: Math.floor(bh / 34) }, (_, i) => <rect key={i} x={bx + 16} y={614 - bh + i * 34} width="68" height="14" rx="3" fill={t === 'day' ? '#EAF2FF' : '#FFE08A'} opacity=".8" />)}</g>)}</g>
      <Tree x={150} y={660} s={0.9} /><Tree x={1470} y={650} s={0.85} tone={1} />
      <rect x="0" y="676" width="1600" height="34" fill="url(#sidewalk)" /><rect x="0" y="706" width="1600" height="12" fill="#C9CCD8" />
      <rect x="0" y="716" width="1600" height="184" fill="url(#road)" />
      <g fill="#fff" opacity=".9">{Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 150 + 20} y="804" width="82" height="10" rx="5" />)}</g>
      <rect x="0" y="716" width="1600" height="10" fill="#000" opacity=".12" />
      <g transform="translate(1250 470)">
        <ellipse cx="60" cy="236" rx="150" ry="14" fill="url(#contact)" />
        <rect x="-40" y="10" width="10" height="220" fill="#7C86A8" /><rect x="150" y="10" width="10" height="220" fill="#7C86A8" />
        <path d="M-70 10 H190 L170 -20 H-50Z" fill="#3B7DEB" /><rect x="-30" y="30" width="180" height="120" rx="6" fill="#DDEBFF" opacity=".55" stroke="#9FB6DC" strokeWidth="3" />
        <rect x="-20" y="170" width="160" height="16" rx="6" fill="url(#wood)" />
        <g transform="translate(200 -40)"><rect x="-4" y="0" width="8" height="270" fill="#7C86A8" /><rect x="-34" y="-20" width="68" height="60" rx="14" fill="#2F6FD6" /><text x="0" y="20" fill="#fff" fontSize="26" fontFamily="Nunito, sans-serif" fontWeight="900" textAnchor="middle">BUS</text></g>
      </g>
      <g transform="translate(470 470)"><g className="idle-bus">
        <ellipse cx="300" cy="262" rx="330" ry="18" fill="url(#contact)" />
        <rect x="0" y="0" width="600" height="236" rx="46" fill="#FFC83D" />
        <rect x="0" y="0" width="600" height="60" rx="30" fill="#FFD966" />
        <rect x="0" y="150" width="600" height="24" fill="#F5AE13" /><rect x="0" y="196" width="600" height="40" rx="20" fill="#E99C10" />
        {[34, 150, 266, 382].map((wx) => <g key={wx}><rect x={wx} y="40" width="100" height="84" rx="14" fill="url(#glass)" /><path d={`M${wx + 10} ${118} L${wx + 60} ${44} H${wx + 80} L${wx + 22} ${124}Z`} fill="#fff" opacity=".3" /></g>)}
        <rect x="500" y="40" width="74" height="170" rx="14" fill="url(#glass)" /><path d="M537 40 V210" stroke="#E99C10" strokeWidth="4" />
        <rect x="590" y="160" width="18" height="16" rx="5" fill={t === 'day' ? '#FFF7D6' : '#FFF3A0'} />{t !== 'day' && <path d="M608 168 L760 130 V210Z" fill="#FFF3A0" opacity=".35" />}
        <rect x="-10" y="174" width="20" height="14" rx="4" fill="#F2674E" />
        <text x="250" y="190" fill="#fff" fontSize="22" fontWeight="900" fontFamily="Nunito, sans-serif" textAnchor="middle" opacity=".9">XE BUÝT TRƯỜNG</text>
        {[130, 470].map((cx) => <g key={cx} className="wheel" style={{ transformOrigin: `${cx}px 240px` }}><circle cx={cx} cy="240" r="46" fill="#2B2F4A" /><circle cx={cx} cy="240" r="22" fill="#D8DCEA" /><path d={`M${cx - 14} 240 H${cx + 14} M${cx} 226 V254`} stroke="#9AA3BE" strokeWidth="4" /></g>)}
      </g></g>
      {[300, 1100].map((lx) => <g key={lx} transform={`translate(${lx} 470)`}><rect x="-5" y="0" width="10" height="230" fill="#4F5B86" /><path d="M0 0 q0 -30 40 -30 h20" stroke="#4F5B86" strokeWidth="8" fill="none" /><ellipse cx="66" cy="-26" rx="18" ry="8" fill={t === 'day' ? '#F2F4FA' : '#FFE27A'} />{t !== 'day' && <circle cx="66" cy="-10" r="120" fill="url(#lamp)" />}</g>)}
    </>
  ),
  garden: () => (
    <>
      <Sky /><Landscape horizon={530} />
      <GrassField y={600} d="M-40 620 Q420 560 820 620 T1640 600 V900 H-40z" />
      <Fence x={40} y={700} n={11} gap={62} />
      <g transform="translate(800 470)">
        <path d="M-130 260 V40 Q-130 -100 0 -100 Q130 -100 130 40 V260" stroke="#FFFDF7" strokeWidth="22" fill="none" />
        <path d="M-130 260 V40 Q-130 -100 0 -100 Q130 -100 130 40 V260" stroke="#D9C9B0" strokeWidth="22" fill="none" opacity=".35" strokeDasharray="4 14" />
        {Array.from({ length: 16 }, (_, i) => { const a = Math.PI * (i / 15); const x = -130 * Math.cos(a), y = -100 * Math.sin(a) + 40; return <g key={i}><circle cx={x} cy={y} r="22" fill={i % 2 ? '#5DB574' : '#3F8E62'} /><Bloom x={x + 4} y={y - 6} c={['#FF8FA3', '#F2674E', '#FFB3C7'][i % 3]} r={8} /></g>; })}
      </g>
      {[[220, 760, ['#FF8FA3', '#F2674E']], [480, 780, ['#FFC83D', '#FF9F6B']], [1120, 770, ['#B19CFF', '#FF8FA3']], [1400, 780, ['#FFC83D', '#fff']]].map(([bx, by, fl], i) => <Bush key={bx} x={bx} y={by} s={1.15} flowers={fl} tone={i % 2} />)}
      {[[1260, 560], [1300, 600], [1340, 570]].map(([sx, sy], i) => <g key={i} transform={`translate(${sx} ${sy})`}><path d="M0 0 V170" stroke="#4E8F4A" strokeWidth="7" /><path d="M0 90 q-30 -6 -40 -26 q26 -2 40 26Z M0 120 q30 -8 40 -28 q-26 0 -40 28Z" fill="#5DB574" />{Array.from({ length: 14 }, (_, k) => <ellipse key={k} cx="0" cy="-22" rx="8" ry="24" fill="#FFC83D" transform={`rotate(${k * 25.7})`} />)}<circle r="17" fill="#8A5A2E" /><circle r="9" fill="#6E4422" /></g>)}
      <g transform="translate(600 820)"><ellipse cx="0" cy="22" rx="60" ry="10" fill="url(#contact)" /><path d="M-36 -30 H26 L20 20 H-30Z" fill="#5B9BFA" /><path d="M26 -20 L70 -50" stroke="#5B9BFA" strokeWidth="10" strokeLinecap="round" /><path d="M-36 -20 q-30 -10 -24 20" stroke="#4A82D8" strokeWidth="8" fill="none" /><ellipse cx="-5" cy="-30" rx="31" ry="6" fill="#7FB3FF" /></g>
      <FlowerBed x={680} y={806} n={10} />
      {[[400, 380, '#FFC83D'], [980, 330, '#FF8FA3'], [1180, 430, '#B19CFF']].map(([bx, by, c], i) => <g key={i} transform={`translate(${bx} ${by})`}><g className="flutter" style={{ animationDelay: `${i * -1.3}s` }}><path d="M0 0 q-22 -26 -30 -4 q6 18 30 4 q22 -26 30 -4 q-6 18 -30 4Z" fill={c} /><path d="M0 0 q-16 18 -20 8 M0 0 q16 18 20 8" stroke={c} strokeWidth="5" fill="none" /><path d="M0 -8 V8" stroke="#2B3A66" strokeWidth="3" strokeLinecap="round" /></g></g>)}
    </>
  ),
  street: (t) => (
    <>
      <Sky /><Landscape horizon={560} hills={false} />
      {[[30, '#FFE4DE', '#F2674E', 420], [400, '#DDEBFF', '#3B7DEB', 470], [770, '#FFF3C9', '#F5AE13', 440], [1140, '#DDF7EA', '#2FB67A', 480]].map(([bx, wall, aw, bh], i) => (
        <g key={bx} transform={`translate(${bx} ${706 - bh})`}>
          <rect x="8" y="10" width="360" height={bh} fill="#2C3E5C" opacity=".12" />
          <rect width="352" height={bh} rx="6" fill={wall} /><rect width="352" height={bh} fill="url(#brick)" opacity=".25" />
          <rect x="-10" y="-14" width="372" height="24" rx="6" fill={shade(wall, -0.18)} />
          <Win x={40} y={40} w={110} h={100} box={['#FF8FA3', '#FFC83D']} curtain={i % 2 ? '#FFFFFF' : null} />
          <Win x={200} y={40} w={110} h={100} box={['#7CCB92', '#FF8FA3']} />
          <g transform={`translate(0 ${bh - 250})`}>
            <rect x="20" y="0" width="312" height="14" rx="5" fill="#8C6A54" />{Array.from({ length: 13 }, (_, k) => <rect key={k} x={26 + k * 24} y="-44" width="5" height="44" fill="#8C6A54" />)}<rect x="20" y="-48" width="312" height="8" rx="4" fill="#A67E62" />
            <path d="M0 40 h352 v48 q-22 24 -44 0 q-22 24 -44 0 q-22 24 -44 0 q-22 24 -44 0 q-22 24 -44 0 q-22 24 -44 0 q-22 24 -44 0 q-22 24 -44 0z" fill={aw} /><path d="M0 40 h352 v48 H0z" fill="url(#stripes)" />
            <rect x="34" y="120" width="140" height="130" rx="10" fill={t === 'day' ? 'url(#glass)' : '#FFD98A'} /><rect x="198" y="110" width="118" height="140" rx="10" fill="#9C6B4E" /><rect x="208" y="122" width="98" height="56" rx="6" fill="url(#glass)" /><circle cx="300" cy="196" r="5" fill="#FFC83D" />
            <rect x="120" y="-6" width="110" height="34" rx="8" fill="#fff" /><rect x="126" y="0" width="98" height="22" rx="5" fill={aw} opacity=".2" />
          </g>
          {i === 1 && <Plant x={30} y={bh} s={0.55} pot="#6FA3D9" />}{i === 2 && <Plant x={330} y={bh} s={0.55} />}
        </g>
      ))}
      <rect x="0" y="706" width="1600" height="194" fill="url(#sidewalk)" />
      <rect x="0" y="700" width="1600" height="10" fill="#C9B89F" />
      <g transform="translate(1530 380)"><rect x="-7" y="0" width="14" height="330" rx="5" fill="#4F5B86" /><circle cx="0" cy="-12" r="28" fill={t === 'day' ? '#F7F8FC' : '#FFE27A'} stroke="#4F5B86" strokeWidth="7" />{t !== 'day' && <circle cx="0" cy="-12" r="170" fill="url(#lamp)" />}</g>
      <Tree x={1520} y={720} s={0.7} tone={1} />
      <g transform="translate(360 760)"><ellipse cx="60" cy="56" rx="90" ry="10" fill="url(#contact)" /><circle cx="0" cy="40" r="20" fill="#2B2F4A" /><circle cx="120" cy="40" r="20" fill="#2B2F4A" /><path d="M0 40 Q20 -6 70 0 H110 L124 40Z" fill="#7FB3FF" /><path d="M64 0 V-26 L84 -34" stroke="#4F5B86" strokeWidth="6" strokeLinecap="round" fill="none" /><rect x="10" y="14" width="56" height="12" rx="6" fill="#4A82D8" /></g>
    </>
  ),
  bedroom: (t) => (
    <>
      <Room wall="#EEF0FF" trim="#DAD3FF" pattern="dots" wainscot="#E4E1FB" floorTint="#B7A4E8" />
      <RoomWindow x={180} y={140} w={340} h={280} curtains="#B9A6F2" />
      {[[640, 130], [700, 200], [1520, 110], [1440, 190], [620, 300]].map(([sx, sy], i) => <path key={i} className="twinkle" style={{ animationDelay: `${-i * 0.7}s` }} d={`M${sx} ${sy - 12} l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z`} fill="#FFE38C" opacity=".9" />)}
      <g transform="translate(700 190)">
        <rect x="0" y="0" width="290" height="22" rx="8" fill="url(#wood)" />
        {[[20, 40, 70, '#5B9BFA'], [64, 34, 60, '#F2674E'], [102, 30, 76, '#FFC83D']].map(([bx, bw, bh, c]) => <rect key={bx} x={bx} y={-bh} width={bw} height={bh} rx="6" fill={c} />)}
        <g transform="translate(200 -40)"><circle cx="0" cy="0" r="34" fill="#C9A27F" /><circle cx="-24" cy="-26" r="13" fill="#C9A27F" /><circle cx="24" cy="-26" r="13" fill="#C9A27F" /><circle cx="-10" cy="-4" r="4" fill="#2B3A66" /><circle cx="10" cy="-4" r="4" fill="#2B3A66" /><ellipse cx="0" cy="10" rx="10" ry="7" fill="#EAD3BE" /></g>
      </g>
      <Rug x={600} y={812} rx={320} ry={62} c1="#FFE4EC" c2="#F7C6D6" />
      <g transform="translate(980 410)">
        <ellipse cx="290" cy="300" rx="330" ry="30" fill="url(#contact)" />
        <rect x="0" y="0" width="70" height="300" rx="30" fill="#8C77DC" /><rect x="8" y="10" width="20" height="260" rx="10" fill="#fff" opacity=".2" />
        <rect x="40" y="150" width="540" height="130" rx="30" fill="#A893F0" />
        <rect x="60" y="96" width="170" height="80" rx="34" fill="#FFFFFF" /><rect x="72" y="104" width="146" height="20" rx="10" fill="#EEF0FF" />
        <path d="M200 120 h390 v120 h-390 q-36 -60 0 -120z" fill="#FFD966" /><path d="M200 120 h390 v120 h-390 q-36 -60 0 -120z" fill="url(#dots)" opacity=".9" />
        <path d="M230 236 Q400 210 590 236" stroke="#F5AE13" strokeWidth="6" fill="none" opacity=".5" />
        <rect x="560" y="140" width="40" height="160" rx="18" fill="#8C77DC" />
      </g>
      <g transform="translate(860 560)">
        <ellipse cx="50" cy="150" rx="80" ry="12" fill="url(#contact)" /><rect x="0" y="40" width="100" height="110" rx="10" fill="url(#wood)" /><rect x="10" y="60" width="80" height="34" rx="6" fill="#C7966F" /><circle cx="50" cy="77" r="5" fill="#F3D9A0" />
        <g transform="translate(50 40)">{t !== 'day' && <circle cy="-40" r="150" fill="url(#lamp)" />}<rect x="-4" y="-40" width="8" height="40" fill="#8C89AE" /><path d="M-34 -36 L-22 -86 H22 L34 -36Z" fill="#FFB3C7" stroke="#E68AA8" strokeWidth="2" /></g>
      </g>
    </>
  ),
  market: (t) => (
    <>
      <Sky /><Landscape horizon={560} hills={false} />
      <g data-depth="far">{[[0, 260, '#F7D9C4'], [220, 300, '#D9E6F7'], [480, 240, '#F4E7C4'], [1040, 280, '#DDEFE0'], [1300, 250, '#F3D8DF']].map(([bx, bh, c]) => <g key={bx}><rect x={bx} y={640 - bh} width="240" height={bh} fill={c} />{Array.from({ length: 3 }, (_, i) => <rect key={i} x={bx + 24 + i * 72} y={660 - bh} width="44" height="54" rx="6" fill={t === 'day' ? '#EAF2FF' : '#FFE08A'} opacity=".85" />)}<rect x={bx - 6} y={630 - bh} width="252" height="16" rx="5" fill={shade(c, -0.15)} /></g>)}</g>
      <rect x="0" y="660" width="1600" height="240" fill="url(#path)" />
      <rect x="0" y="660" width="1600" height="240" fill="url(#sidewalk)" opacity=".45" />
      {[[90, '#F2674E', ['#FF8A3D', '#FFC83D', '#F2674E']], [600, '#2FB67A', ['#5ED1A0', '#B9E6A8', '#7CCB92']], [1110, '#7C67E3', ['#FFC83D', '#FF8FA3', '#B19CFF']]].map(([x, aw, fruits], si) => (
        <g key={x} transform={`translate(${x} 360)`}>
          <ellipse cx="200" cy="350" rx="230" ry="20" fill="url(#contact)" />
          <rect x="24" y="40" width="16" height="310" fill="#9C6C4E" /><rect x="360" y="40" width="16" height="310" fill="#9C6C4E" />
          <path d="M-14 36 h428 v58 q-35 34 -71 0 q-36 34 -72 0 q-35 34 -71 0 q-36 34 -71 0 q-36 34 -72 0 q-35 34 -71 0z" fill={aw} />
          <path d="M-14 36 h428 v58 H-14z" fill="url(#stripes)" />
          <path d="M-24 0 h448 l-10 40 h-428z" fill={shade(aw, -0.15)} /><rect x="120" y="-34" width="160" height="40" rx="10" fill="#FFFDF7" /><text x="200" y="-6" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily="Nunito, sans-serif" fill={aw}>{['TRÁI CÂY', 'RAU XANH', 'HOA QUẢ'][si]}</text>
          <rect x="6" y="220" width="388" height="130" rx="14" fill="url(#wood)" />
          {Array.from({ length: 5 }, (_, k) => <path key={k} d={`M${16 + k * 78} 236 V340`} stroke="#B5845E" strokeWidth="3" />)}
          {[0, 1, 2].map((b) => <g key={b} transform={`translate(${30 + b * 120} 150)`}><path d="M0 40 h100 l-10 60 h-80z" fill="#C88F5A" /><path d="M0 40 h100" stroke="#A86F42" strokeWidth="6" />{Array.from({ length: 6 }, (_, f) => <g key={f}><circle cx={18 + (f % 3) * 32} cy={f < 3 ? 34 : 14} r="19" fill={fruits[(f + b) % 3]} /><circle cx={12 + (f % 3) * 32} cy={(f < 3 ? 34 : 14) - 7} r="5" fill="#fff" opacity=".45" /></g>)}</g>)}
          <g transform="translate(330 100)"><path d="M0 0 V30" stroke="#8C89AE" strokeWidth="3" /><path d="M-24 30 h48 q-4 20 -24 20 q-20 0 -24 -20z" fill="#D9DDE8" /></g>
        </g>
      ))}
      {[[60, 830], [1540, 840]].map(([bx, by]) => <g key={bx} transform={`translate(${bx} ${by})`}><ellipse cx="0" cy="26" rx="70" ry="10" fill="url(#contact)" /><path d="M-56 -30 h112 l-14 56 h-84z" fill="#C88F5A" /><path d="M-56 -30 q56 -40 112 0" stroke="#A86F42" strokeWidth="6" fill="none" />{[-30, 0, 30].map((fx) => <circle key={fx} cx={fx} cy="-34" r="16" fill="#7CCB92" />)}</g>)}
    </>
  ),
  party: (t) => (
    <>
      <Room wall="#FFF4F7" trim="#FFDCE7" pattern="dots" wainscot="#FFE7EF" />
      <Bunting y={40} from={-20} to={1620} />
      <g stroke="#8C89AE" strokeWidth="2" fill="none" opacity=".7"><path d="M-20 140 Q400 230 820 150 T1620 160" /></g>
      {Array.from({ length: 14 }, (_, i) => { const x = -20 + i * 118, y = 150 + Math.sin(i * 0.9) * 30 + 30; return <g key={i}><circle cx={x} cy={y} r="9" fill={['#FFE38C', '#FFB3C7', '#9FD7FF'][i % 3]} className="twinkle" style={{ animationDelay: `${-i * 0.4}s` }} /><circle cx={x} cy={y} r="22" fill={['#FFE38C', '#FFB3C7', '#9FD7FF'][i % 3]} opacity=".25" /></g>; })}
      <RoomWindow x={1180} y={240} w={280} h={230} curtains="#FFB3C7" />
      {[[190, 300, '#FF8FA3'], [290, 250, '#5B9BFA'], [385, 320, '#FFC83D'], [1010, 270, '#5ED1A0'], [1080, 330, '#B19CFF']].map(([x, y, c]) => (
        <g key={x} className="bob" style={{ animationDelay: `${(x % 7) / 3}s` }}>
          <path d={`M${x} ${y + 62} q-14 60 8 120 q20 50 -4 110`} stroke="#8C89AE" strokeWidth="2" fill="none" />
          <path d={`M${x} ${y - 60} C${x + 52} ${y - 60} ${x + 52} ${y + 30} ${x} ${y + 58} C${x - 52} ${y + 30} ${x - 52} ${y - 60} ${x} ${y - 60}Z`} fill={c} />
          <path d={`M${x - 6} ${y + 58} l6 10 6 -10z`} fill={shade(c, -0.15)} />
          <ellipse cx={x - 16} cy={y - 24} rx="9" ry="16" fill="#fff" opacity=".45" transform={`rotate(-20 ${x - 16} ${y - 24})`} />
        </g>
      ))}
      <g transform="translate(520 560)">
        <ellipse cx="280" cy="236" rx="330" ry="26" fill="url(#contact)" />
        <rect x="0" y="0" width="560" height="40" rx="18" fill="#FFFFFF" />
        <path d="M0 20 H560 V200 Q520 222 480 200 Q440 222 400 200 Q360 222 320 200 Q280 222 240 200 Q200 222 160 200 Q120 222 80 200 Q40 222 0 200Z" fill="#FFD3DE" /><path d="M0 20 H560 V60 H0z" fill="#FFB3C7" opacity=".6" />
        <g transform="translate(280 -10)">
          <ellipse cx="0" cy="0" rx="130" ry="16" fill="#E9EDF7" />
          <rect x="-104" y="-90" width="208" height="90" rx="18" fill="#FFF1D8" /><path d="M-104 -66 q26 20 52 0 q26 20 52 0 q26 20 52 0 q26 20 52 0 V-90 H-104z" fill="#FF8FA3" />
          <rect x="-70" y="-156" width="140" height="70" rx="16" fill="#FFFFFF" /><path d="M-70 -136 q17 14 35 0 q17 14 35 0 q17 14 35 0 q17 14 35 0 V-156 H-70z" fill="#FFB3C7" />
          {[-46, -16, 14, 44].map((cx, i) => <g key={cx}><rect x={cx - 4} y="-196" width="8" height="40" rx="3" fill={['#5B9BFA', '#FFC83D', '#7CCB92', '#B19CFF'][i]} /><path className="flame" d={`M${cx} -218 q-8 10 0 18 q8 -8 0 -18z`} fill="#FFB648" style={{ animationDelay: `${i * -0.3}s` }} />{t !== 'day' && <circle cx={cx} cy="-206" r="26" fill="url(#lamp)" />}</g>)}
          {[[-60, -50, '#FF4F6D'], [-20, -50, '#FF4F6D'], [20, -50, '#FF4F6D'], [60, -50, '#FF4F6D']].map(([cx, cy, c]) => <circle key={cx} cx={cx} cy={cy} r="7" fill={c} />)}
        </g>
        {[[70, '#7FB3FF', '#FFC83D'], [470, '#B19CFF', '#FF8FA3']].map(([gx, box, rib]) => <g key={gx} transform={`translate(${gx} -64)`}><rect x="-36" y="0" width="72" height="64" rx="8" fill={box} /><rect x="-40" y="-6" width="80" height="18" rx="5" fill={shade(box, 0.2)} /><rect x="-6" y="-6" width="12" height="70" fill={rib} /><path d="M0 -6 q-28 -26 -30 -4 q10 8 30 4 q28 -26 30 -4 q-10 8 -30 4Z" fill={rib} /></g>)}
      </g>
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={rnd(i, 31) * 1600} y={720 + rnd(i, 32) * 170} width="10" height="5" rx="2" fill={['#FF8FA3', '#FFC83D', '#5B9BFA', '#7CCB92', '#B19CFF'][i % 5]} transform={`rotate(${rnd(i, 33) * 180} ${rnd(i, 31) * 1600} ${720 + rnd(i, 32) * 170})`} />)}
    </>
  ),
  library: (t) => (
    <>
      <Room wall="#F5F1E8" trim="#E4D9C6" pattern="stripes" wainscot="#EADFCB" floorTint="#C9A27A" />
      {[40, 1090].map((x) => (
        <g key={x} transform={`translate(${x} 80)`}>
          <rect x="10" y="12" width="470" height="620" rx="16" fill="#5A4033" opacity=".18" />
          <rect width="470" height="620" rx="14" fill="url(#woodDark)" /><rect x="-10" y="-12" width="490" height="24" rx="8" fill="#B07A57" />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <rect x="18" y={24 + r * 148} width="434" height="128" rx="6" fill="#5E3E2D" />
              {Array.from({ length: 12 }, (_, i) => { const hgt = 100 - ((i * 13 + r * 7) % 26), w = 26 + ((i + r) % 3) * 4, tilt = (i + r) % 7 === 3; return <g key={i} transform={tilt ? `rotate(-12 ${28 + i * 35} ${150 + r * 148})` : undefined}><rect x={26 + i * 35} y={150 + r * 148 - hgt} width={w} height={hgt} rx="3" fill={['#5B9BFA', '#F2674E', '#FFC83D', '#2FB67A', '#B19CFF', '#E8A7AA'][(i + r) % 6]} /><rect x={29 + i * 35} y={160 + r * 148 - hgt} width={w - 6} height="5" rx="2" fill="#fff" opacity=".55" /><rect x={29 + i * 35} y={130 + r * 148} width={w - 6} height="4" rx="2" fill="#000" opacity=".15" /></g>; })}
              <rect x="10" y={150 + r * 148} width="450" height="12" rx="4" fill="#B07A57" />
            </g>
          ))}
        </g>
      ))}
      <g transform="translate(470 120)"><path d="M0 0 L-60 600 M60 0 L0 600" stroke="#C28E66" strokeWidth="12" strokeLinecap="round" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-6 * i - 4} ${20 + i * 64} h62`} stroke="#C28E66" strokeWidth="9" strokeLinecap="round" />)}</g>
      <RoomWindow x={640} y={120} w={320} h={300} curtains={null} />
      <Rug x={800} y={820} rx={360} ry={58} c1="#E7D3EF" c2="#CBB3DA" />
      <g transform="translate(560 600)">
        <ellipse cx="240" cy="170" rx="290" ry="22" fill="url(#contact)" />
        <rect x="0" y="0" width="480" height="32" rx="14" fill="url(#wood)" /><rect x="30" y="28" width="20" height="150" rx="5" fill="#9C6C4E" /><rect x="430" y="28" width="20" height="150" rx="5" fill="#9C6C4E" />
        <g transform="translate(160 -6)"><path d="M0 0 L70 -22 L140 0 L70 8Z" fill="#FFFDF6" stroke="#D8CDBA" strokeWidth="2" /><path d="M70 -22 V8" stroke="#D8CDBA" strokeWidth="2" /><path d="M14 -4 H58 M82 -4 H126 M14 -10 L58 -18 M82 -18 L126 -10" stroke="#B9C3D6" strokeWidth="2" /></g>
        <g transform="translate(400 -40)">{t !== 'day' && <circle cy="-20" r="160" fill="url(#lamp)" />}<rect x="-4" y="-10" width="8" height="50" fill="#8C89AE" /><ellipse cx="0" cy="40" rx="26" ry="6" fill="#8C89AE" /><path d="M-34 -6 h68 l-16 -40 h-36z" fill="#5ED1A0" stroke="#3FAF80" strokeWidth="2" /></g>
        <g transform="translate(60 -40)"><rect x="0" y="0" width="70" height="16" rx="3" fill="#F2674E" /><rect x="6" y="-14" width="62" height="14" rx="3" fill="#5B9BFA" /><rect x="2" y="-26" width="58" height="12" rx="3" fill="#FFC83D" /></g>
      </g>
      <Plant x={1010} y={712} s={0.8} />
    </>
  ),
  festival: (t) => (
    <>
      <Sky /><Landscape horizon={540} />
      <GrassField y={640} d="M-40 650 Q420 610 820 650 T1640 640 V900 H-40z" />
      <rect x="0" y="690" width="1600" height="210" fill="url(#path)" />
      <rect x="0" y="690" width="1600" height="210" fill="url(#sidewalk)" opacity=".35" />
      <Bunting y={40} from={-20} to={820} /><Bunting y={56} from={780} to={1620} />
      {[[10, '#F2674E'], [430, '#3B7DEB'], [1200, '#2FB67A']].map(([x, c], i) => (
        <g key={x} transform={`translate(${x} 370)`}>
          <ellipse cx="190" cy="324" rx="230" ry="18" fill="url(#contact)" />
          <rect x="6" y="84" width="16" height="240" fill="#9C6C4E" /><rect x="358" y="84" width="16" height="240" fill="#9C6C4E" />
          <path d="M-24 66 L190 -36 L404 66z" fill={c} /><path d="M-24 66 L190 -36 L404 66z" fill="url(#stripes)" /><path d="M190 -36 V-70" stroke="#8C89AE" strokeWidth="4" /><path className="flag" d="M190 -70 l34 10 -34 10z" fill="#FFD94A" />
          <path d="M-24 66 h428 v28 h-428z" fill="#fff" opacity=".92" />
          {[0, 1, 2, 3, 4].map((s) => <path key={s} d={`M${-20 + s * 85} 94 h80 v20 q-40 24 -80 0z`} fill={c} opacity=".85" />)}
          <rect x="14" y="220" width="352" height="104" rx="12" fill="#FFF3C9" /><rect x="14" y="220" width="352" height="22" rx="10" fill={shade(c, 0.5)} />
          <rect x="110" y="140" width="160" height="48" rx="10" fill="#fff" /><text x="190" y="173" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily="Nunito, sans-serif" fill={c}>{['BÁNH DÂN GIAN', 'GÓC ĐỌC', 'TRÒ CHƠI'][i]}</text>
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={60 + k * 85} cy="210" r="16" fill={['#FF8FA3', '#FFC83D', '#7CCB92', '#7FB3FF'][(k + i) % 4]} />)}
        </g>
      ))}
      <g transform="translate(880 400)">
        <ellipse cx="130" cy="290" rx="190" ry="16" fill="url(#contact)" />
        <rect x="-30" y="170" width="320" height="110" rx="12" fill="#9C8AF2" /><rect x="-30" y="170" width="320" height="20" rx="10" fill="#B9ABF8" />
        <path d="M-50 -20 h360 v54 h-360z" fill="#7C67E3" /><path d="M-50 34 h360 v20 q-30 20 -60 0 q-30 20 -60 0 q-30 20 -60 0 q-30 20 -60 0 q-30 20 -60 0 q-30 20 -60 0z" fill="#9C8AF2" />
        <rect x="-36" y="54" width="14" height="120" fill="#9C8AF2" /><rect x="282" y="54" width="14" height="120" fill="#9C8AF2" />
        <path d="M-22 54 Q40 140 -22 170 Z M282 54 Q220 140 282 170Z" fill="#F2674E" opacity=".85" />
        <text x="130" y="16" textAnchor="middle" fontSize="26" fontWeight="900" fontFamily="Nunito, sans-serif" fill="#fff">SÂN KHẤU NHỎ</text>
      </g>
      {[[300, 300], [700, 270], [1000, 260], [1400, 300], [180, 250], [1220, 240]].map(([x, y]) => (
        <g key={x} className="bob" style={{ animationDelay: `${(x % 5) / 2}s` }}>
          <line x1={x} y1={y - 70} x2={x} y2={y - 30} stroke="#8C89AE" strokeWidth="2" />
          {t !== 'day' && <circle cx={x} cy={y} r="70" fill="url(#lamp)" />}
          <ellipse cx={x} cy={y} rx="28" ry="34" fill="#F2674E" /><path d={`M${x} ${y - 34} V${y + 34} M${x - 16} ${y - 30} Q${x - 26} ${y} ${x - 16} ${y + 30} M${x + 16} ${y - 30} Q${x + 26} ${y} ${x + 16} ${y + 30}`} stroke="#D9473A" strokeWidth="2.5" fill="none" />
          <rect x={x - 15} y={y - 40} width="30" height="9" rx="3" fill="#F5AE13" /><rect x={x - 15} y={y + 31} width="30" height="9" rx="3" fill="#F5AE13" />
          <path d={`M${x - 4} ${y + 40} v18 M${x + 4} ${y + 40} v14`} stroke="#F5AE13" strokeWidth="3" />
        </g>
      ))}
      <Tree x={1640} y={740} s={0.8} tone={1} /><Tree x={-50} y={740} s={0.75} />
    </>
  ),
};

function Bunting({ y = 120, from = 0, to = 1600, colors = ['#FF8FA3', '#FFC83D', '#5B9BFA', '#5ED1A0', '#B19CFF'] }) {
  const n = Math.floor((to - from) / 72);
  return (
    <g>
      <path d={`M${from} ${y} Q${(from + to) / 2} ${y + 60} ${to} ${y}`} stroke="#8C89AE" strokeWidth="3" fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const tt = (i + 0.5) / n, x = from + (to - from) * tt, yy = y + 120 * tt * (1 - tt);
        return <g key={i} className="flutter-soft" style={{ animationDelay: `${-i * 0.3}s` }}><path d={`M${x - 24} ${yy} L${x + 24} ${yy} L${x} ${yy + 46}z`} fill={colors[i % colors.length]} /><path d={`M${x - 24} ${yy} L${x} ${yy + 46} L${x - 8} ${yy}z`} fill="#000" opacity=".08" /></g>;
      })}
    </g>
  );
}

/* ---------------------------------------------------------------- khí quyển & khung */
const OUTDOOR = ['home-out', 'school', 'park', 'garden', 'road', 'street', 'festival', 'market'];
const LEAFY = ['home-out', 'school', 'park', 'garden', 'road'];

/** Lớp khí quyển: tia nắng, hạt nắng/đom đóm, lá rơi. Chỉ dùng CSS animation – nhẹ và tự tắt khi giảm chuyển động. */
function Atmosphere({ name, time }) {
  const outdoor = OUTDOOR.includes(name);
  const night = time === 'night';
  const sun = outdoor ? [1310, 178] : [330, 120];
  const motes = Array.from({ length: night ? 16 : 22 }, (_, i) => ({ x: rnd(i, 1) * 1600, y: 160 + rnd(i, 2) * 620, r: night ? 3 + rnd(i, 3) * 2.5 : 1.6 + rnd(i, 3) * 2.8, d: 7 + rnd(i, 4) * 9, delay: -rnd(i, 5) * 12 }));
  return (
    <g pointerEvents="none">
      {!night && (
        <g className="rays" style={{ mixBlendMode: 'screen' }}>
          {[-18, -6, 7, 19].map((a, i) => (
            <path key={a} d={`M${sun[0]} ${sun[1]} L${sun[0] - 1500} ${sun[1] + 560 + a * 26} L${sun[0] - 1500} ${sun[1] + 610 + a * 26} Z`}
              transform={`rotate(${a * (outdoor ? 0.5 : -0.4)} ${sun[0]} ${sun[1]})`} fill={time === 'evening' ? '#FFC58A' : '#FFF6C7'}
              className="ray" style={{ animationDelay: `${i * -2.3}s` }} />
          ))}
        </g>
      )}
      {motes.map((m, i) => (
        <circle key={i} cx={m.x} cy={m.y} r={m.r} className={night ? 'firefly' : 'mote'}
          fill={night ? '#E6FF8A' : time === 'evening' ? '#FFE0B0' : '#FFFBE6'} style={{ animationDuration: `${m.d}s`, animationDelay: `${m.delay}s` }} />
      ))}
      {LEAFY.includes(name) && !night && Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`translate(${120 + rnd(i, 6) * 1300} -40)`}>
          <path className="leaf-fall" style={{ animationDuration: `${11 + rnd(i, 7) * 8}s`, animationDelay: `${-rnd(i, 8) * 18}s` }} d="M0 0 Q9 -10 19 -2 Q10 10 0 0Z" fill={['#7CCB92', '#F5B94F', '#5DBB7A', '#E98D5A'][i % 4]} opacity=".85" />
        </g>
      ))}
    </g>
  );
}

/** Tiền cảnh mờ hai góc tạo chiều sâu (như máy quay nhìn qua tán lá). */
function Foreground({ outdoor, night }) {
  const c1 = night ? '#1F3A40' : '#2F6E5C', c2 = night ? '#284A4C' : '#3E8A6E';
  return outdoor ? (
    <g data-depth="near" pointerEvents="none" opacity=".95">
      <g transform="translate(-30 900)">{[[-10, -40, 70, -40], [40, -10, 60, -70], [90, -20, 50, -20]].map(([x, y, r, a], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.5} fill={i % 2 ? c2 : c1} transform={`rotate(${a} ${x} ${y})`} />)}<path d="M0 -10 Q60 -160 150 -190 Q110 -100 60 0Z" fill={c1} /><path d="M20 -10 Q70 -120 140 -170" stroke="#8FD29E" strokeWidth="3" opacity=".35" fill="none" /></g>
      <g transform="translate(1630 900) scale(-1 1)">{[[-10, -40, 80, -40], [50, -10, 60, -70]].map(([x, y, r, a], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.5} fill={i % 2 ? c2 : c1} transform={`rotate(${a} ${x} ${y})`} />)}<path d="M0 -10 Q50 -190 170 -230 Q120 -110 70 0Z" fill={c2} /><path d="M20 -10 Q70 -140 160 -210" stroke="#8FD29E" strokeWidth="3" opacity=".35" fill="none" /></g>
    </g>
  ) : (
    <g data-depth="near" pointerEvents="none" opacity=".9">
      <path d="M12 900 Q12 797 -20 730 Q44 765 50 900 M37 900 Q48 767 111 729 Q95 824 71 900 M19 900 Q6 818 -41 799" fill="#498F7F" />
      <path d="M1516 900 Q1522 802 1570 758 Q1567 837 1550 900 M1551 900 Q1580 780 1630 740 Q1611 837 1582 900" fill="#57A28D" />
    </g>
  );
}

function SceneSvg({ name = 'home-out', time = 'day', className = '', interactive = false }) {
  const k = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const t = PAL[time] ? time : 'day';
  const render = SETS[name] ?? SETS['home-out'];
  const outdoor = OUTDOOR.includes(name);
  const ctx = { k, t, P: PAL[t] };
  return (
    <svg ref={ref} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className={`${className} ${interactive && !reduced ? 'scene-pan' : ''}`} style={{ filter: 'var(--scene-filter, saturate(1.08) contrast(1.03))' }} aria-hidden="true"
      onPointerMove={interactive && !reduced ? (e) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--scene-x', `${((e.clientX - r.left - r.width / 2) / r.width) * 30}px`); e.currentTarget.style.setProperty('--scene-y', `${((e.clientY - r.top - r.height / 2) / r.height) * 15}px`); } : undefined}
      onPointerLeave={() => { ref.current?.style.setProperty('--scene-x', '0px'); ref.current?.style.setProperty('--scene-y', '0px'); }}>
      <Ctx.Provider value={ctx}>
        <Defs />
        <defs>
          <radialGradient id={`light${k}`} cx=".78" cy=".14" r=".9"><stop stopColor={PAL[t].warm} stopOpacity={t === 'night' ? 0.05 : 0.22} /><stop offset="1" stopColor={PAL[t].warm} stopOpacity="0" /></radialGradient>
          <linearGradient id={`depth${k}`} x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stopColor="#FFFFFF" stopOpacity="0" /><stop offset="1" stopColor="#2A4A6E" stopOpacity=".2" /></linearGradient>
          <radialGradient id={`vignette${k}`} cx=".5" cy=".46" r=".78"><stop offset=".58" stopColor="#1E3A5E" stopOpacity="0" /><stop offset="1" stopColor="#1E3A5E" stopOpacity=".26" /></radialGradient>
        </defs>
        <g data-depth={outdoor ? undefined : 'mid'}>
          {/* url(#x) không kèm hậu tố dùng trong SETS được thay bằng id của khung này */}
          <SuffixUrls k={k}>{render(t)}</SuffixUrls>
        </g>
        {t === 'night' && outdoor && <rect width="1600" height="900" fill="#141B4D" opacity=".28" style={{ mixBlendMode: 'multiply' }} />}
        {t === 'evening' && <rect width="1600" height="900" fill="#FF9F6B" opacity=".12" style={{ mixBlendMode: 'soft-light' }} />}
        <rect width="1600" height="900" fill={`url(#light${k})`} pointerEvents="none" />
        <Foreground outdoor={outdoor} night={t === 'night'} />
        <rect width="1600" height="900" fill={`url(#depth${k})`} pointerEvents="none" style={{ mixBlendMode: 'multiply' }} />
        {!reduced && <Atmosphere name={name} time={t} />}
        <rect width="1600" height="900" fill={`url(#vignette${k})`} pointerEvents="none" />
      </Ctx.Provider>
    </svg>
  );
}

/**
 * Trong SETS có thể viết fill="url(#contact)" cho gọn; component này gắn hậu tố id của khung hình
 * để nhiều Scene trên cùng trang không giẫm id của nhau.
 */
function SuffixUrls({ k, children }) {
  const fix = (node) => {
    if (Array.isArray(node)) return node.map(fix);
    if (!isValidElement(node) || typeof node.type !== 'string' && node.type !== Symbol.for('react.fragment')) return node;
    const props = {};
    for (const [key, v] of Object.entries(node.props)) {
      if (key !== 'children' && typeof v === 'string' && v.startsWith('url(#') && GLOBAL_IDS.has(v.slice(5, -1))) props[key] = `url(#${v.slice(5, -1)}${k})`;
    }
    const kids = node.props.children;
    if (kids === undefined) return Object.keys(props).length ? cloneElement(node, props) : node;
    return cloneElement(node, props, ...Children.toArray(kids).map(fix));
  };
  return <>{Children.toArray(children).map(fix)}</>;
}
const GLOBAL_IDS = new Set(['sky', 'glow', 'sun', 'mtn', 'mtn2', 'hill', 'hill2', 'glass', 'wood', 'woodDark', 'trunk', 'path', 'road', 'water', 'beam', 'contact', 'lamp', 'tiles', 'brick', 'planks', 'grass', 'dots', 'stripes', 'sidewalk']);

export const Scene = memo(SceneSvg);
export const SCENE_NAMES = Object.keys(SETS);
