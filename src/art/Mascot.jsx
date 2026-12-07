import { memo, useEffect, useId, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { DEFAULT_EQUIP, ITEM_BY_ID } from '../data/rewards';
import { heroName } from '../lib/hero';
import { AccessoryArt, BackArt, BackFrontArt, BadgeArt, HatArt, NeckArt, OutfitPattern } from './Wardrobe';

const sprites = import.meta.glob('../assets/characters/mascot/*.webp', {
  eager: true, import: 'default', query: '?url',
});
const artwork = { x: 170, y: 110, width: 760, height: 1130 };
const viewport = {
  full: '-96 -32 1280 1280',
  portrait: '278 291 533 533',
  outfit: '250 96 588 1154',
  hat: '242 -30 610 765',
  accessory: '217 185 655 655',
  neck: '290 537 510 510',
  badge: '380 608 332 386',
  back: '30 270 1030 985',
};
const poses = {
  idle: { fallback: 'happy', eyes: 562, collar: 716 },
  welcome: { fallback: 'happy', eyes: 560, collar: 716 },
  present: { fallback: 'happy', eyes: 562, collar: 716 },
  cheer: { fallback: 'celebrate', eyes: 560, collar: 712 },
  think: { fallback: 'thinking', eyes: 564, collar: 718 },
  sad: { fallback: 'sad', eyes: 569, collar: 720 },
  shrug: { fallback: 'encourage', eyes: 563, collar: 714 },
};
export const MASCOT_POSES = Object.keys(poses);

// Điểm neo nằm trên ảnh gốc. Tọa độ cuối trong mỗi hàng là vị trí tựa của SVG vật phẩm.
const hatFits = {
  'cap-blue': [544, 371, 3.2, 3.0, 120, 72],
  'beret-red': [545, 339, 2.95, 3.0, 120, 52],
  'party-hat': [545, 322, 3.0, 3.2, 120, 60],
  'crown-paper': [545, 342, 3.4, 3.3, 120, 57],
  'leaf-crown': [545, 349, 3.26, 3.05, 120, 45],
  'hat-sleep': [543, 363, 3.12, 3.0, 120, 62],
  'umbrella-hat': [545, 335, 3.54, 3.0, 120, 58],
  'wizard-hat': [545, 357, 3.35, 3.3, 120, 63],
  'bunny-ears': [545, 346, 3.28, 3.4, 120, 56],
  'chef-hat': [545, 330, 3.42, 3.1, 120, 66],
};
const garmentCut = 'M456 710 Q544 744 633 710 C659 771 672 848 686 888 Q685 913 658 913 H432 Q412 912 405 889 C420 837 433 773 456 710Z';
const heartCut = 'M422 108 H667 V221 L637 248 L600 271 L546 309 L493 270 L450 243 L422 214Z';
const bunnyHood = 'M0 405 H379 Q427 352 497 340 Q545 329 593 340 Q663 352 711 405 H1156 V1360 H0Z';
// Tay ở trước mặt khi chống cằm. Vẽ lại phần này phía trên kính/mũ nếu đang đeo.
const handCut = 'M727 492 Q756 488 783 507 Q810 524 810 556 L808 584 Q804 607 778 613 L724 598 Q703 574 704 548 Q706 516 727 492Z';

const asset = (frame, layer = '') => sprites[`../assets/characters/mascot/${frame}${layer}.webp`];
const pending = new Map();

function preload(url) {
  if (!url || typeof Image === 'undefined') return Promise.resolve();
  if (!pending.has(url)) {
    const img = new Image();
    img.src = url;
    const load = img.decode().catch((error) => {
      pending.delete(url);
      throw error;
    });
    pending.set(url, load);
  }
  return pending.get(url);
}

function fit(x, y, sx, sy, originX, originY) {
  return `translate(${x} ${y}) scale(${sx} ${sy}) translate(${-originX} ${-originY})`;
}

function accessoryFit(id, eyes) {
  if (id === 'headphones') return fit(545, eyes - 18, 3.28, 3.38, 120, 108);
  if (id === 'bow-yellow') return fit(696, 373, 2.77, 2.77, 160, 56);
  if (id === 'flower-clip' || id === 'star-clip') return fit(686, 388, 2.76, 2.76, 162, 68);
  if (id === 'blush-sparkle') return fit(544, eyes + 59, 3.1, 3.05, 120, 124);
  return fit(544, eyes, 3.56, 3.22, 120, 108);
}

function fabricTones(outfit) {
  const channels = outfit.color.match(/[0-9a-f]{2}/gi).map((hex) => parseInt(hex, 16) / 255);
  const highlight = outfit.top?.match(/[0-9a-f]{2}/gi).map((hex) => parseInt(hex, 16) / 255);
  return channels.map((channel, i) => {
    const white = highlight?.[i] ?? channel + (1 - channel) * 0.62;
    return [0.035 + 0.36 * channel, channel, white].join(' ');
  });
}

function MascotSvg({
  pose = 'idle', mood = 'happy', equip, animate = true, greet = true,
  className = '', title = heroName(), framing = 'full',
}) {
  const id = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const moving = animate && !reduced;
  const [greeting, setGreeting] = useState(() => greet && moving && ['idle', 'present'].includes(pose));
  const activePose = greeting && moving && greet && ['idle', 'present'].includes(pose) ? 'welcome' : pose;
  const safePose = poses[activePose] ? activePose : 'idle';
  const frame = asset(`${safePose}--${mood}`) ? `${safePose}--${mood}` : `${safePose}--${poses[safePose].fallback}`;
  const outfit = ITEM_BY_ID[equip?.outfit];
  const tint = outfit?.slot === 'outfit' && outfit.id !== DEFAULT_EQUIP.outfit;
  const [ready, setReady] = useState(frame);

  useEffect(() => {
    if (!greeting || !moving || !greet) return undefined;
    const timer = window.setTimeout(() => setGreeting(false), 1200);
    return () => window.clearTimeout(timer);
  }, [greeting, moving, greet]);

  useEffect(() => {
    let current = true;
    Promise.all([preload(asset(frame)), tint && preload(asset(frame, '.fabric'))])
      .then(() => { if (current) setReady(frame); })
      .catch(() => {});
    return () => { current = false; };
  }, [frame, tint]);

  const visibleFrame = animate ? ready : frame;
  const visiblePose = visibleFrame.split('--')[0];
  const { eyes, collar } = poses[visiblePose];
  const hat = hatFits[equip?.hat];
  const tones = tint ? fabricTones(outfit) : null;
  const sprite = asset(visibleFrame);
  const fabric = tint ? asset(visibleFrame, '.fabric') : null;
  const chest = `url(#chest-${id})`;
  const neckSeat = equip?.neck === 'bowtie' ? 170 : 152;
  const neckHeight = equip?.neck === 'bowtie' ? collar + 34 : collar + 2;
  const badgeX = equip?.neck === 'scarf-red' ? 480 : 624;

  return (
    <svg viewBox={viewport[framing] ?? viewport.full} className={`mascot ${moving ? '' : 'vi-static'} ${className}`}
      role={title ? 'img' : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : 'true'} data-pose={visiblePose}>
      <defs>
        {hat && (
          <clipPath id={`hood-${id}`}>
            <path clipRule="evenodd" d={equip.hat === 'bunny-ears' ? bunnyHood : `M0 0 H1156 V1360 H0Z ${heartCut}`} />
          </clipPath>
        )}
        {visiblePose === 'think' && <clipPath id={`hand-${id}`}><path d={handCut} /></clipPath>}
        {(equip?.back || equip?.neck || equip?.badge) && <clipPath id={`chest-${id}`}><path d={garmentCut} /></clipPath>}
        {fabric && (
          <filter id={`fabric-${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="table" tableValues={tones[0]} />
              <feFuncG type="table" tableValues={tones[1]} />
              <feFuncB type="table" tableValues={tones[2]} />
            </feComponentTransfer>
          </filter>
        )}
        {fabric && outfit.pattern && (
          <mask id={`print-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1156" height="1360" style={{ maskType: 'alpha' }}>
            <image href={fabric} {...artwork} />
          </mask>
        )}
      </defs>
      <g key={visiblePose} className={`mascot-body mascot-body--${visiblePose}`} aria-hidden="true">
        {equip?.back && <g transform={fit(545, collar, 3.68, 2.87, 120, 154)}><BackArt id={equip.back} gid={id} /></g>}
        <image href={sprite} {...artwork} clipPath={hat ? `url(#hood-${id})` : undefined} />
        {fabric && <image href={fabric} {...artwork} filter={`url(#fabric-${id})`} />}
        {fabric && outfit.pattern && (
          <g mask={`url(#print-${id})`}>
            <g transform={fit(545, collar, 3.14, 2.9, 120, 150)}><OutfitPattern kind={outfit.pattern} /></g>
          </g>
        )}
        <g clipPath={chest}>
          {equip?.back && <g transform={fit(544, collar, 2.78, 2.52, 120, 149)}><BackFrontArt id={equip.back} /></g>}
          {equip?.neck && <g transform={fit(544, neckHeight, 2.46, 2.38, 120, neckSeat)}><NeckArt id={equip.neck} gid={id} /></g>}
          {equip?.badge && <g transform={fit(badgeX, collar + 69, 1.52, 1.52, 143, 196)}><BadgeArt id={equip.badge} gid={id} /></g>}
        </g>
        {equip?.accessory && <g transform={accessoryFit(equip.accessory, eyes)}><AccessoryArt id={equip.accessory} gid={id} /></g>}
        {hat && <g transform={fit(...hat)}><HatArt id={equip.hat} gid={id} /></g>}
        {visiblePose === 'think' && (equip?.accessory || hat) && (
          <g clipPath={`url(#hand-${id})`}>
            <image href={sprite} {...artwork} />
            {fabric && <image href={fabric} {...artwork} filter={`url(#fabric-${id})`} />}
          </g>
        )}
      </g>
    </svg>
  );
}

export const Mascot = memo(MascotSvg);
