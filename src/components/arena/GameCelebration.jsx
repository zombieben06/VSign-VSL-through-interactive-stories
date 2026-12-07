import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const COLORS = ['#ffe079', '#fa83c5', '#84ffe0', '#bb9cff', '#83d8ff', '#ff9e70'];
const LAUNCHES = [
  { at: 0.2, x: 0.18, y: 0.26 },
  { at: 0.8, x: 0.81, y: 0.24 },
  { at: 1.65, x: 0.52, y: 0.21 },
  { at: 2.25, x: 0.76, y: 0.44 },
];
const DURATION = 4.8;

function makeConfetti(width, height) {
  return Array.from({ length: width < 600 ? 66 : 100 }, (_, index) => {
    const side = index % 2 === 0 ? 1 : -1;
    const fromEdge = index % 3 !== 0;
    return {
      x: fromEdge ? width * (side === 1 ? 0.04 : 0.96) : Math.random() * width,
      y: fromEdge ? height * 0.63 : -12,
      vx: fromEdge ? side * width * (0.08 + Math.random() * 0.23) : (Math.random() - 0.5) * 82,
      vy: fromEdge ? -height * (0.31 + Math.random() * 0.47) : height * (0.12 + Math.random() * 0.12),
      size: 5 + Math.random() * 7,
      delay: (index % 5 === 0 ? 1.25 : 0.18) + Math.random() * 0.6,
      angle: Math.random() * Math.PI,
      spin: side * (2.4 + Math.random() * 6),
      color: COLORS[index % COLORS.length],
    };
  });
}

function drawFireworks(ctx, elapsed, width, height) {
  const radius = Math.min(width * 0.19, height * 0.22, 158);
  ctx.lineCap = 'round';
  LAUNCHES.forEach(({ at, x, y }, burst) => {
    const age = elapsed - at;
    if (age < 0 || age > 1.75) return;

    const cx = x * width, cy = y * height;
    const color = COLORS[burst];
    if (age < 0.38) {
      const tail = (1 - age / 0.38) ** 2;
      const rocket = cy + height * 0.47 * tail;
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx, rocket);
      ctx.lineTo(cx + (burst % 2 ? 4 : -4), rocket + 26);
      ctx.stroke();
      return;
    }

    const progress = (age - 0.38) / 1.37;
    const spread = 1 - (1 - progress) ** 2;
    ctx.globalAlpha = (1 - progress) * 0.72;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 4 + radius * spread * 0.81, 0, Math.PI * 2);
    ctx.stroke();
    for (let ray = 0; ray < 26; ray++) {
      const angle = ray * Math.PI * 2 / 26 + burst * 0.35;
      const distance = radius * (0.6 + ((ray * 7) % 11) / 20) * spread;
      const trail = Math.max(0, distance - (9 + (ray % 4) * 3) * (1 - progress));
      const drop = 33 * progress ** 2;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      ctx.globalAlpha = Math.min(1, (1 - progress) * 2.05);
      ctx.strokeStyle = COLORS[(burst + Math.floor(ray / 4)) % COLORS.length];
      ctx.lineWidth = 2.7 * (1 - progress) + 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + dx * trail, cy + dy * trail + drop);
      ctx.lineTo(cx + dx * distance, cy + dy * distance + drop);
      ctx.stroke();
    }
  });
}

function drawConfetti(ctx, confetti, elapsed, height) {
  for (const bit of confetti) {
    const time = elapsed - bit.delay;
    if (time < 0 || time > 3.1) continue;
    const x = bit.x + bit.vx * time + Math.sin(time * 7 + bit.angle) * 16;
    const y = bit.y + bit.vy * time + height * 0.24 * time ** 2;
    if (y > height + 18) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(bit.angle + bit.spin * time);
    ctx.globalAlpha = Math.min(1, (3.1 - time) * 2.5);
    ctx.fillStyle = bit.color;
    ctx.fillRect(-bit.size / 2, -bit.size / 2, bit.size * (0.35 + 0.65 * Math.abs(Math.cos(time * 10 + bit.angle))), bit.size * 0.68);
    ctx.restore();
  }
}

export function GameCelebration({ result, onComplete }) {
  const layer = useRef(null);

  useEffect(() => {
    const canvas = layer.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) { onComplete(); return; }

    let width, height, confetti, observer;
    let elapsed = 0, lastFrame = null, frame = 0, inView = false;

    function resize() {
      ({ width, height } = canvas.getBoundingClientRect());
      const ratio = Math.min(window.devicePixelRatio || 1, width < 600 ? 1.4 : 1.6);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      confetti = makeConfetti(width, height);
    }

    function tick(now) {
      if (lastFrame != null) elapsed += Math.min(0.045, (now - lastFrame) / 1000);
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);
      if (elapsed >= DURATION) { onComplete(); return; }
      drawFireworks(ctx, elapsed, width, height);
      drawConfetti(ctx, confetti, elapsed, height);
      frame = requestAnimationFrame(tick);
    }

    function syncVisibility() {
      cancelAnimationFrame(frame);
      lastFrame = null;
      if (inView && !document.hidden) frame = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', syncVisibility);
    if (typeof IntersectionObserver === 'function' && result.current) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < 0.15) return;
        inView = true;
        observer.disconnect();
        syncVisibility();
      }, { threshold: 0.15 });
      observer.observe(result.current);
    } else {
      inView = true;
      syncVisibility();
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [onComplete, result]);

  return createPortal(<canvas ref={layer} className="arena-celebration" aria-hidden="true" />, document.body);
}
