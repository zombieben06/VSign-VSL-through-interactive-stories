/**
 * Họa tiết vật phẩm dùng hệ tọa độ riêng. Mascot.jsx căn từng lớp vào ảnh của tư thế hiện tại.
 */
const INK = '#22314F';

function Shine({ d, o = 0.7, w = 3 }) {
  return <path d={d} stroke="#fff" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" fill="none" />;
}
function Sparkle({ x, y, s = 1, c = '#FFF6B8', delay = 0 }) {
  return <path className="twinkle" style={{ animationDelay: `${delay}s` }} d={`M${x} ${y - 7 * s} Q${x + 1.2 * s} ${y - 1.2 * s} ${x + 7 * s} ${y} Q${x + 1.2 * s} ${y + 1.2 * s} ${x} ${y + 7 * s} Q${x - 1.2 * s} ${y + 1.2 * s} ${x - 7 * s} ${y} Q${x - 1.2 * s} ${y - 1.2 * s} ${x} ${y - 7 * s}Z`} fill={c} />;
}
function Flower({ x, y, r = 6, c = '#FF8FA3', core = '#FFD45C', rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy={-r * 0.72} rx={r * 0.55} ry={r * 0.78} fill={c} stroke="#00000018" strokeWidth=".6" transform={`rotate(${a})`} />)}
      <circle r={r * 0.4} fill={core} /><circle cx={-r * 0.12} cy={-r * 0.14} r={r * 0.14} fill="#fff" opacity=".8" />
    </g>
  );
}

/* ------------------------------------------------------------------ mũ */
export function HatArt({ id, gid }) {
  switch (id) {
    case 'cap-blue':
      return (
        <g>
          <defs><linearGradient id={`cap${gid}`} x2="0" y2="1"><stop stopColor="#6FA6FF" /><stop offset="1" stopColor="#2C63D4" /></linearGradient></defs>
          <path d="M60 72 Q60 14 120 12 Q180 14 180 72 Q120 58 60 72Z" fill={`url(#cap${gid})`} stroke="#1F4DA8" strokeWidth="2.2" />
          <path d="M120 12 V66 M92 18 Q84 40 86 66 M148 18 Q156 40 154 66" stroke="#1F4DA8" strokeOpacity=".45" strokeWidth="1.6" fill="none" />
          <path d="M58 70 Q120 54 182 70 Q196 74 204 86 Q150 72 96 78 Q66 80 58 70Z" fill="#1F4DA8" />
          <path d="M66 72 Q120 60 176 72" stroke="#7FB0FF" strokeWidth="2.4" fill="none" />
          <circle cx="120" cy="13" r="6.5" fill="#FFD45C" stroke="#E0A520" strokeWidth="1.4" />
          <path d="M120 34 l3.5 7 7.6 1 -5.5 5 1.4 7.6 -7 -3.8 -7 3.8 1.4 -7.6 -5.5 -5 7.6 -1z" fill="#FFD45C" stroke="#E0A520" strokeWidth="1" />
          <Shine d="M74 52 Q80 30 104 20" o={0.55} w={5} />
        </g>
      );
    case 'party-hat':
      return (
        <g transform="rotate(-8 120 50)">
          <defs><linearGradient id={`party${gid}`} x2="1"><stop stopColor="#FF9BB3" /><stop offset="1" stopColor="#E85C86" /></linearGradient></defs>
          <path d="M92 58 L120 -14 L148 58 Q120 66 92 58Z" fill={`url(#party${gid})`} stroke="#C94471" strokeWidth="2" strokeLinejoin="round" />
          <path d="M99 40 Q120 46 141 40 M106 22 Q120 27 134 22 M112 6 Q120 9 128 6" stroke="#FFE38C" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[[108, 50, '#7FD1FF'], [131, 30, '#8EE0B8'], [116, 14, '#B9A6FF']].map(([x, y, c]) => <circle key={x} cx={x} cy={y} r="3" fill={c} />)}
          <g><circle cx="120" cy="-16" r="10" fill="#FFD45C" /><circle cx="116" cy="-20" r="3.5" fill="#fff" opacity=".8" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M120 -16 l0 -13" stroke="#FFB648" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 120 -16)`} />)}</g>
          <path d="M94 58 Q90 90 98 120" stroke="#E85C86" strokeWidth="1.5" fill="none" opacity=".6" />
        </g>
      );
    case 'crown-paper':
      return (
        <g>
          <defs><linearGradient id={`crown${gid}`} x2="0" y2="1"><stop stopColor="#FFF1A6" /><stop offset=".45" stopColor="#FFCE3B" /><stop offset="1" stopColor="#E59A12" /></linearGradient></defs>
          <path d="M76 56 L80 12 L100 34 L120 2 L140 34 L160 12 L164 56 Q120 64 76 56Z" fill={`url(#crown${gid})`} stroke="#B8770C" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M78 46 Q120 54 162 46" stroke="#B8770C" strokeWidth="2" fill="none" opacity=".6" />
          {[[80, 12], [120, 2], [160, 12]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#FFF7D6" stroke="#B8770C" strokeWidth="1.5" />)}
          <path d="M120 30 l7 9 -7 9 -7 -9z" fill="#F0536D" stroke="#B5304A" strokeWidth="1.2" /><circle cx="97" cy="44" r="5" fill="#4C9BFF" stroke="#2963CC" strokeWidth="1.2" /><circle cx="143" cy="44" r="5" fill="#35C28A" stroke="#1E8E62" strokeWidth="1.2" />
          <Shine d="M86 46 L88 22" o={0.75} w={3.5} />
          <Sparkle x={62} y={14} s={1.1} delay={0} /><Sparkle x={176} y={4} s={0.9} delay={-1.2} /><Sparkle x={124} y={-14} s={0.8} delay={-0.6} />
        </g>
      );
    case 'leaf-crown':
      return (
        <g>
          <path d="M66 52 Q120 24 174 52" stroke="#4E9A5B" strokeWidth="6" fill="none" strokeLinecap="round" />
          {Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 66 + 108 * t, y = 52 - 28 * 4 * t * (1 - t); const a = -60 + 120 * t; return <ellipse key={i} cx={x} cy={y - 6} rx="6" ry="12" transform={`rotate(${a} ${x} ${y - 6})`} fill={i % 2 ? '#4CB774' : '#7ED89A'} stroke="#2E8A52" strokeWidth=".8" />; })}
          {[[78, 40, '#FF8FA3'], [100, 30, '#FFD45C'], [120, 26, '#fff'], [140, 30, '#B9A6FF'], [162, 40, '#FF8FA3']].map(([x, y, c], i) => <Flower key={i} x={x} y={y} r={6.5} c={c} rot={i * 20} />)}
        </g>
      );
    case 'hat-sleep':
      return (
        <g>
          <defs><linearGradient id={`sleep${gid}`} x2="1" y2="1"><stop stopColor="#9C8AF2" /><stop offset="1" stopColor="#5D48C9" /></linearGradient></defs>
          <path d="M62 66 Q66 10 128 14 Q178 20 196 76 Q186 64 174 62 Q150 44 120 44 Q86 46 62 66Z" fill={`url(#sleep${gid})`} stroke="#4A39A8" strokeWidth="2" />
          <path d="M60 66 Q120 40 180 66" stroke="#FFF3C9" strokeWidth="11" fill="none" strokeLinecap="round" />
          <path d="M60 66 Q120 40 180 66" stroke="#F0DFA5" strokeWidth="11" strokeDasharray="2 6" fill="none" strokeLinecap="round" />
          {[[100, 32], [130, 26], [158, 42]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 5} l1.5 3.4 3.7 .4 -2.8 2.4 .9 3.6 -3.3 -2 -3.3 2 .9 -3.6 -2.8 -2.4 3.7 -.4z`} fill="#FFE38C" />)}
          <path d="M150 30 q4 -4 8 0" stroke="#FFE38C" strokeWidth="2" fill="none" />
          <g><circle cx="198" cy="84" r="11" fill="#FFF3C9" stroke="#E6D59C" strokeWidth="1.5" /><circle cx="194" cy="80" r="3.5" fill="#fff" /></g>
        </g>
      );
    case 'umbrella-hat':
      return (
        <g>
          {['#F2674E', '#FFB648', '#FFE16A', '#5ED1A0', '#5B9BFA', '#B19CFF'].map((c, i) => <path key={c} d={`M120 -2 L${50 + i * 23.3} 46 Q${61.6 + i * 23.3} 38 ${73.3 + i * 23.3} 46Z`} fill={c} stroke="#00000020" strokeWidth=".8" />)}
          <path d="M50 46 Q61 38 73 46 Q85 38 97 46 Q108 38 120 46 Q132 38 143 46 Q155 38 167 46 Q178 38 190 46" stroke="#fff" strokeWidth="2" fill="none" opacity=".7" />
          <path d="M120 -2 V-14" stroke={INK} strokeWidth="3.5" strokeLinecap="round" /><circle cx="120" cy="-16" r="3.5" fill={INK} />
          <path d="M120 46 V58" stroke="#8C89AE" strokeWidth="3" />
          <Shine d="M84 26 Q100 8 116 4" o={0.6} w={4} />
        </g>
      );
    case 'beret-red':
      return (
        <g transform="rotate(-10 120 40)">
          <ellipse cx="122" cy="46" rx="66" ry="22" fill="#D9433B" />
          <path d="M58 48 Q64 14 122 14 Q182 16 188 46 Q150 36 122 38 Q90 38 58 48Z" fill="#F0574D" />
          <path d="M60 50 Q122 68 184 48" stroke="#A82D26" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M122 14 q2 -10 8 -12" stroke="#A82D26" strokeWidth="4" strokeLinecap="round" fill="none" />
          <Shine d="M80 34 Q96 22 116 20" o={0.5} w={5} />
        </g>
      );
    case 'wizard-hat':
      return (
        <g>
          <defs><linearGradient id={`wiz${gid}`} x2="0" y2="1"><stop stopColor="#6B5CE7" /><stop offset="1" stopColor="#3A2C9C" /></linearGradient></defs>
          <path d="M70 62 Q90 40 104 4 Q116 -26 150 -30 Q132 -16 136 10 Q144 40 170 62 Q120 74 70 62Z" fill={`url(#wiz${gid})`} stroke="#2A1F7A" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="120" cy="62" rx="70" ry="12" fill="#4A3CC0" stroke="#2A1F7A" strokeWidth="2" />
          <path d="M92 50 Q120 58 148 50" stroke="#FFD45C" strokeWidth="6" fill="none" />
          {[[112, 20, 1.1], [130, -6, 0.8], [100, 38, 0.7], [140, 30, 0.9]].map(([x, y, s], i) => <Sparkle key={i} x={x} y={y} s={s} c="#FFE38C" delay={-i * 0.7} />)}
          <path d="M120 44 a8 8 0 1 0 6 13 a6 6 0 1 1 -6 -13z" fill="#FFE38C" />
        </g>
      );
    case 'bunny-ears':
      return (
        <g>
          <path d="M58 72 Q120 30 182 72" stroke="#DA86AB" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M58 69 Q120 27 182 69" stroke="#FFAECA" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[[-1, 92], [1, 148]].map(([d, x]) => (
            <g key={x} className="sway" style={{ animationDelay: `${d * 0.6}s` }}>
              <path d={`M${x - 14} 53 Q${x - 22 + d * 8} -24 ${x + d * 10} -28 Q${x + 18 + d * 4} -14 ${x + 12} 53Z`} fill="#FFFFFF" stroke="#A95C88" strokeWidth="2" />
              <path d={`M${x - 6} 44 Q${x - 10 + d * 6} -8 ${x + d * 8} -14 Q${x + 10} 0 ${x + 6} 44Z`} fill="#FFB3C7" />
            </g>
          ))}
          <Flower x={166} y={56} r={7} c="#FFD45C" core="#FF8FA3" />
        </g>
      );
    case 'chef-hat':
      return (
        <g>
          <rect x="82" y="40" width="76" height="26" rx="6" fill="#FFFFFF" stroke="#D5DCEA" strokeWidth="2" />
          <path d="M84 44 Q66 30 76 12 Q86 -4 104 4 Q110 -12 128 -8 Q142 -16 154 -2 Q176 0 168 24 Q166 36 156 44Z" fill="#FFFFFF" stroke="#D5DCEA" strokeWidth="2" />
          <path d="M100 40 Q98 22 104 10 M120 40 V8 M140 40 Q142 22 136 10" stroke="#E4E9F3" strokeWidth="2" fill="none" />
          <path d="M86 56 H154" stroke="#F2674E" strokeWidth="4" />
        </g>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ phụ kiện mặt / tóc */
export function AccessoryArt({ id, gid }) {
  switch (id) {
    case 'flower-clip':
      return (
        <g>
          <path d="M150 74 q12 -8 22 2 M156 60 q10 6 6 16" stroke="#3E9A5E" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="172" cy="80" rx="7" ry="4" fill="#5DB574" transform="rotate(30 172 80)" />
          <Flower x={162} y={64} r={11} c="#FF8FA3" core="#FFD45C" />
          <Flower x={178} y={74} r={7} c="#FFFFFF" core="#FFB648" rot={20} />
        </g>
      );
    case 'bow-yellow':
      return (
        <g transform="translate(160 56) rotate(18)">
          <path d="M0 0 C-10 -18 -30 -16 -28 0 C-30 16 -10 18 0 0Z" fill="#FFD45C" stroke="#E0A520" strokeWidth="2" />
          <path d="M0 0 C10 -18 30 -16 28 0 C30 16 10 18 0 0Z" fill="#FFD45C" stroke="#E0A520" strokeWidth="2" />
          {[[-18, -4], [-12, 6], [16, -6], [20, 4], [-22, 4], [12, 4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#fff" opacity=".9" />)}
          <path d="M-4 4 L-10 22 L-4 18 L0 24 M4 4 L10 22 L4 18 L0 24" fill="#F5B82A" />
          <rect x="-5" y="-6" width="10" height="12" rx="4" fill="#F5AE13" />
        </g>
      );
    case 'glasses-round':
      return (
        <g>
          <defs><radialGradient id={`lens${gid}`} cx=".35" cy=".3"><stop stopColor="#FFFFFF" stopOpacity=".55" /><stop offset="1" stopColor="#BFE3FF" stopOpacity=".18" /></radialGradient></defs>
          {[100, 140].map((x) => <g key={x}><circle cx={x} cy="108" r="15.5" fill={`url(#lens${gid})`} stroke="#C8901F" strokeWidth="3.4" /><path d={`M${x - 8} 100 q4 -4 9 -4`} stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".85" /></g>)}
          <path d="M115.5 106 q4.5 -5 9 0" stroke="#C8901F" strokeWidth="3" fill="none" />
          <path d="M84.5 106 L74 102 M155.5 106 L166 102" stroke="#C8901F" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'heart-glasses':
      return (
        <g>
          {[100, 140].map((x) => <g key={x}><path d={`M${x} 121 C${x - 22} 108 ${x - 18} 92 ${x - 8} 94 C${x - 3} 95 ${x} 99 ${x} 101 C${x} 99 ${x + 3} 95 ${x + 8} 94 C${x + 18} 92 ${x + 22} 108 ${x} 121Z`} fill="#FF5C8A" stroke="#C93366" strokeWidth="2.4" opacity=".92" /><path d={`M${x - 11} 100 q3 -3 7 -2`} stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></g>)}
          <path d="M116 104 q4 -4 8 0" stroke="#C93366" strokeWidth="3" fill="none" />
          <Sparkle x={160} y={92} s={0.8} c="#FFE38C" />
        </g>
      );
    case 'star-clip':
      return (
        <g>
          {[[156, 62, 1.25, '#FFD45C'], [174, 76, 0.85, '#7FD1FF'], [140, 54, 0.7, '#FF9BB3']].map(([x, y, s, c], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${i * 14})`}>
              <path d="M0 -10 L3 -3 L10 -3 L4.5 1.8 L6.5 9 L0 4.8 L-6.5 9 L-4.5 1.8 L-10 -3 L-3 -3Z" fill={c} stroke="#00000030" strokeWidth="1" strokeLinejoin="round" />
              <path d="M-2 -5 L0 -8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
          <Sparkle x={184} y={60} s={0.7} delay={-0.5} />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M56 98 Q56 20 120 20 Q184 20 184 98" stroke="#2F3A5C" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M60 92 Q60 28 120 28 Q180 28 180 92" stroke="#FF8FA3" strokeWidth="4" fill="none" strokeLinecap="round" />
          {[52, 188].map((x) => <g key={x}><rect x={x - 13} y="88" width="26" height="40" rx="12" fill="#FF8FA3" stroke="#D45E7F" strokeWidth="2" /><rect x={x - 8} y="94" width="16" height="28" rx="8" fill="#FFC2D1" /><circle cx={x} cy="108" r="4" fill="#fff" opacity=".8" /></g>)}
          <g className="bob"><path d="M196 74 v-14 l10 -3 v12" stroke="#5B9BFA" strokeWidth="3" fill="none" /><circle cx="193" cy="74" r="4" fill="#5B9BFA" /><circle cx="203" cy="70" r="4" fill="#5B9BFA" /></g>
        </g>
      );
    case 'blush-sparkle':
      return (
        <g>
          <ellipse cx="87" cy="124" rx="11" ry="7" fill="#FF7E9C" opacity=".55" /><ellipse cx="153" cy="124" rx="11" ry="7" fill="#FF7E9C" opacity=".55" />
          {[[74, 116, 0.8], [166, 116, 0.8], [80, 134, 0.55], [160, 134, 0.55], [120, 82, 0.6]].map(([x, y, s], i) => <Sparkle key={i} x={x} y={y} s={s} c="#FFF6B8" delay={-i * 0.5} />)}
        </g>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ khăn / cổ */
export function NeckArt({ id, gid }) {
  switch (id) {
    case 'scarf-red':
      return (
        <g>
          <path d="M80 150 Q120 170 160 150 L163 164 Q120 186 77 164Z" fill="#E8483A" stroke="#B3302A" strokeWidth="1.6" />
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${86 + i * 14} ${156 + Math.sin(i) * 3} v10`} stroke="#FFFFFF" strokeWidth="3" opacity=".6" />)}
          <g className="sway wardrobe-drape"><path d="M138 166 L150 210 Q142 214 132 210 L126 170Z" fill="#D63E32" stroke="#B3302A" strokeWidth="1.4" /><path d="M134 186 h12 M136 196 h12" stroke="#fff" strokeWidth="3" opacity=".6" /><path d="M134 210 v8 M140 211 v9 M146 210 v8" stroke="#D63E32" strokeWidth="2.4" strokeLinecap="round" /></g>
        </g>
      );
    case 'apron-scarf':
      return (
        <g>
          <path d="M80 150 Q120 168 160 150 L150 160 Q120 210 90 160Z" fill="#2FB67A" stroke="#1E8E62" strokeWidth="1.6" />
          {[[100, 162], [120, 172], [140, 162], [112, 186], [128, 186], [120, 200]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#E6FFF2" />)}
          <path d="M80 150 l-8 -6 M160 150 l8 -6" stroke="#1E8E62" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'bowtie':
      return (
        <g transform="translate(120 170)">
          <path d="M0 0 L-22 -12 Q-27 0 -22 12Z" fill="#3B7DEB" stroke="#1F4DA8" strokeWidth="2" strokeLinejoin="round" />
          <path d="M0 0 L22 -12 Q27 0 22 12Z" fill="#3B7DEB" stroke="#1F4DA8" strokeWidth="2" strokeLinejoin="round" />
          {[[-14, -3], [-12, 5], [14, -4], [12, 5]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#FFE38C" />)}
          <rect x="-5" y="-6" width="10" height="12" rx="3" fill="#2963CC" />
        </g>
      );
    case 'medal-gold':
      return (
        <g>
          <path d="M98 150 L114 196 M142 150 L126 196" stroke="#E8483A" strokeWidth="9" />
          <path d="M98 150 L114 196 M142 150 L126 196" stroke="#3B7DEB" strokeWidth="3" />
          <defs><radialGradient id={`medal${gid}`} cx=".35" cy=".3"><stop stopColor="#FFF4B8" /><stop offset=".55" stopColor="#FFC83D" /><stop offset="1" stopColor="#D98E0A" /></radialGradient></defs>
          <circle cx="120" cy="208" r="16" fill={`url(#medal${gid})`} stroke="#B8770C" strokeWidth="2.2" />
          <circle cx="120" cy="208" r="11" fill="none" stroke="#B8770C" strokeWidth="1.2" opacity=".6" />
          <path d="M120 200 l2.6 5.4 5.9 .8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -.8z" fill="#FFF7D6" />
          <Sparkle x={140} y={196} s={0.8} /><Sparkle x={100} y={218} s={0.6} delay={-1} />
        </g>
      );
    case 'flower-lei':
      return (
        <g>
          {Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 80 + 80 * t, y = 152 + 40 * 4 * t * (1 - t) * 0.55; return <Flower key={i} x={x} y={y} r={7.5} c={['#FF8FA3', '#FFD45C', '#B19CFF', '#FF9F6B'][i % 4]} core="#fff" rot={i * 30} />; })}
        </g>
      );
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ huy hiệu */
const BADGE = {
  'star-badge': { c: ['#FFF4B8', '#FFC83D', '#D98E0A'], glyph: 'M0 -8 L2.4 -2.6 L8 -2.4 L3.6 1.4 L5 7.2 L0 4 L-5 7.2 L-3.6 1.4 L-8 -2.4 L-2.4 -2.6Z', g: '#FFFFFF' },
  'book-badge': { c: ['#D6E8FF', '#5B9BFA', '#2F5FC4'], glyph: 'M-8 -5 Q-4 -7 0 -4 Q4 -7 8 -5 V6 Q4 4 0 7 Q-4 4 -8 6Z M0 -4 V7', g: '#FFFFFF' },
  'gloves-badge': { c: ['#FFE0EA', '#FF7E9C', '#D14A7E'], glyph: 'M0 7 C-10 0 -9 -8 -3 -8 C-1 -8 0 -6 0 -5 C0 -6 1 -8 3 -8 C9 -8 10 0 0 7Z', g: '#FFFFFF' },
  basket: { c: ['#DDF7EA', '#2FB67A', '#1E8E62'], glyph: 'M-8 -1 H8 L6 7 H-6Z M-5 -1 Q0 -10 5 -1', g: '#FFFFFF' },
  'rainbow-badge': { c: ['#F3EDFF', '#9C8AF2', '#5D48C9'], glyph: 'M-9 5 A9 9 0 0 1 9 5 M-6 5 A6 6 0 0 1 6 5 M-3 5 A3 3 0 0 1 3 5', g: '#FFE38C', stroke: true },
  'heart-badge': { c: ['#FFE4DE', '#F2674E', '#B3302A'], glyph: 'M0 7 C-10 0 -9 -8 -3 -8 C-1 -8 0 -6 0 -5 C0 -6 1 -8 3 -8 C9 -8 10 0 0 7Z', g: '#FFF3C9' },
};
export function BadgeArt({ id, gid }) {
  const b = BADGE[id];
  if (!b) return null;
  return (
    <g transform="translate(143 196) scale(1.25)">
      <defs><radialGradient id={`badge${gid}`} cx=".35" cy=".3"><stop stopColor={b.c[0]} /><stop offset=".6" stopColor={b.c[1]} /><stop offset="1" stopColor={b.c[2]} /></radialGradient></defs>
      <path d="M-7 8 L-11 24 L-5 20 L-2 26 L1 12 M7 8 L11 24 L5 20 L2 26 L-1 12" fill={b.c[2]} />
      <circle r="14" fill={`url(#badge${gid})`} stroke={b.c[2]} strokeWidth="2" />
      <circle r="10.5" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" strokeDasharray="2 2.4" />
      <path d={b.glyph} fill={b.stroke ? 'none' : b.g} stroke={b.stroke ? b.g : b.c[2]} strokeWidth={b.stroke ? 2.2 : 0.8} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M-8 -7 Q-4 -11 1 -11" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".8" fill="none" />
    </g>
  );
}

/* ------------------------------------------------------------------ đồ sau lưng (vẽ trước thân) */
export function BackArt({ id, gid }) {
  switch (id) {
    case 'backpack':
      return (
        <g>
          <defs><linearGradient id={`pack${gid}`} x2="0" y2="1"><stop stopColor="#FF8A6E" /><stop offset="1" stopColor="#D9472F" /></linearGradient></defs>
          <rect x="52" y="150" width="136" height="96" rx="30" fill={`url(#pack${gid})`} stroke="#A9361F" strokeWidth="2" />
          <path d="M96 150 Q120 128 144 150" stroke="#A9361F" strokeWidth="7" fill="none" strokeLinecap="round" />
          <rect x="52" y="200" width="22" height="34" rx="8" fill="#FFB648" stroke="#C97F12" strokeWidth="1.6" /><rect x="166" y="200" width="22" height="34" rx="8" fill="#FFB648" stroke="#C97F12" strokeWidth="1.6" />
          <Shine d="M60 172 Q60 160 72 156" o={0.5} w={5} />
        </g>
      );
    case 'teddy-pack':
      return (
        <g>
          <rect x="60" y="152" width="120" height="92" rx="34" fill="#C99A72" stroke="#8C6342" strokeWidth="2" />
          <g transform="translate(184 140)">
            <circle cx="-14" cy="-22" r="11" fill="#C99A72" stroke="#8C6342" strokeWidth="2" /><circle cx="14" cy="-22" r="11" fill="#C99A72" stroke="#8C6342" strokeWidth="2" />
            <circle cx="-14" cy="-22" r="5" fill="#F0C9A6" /><circle cx="14" cy="-22" r="5" fill="#F0C9A6" />
            <circle r="24" fill="#D9AE85" stroke="#8C6342" strokeWidth="2" />
            <ellipse cx="0" cy="8" rx="11" ry="8" fill="#F5DCC2" /><ellipse cx="0" cy="4" rx="4" ry="3" fill="#5B3A28" />
            <circle cx="-8" cy="-5" r="3.2" fill="#2B2F4A" /><circle cx="8" cy="-5" r="3.2" fill="#2B2F4A" /><circle cx="-7" cy="-6" r="1" fill="#fff" /><circle cx="9" cy="-6" r="1" fill="#fff" />
            <path d="M-3 10 q3 3 6 0" stroke="#5B3A28" strokeWidth="1.6" fill="none" />
            <ellipse cx="-14" cy="5" rx="4" ry="2.5" fill="#FF9AA8" opacity=".7" /><ellipse cx="14" cy="5" rx="4" ry="2.5" fill="#FF9AA8" opacity=".7" />
          </g>
        </g>
      );
    case 'angel-wings':
      return (
        <g>
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${120 + d * 26} 178) scale(${d} 1)`}>
              <g className="wing">
                <path d="M0 0 C30 -56 86 -70 104 -40 C110 -28 100 -20 88 -20 C100 -12 98 0 84 2 C94 10 88 22 74 20 C78 30 66 38 52 30 C40 26 16 18 0 0Z" fill="#FFFFFF" stroke="#C9D6EA" strokeWidth="2" />
                <path d="M20 -6 C40 -32 70 -44 92 -36 M30 6 C48 -8 70 -14 86 -4 M36 18 C50 12 62 10 72 18" stroke="#DCE6F5" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                <path d="M14 -10 C30 -38 60 -52 84 -50" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".9" />
              </g>
            </g>
          ))}
          <Sparkle x={46} y={128} s={0.9} delay={-0.3} /><Sparkle x={196} y={120} s={0.9} delay={-1.1} />
        </g>
      );
    case 'butterfly-wings':
      return (
        <g>
          <defs><linearGradient id={`fly${gid}`} x2="1" y2="1"><stop stopColor="#7FD1FF" /><stop offset=".5" stopColor="#B19CFF" /><stop offset="1" stopColor="#FF8FC2" /></linearGradient></defs>
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${120 + d * 22} 182) scale(${d} 1)`}>
              <g className="wing">
                <path d="M0 0 C20 -70 92 -76 96 -30 C98 -6 64 4 0 0Z" fill={`url(#fly${gid})`} stroke="#6B55D8" strokeWidth="2" opacity=".92" />
                <path d="M0 4 C40 8 76 22 64 52 C52 74 18 52 0 4Z" fill={`url(#fly${gid})`} stroke="#6B55D8" strokeWidth="2" opacity=".92" />
                <circle cx="62" cy="-36" r="9" fill="#fff" opacity=".7" /><circle cx="46" cy="34" r="6" fill="#fff" opacity=".7" /><circle cx="78" cy="-22" r="4" fill="#FFE38C" />
              </g>
            </g>
          ))}
        </g>
      );
    case 'hero-cape':
      return (
        <g className="sway wardrobe-drape">
          <defs><linearGradient id={`cape${gid}`} x2="0" y2="1"><stop stopColor="#F2574D" /><stop offset="1" stopColor="#B32A28" /></linearGradient></defs>
          <path d="M84 156 Q120 150 156 156 Q190 206 196 262 Q178 252 164 262 Q148 250 132 262 Q120 252 108 262 Q92 250 76 262 Q62 252 44 262 Q50 206 84 156Z" fill={`url(#cape${gid})`} stroke="#8E1F1D" strokeWidth="2" />
          <path d="M70 200 Q60 230 58 252 M170 200 Q180 230 182 252" stroke="#FF8F86" strokeWidth="3" fill="none" opacity=".6" />
        </g>
      );
    case 'rocket-pack':
      return (
        <g>
          {[64, 176].map((x) => (
            <g key={x}>
              <g className="flame"><path d={`M${x - 8} 236 Q${x} 274 ${x + 8} 236Z`} fill="#FFB648" /><path d={`M${x - 4} 236 Q${x} 258 ${x + 4} 236Z`} fill="#FFF3A0" /></g>
              <rect x={x - 14} y="150" width="28" height="88" rx="14" fill="#E8EEF8" stroke="#8C99B8" strokeWidth="2" />
              <path d={`M${x - 14} 168 Q${x} 140 ${x + 14} 168`} fill="#F2674E" />
              <rect x={x - 14} y="200" width="28" height="10" fill="#5B9BFA" /><circle cx={x} cy="184" r="6" fill="#BFE3FF" stroke="#8C99B8" strokeWidth="1.6" />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}

/** Phần nằm trước thân (quai ba lô, cài áo choàng). */
export function BackFrontArt({ id }) {
  if (id === 'backpack' || id === 'teddy-pack' || id === 'rocket-pack') {
    const c = id === 'teddy-pack' ? '#8C6342' : id === 'rocket-pack' ? '#5B6B8C' : '#C2412A';
    return (
      <g>
        <path d="M92 152 Q90 190 96 232" stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M148 152 Q150 190 144 232" stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M92 152 Q90 190 96 232 M148 152 Q150 190 144 232" stroke="#fff" strokeOpacity=".3" strokeWidth="2" fill="none" />
        <rect x="91" y="204" width="10" height="11" rx="2" fill="#FFD45C" stroke="#C97F12" strokeWidth="1.4" />
        <rect x="139" y="204" width="10" height="11" rx="2" fill="#FFD45C" stroke="#C97F12" strokeWidth="1.4" />
      </g>
    );
  }
  if (id === 'hero-cape') return <g><circle cx="98" cy="160" r="7" fill="#FFD45C" stroke="#C97F12" strokeWidth="1.6" /><circle cx="142" cy="160" r="7" fill="#FFD45C" stroke="#C97F12" strokeWidth="1.6" /><path d="M98 160 Q120 168 142 160" stroke="#B32A28" strokeWidth="4" fill="none" /></g>;
  if (id === 'angel-wings' || id === 'butterfly-wings') return <g><path d="M92 154 Q90 186 98 214 M148 154 Q150 186 142 214" stroke="#FFFFFF" strokeOpacity=".7" strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
  return null;
}

/** Hoạ tiết áo (vẽ trong vùng cắt thân/mũ). */
export function OutfitPattern({ kind, w = 260, h = 300, x = -10, y = -20 }) {
  if (!kind) return null;
  if (kind === 'stars') return <g>{Array.from({ length: 28 }, (_, i) => { const px = x + ((i * 47) % w), py = y + ((i * 83) % h); return i % 3 ? <circle key={i} cx={px} cy={py} r={1.2 + (i % 4) * 0.5} fill="#fff" opacity=".85" /> : <path key={i} className="twinkle" style={{ animationDelay: `${-i * 0.3}s` }} d={`M${px} ${py - 5} l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4z`} fill="#FFE38C" />; })}</g>;
  if (kind === 'dots') return <g>{Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={x + ((i * 37) % w)} cy={y + ((i * 59) % h)} rx="2" ry="3" fill="#FFF3B0" transform={`rotate(${i * 25} ${x + ((i * 37) % w)} ${y + ((i * 59) % h)})`} />)}</g>;
  if (kind === 'waves') return <g fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3">{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${x} ${y + i * 26} q15 -10 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0`} />)}</g>;
  if (kind === 'rainbow') return <g opacity=".85">{['#FF8A80', '#FFB648', '#FFE16A', '#7DDBA0', '#7FB3FF', '#B19CFF'].map((c, i) => <rect key={c} x={x} y={y + 150 + i * 16} width={w} height="16" fill={c} />)}</g>;
  return null;
}
