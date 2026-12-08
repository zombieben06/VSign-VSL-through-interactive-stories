import { AnimatePresence, motion } from 'framer-motion';
import { heroName } from '../lib/hero';
import {
  ArrowRight, Camera, CameraOff, Check, ChevronDown, Eye, FlaskConical, Hand, Loader2, Lock, MapPin, Move,
  RefreshCw, RotateCw, ScanLine, ShieldCheck, Smartphone, Star, SunDim, X, Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Mascot } from '../art/Mascot';
import { LEARNING_CONFIG, meetsPracticeThreshold, REGIONS } from '../data/config';
import { variantsFor } from '../data/sign-sources';
import { getSign } from '../data/vocabulary';
import { HoldGate, parseSpec, PhonologyScorer, ZONE_LABEL } from '../ai/sign-scorer';
import { DEFAULT_KNOTS, loadRefs, RefScorer } from '../ai/ref-scorer';
import { useCamera } from '../hooks/useCamera';
import { enterFullscreen, exitFullscreen, isFullscreen } from '../lib/fullscreen';
import { playSfx } from '../lib/sound';
import { useApp } from '../store/AppStore';
import { Phonology } from './Phonology';
import { SignMedia } from './SignMedia';
import { SpringButton } from './ui';
import './camera-practice.css';

const { accuracyThreshold: THRESHOLD, holdMs: HOLD_MS } = LEARNING_CONFIG.practice;

export function SuccessBurst({ className = '' }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => {
        const a = i * 2.399, r = 90 + (i % 5) * 30;
        return (
          <motion.span key={i} className="absolute left-1/2 top-1/2" initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.3, 1, 0.85, 0.4], x: Math.cos(a) * r, y: Math.sin(a) * r - 80, rotate: 180 + i * 23 }}
            transition={{ duration: 1.5, delay: (i % 4) * 0.05, ease: 'easeOut' }}>
            {i % 3 === 0 ? <Star size={16 + (i % 2) * 10} fill="#F6C85F" stroke="#F6C85F" /> : <span className="block h-3 w-2 rounded-sm" style={{ background: ['#59D8B7', '#6DA7FF', '#F7A9BE', '#FFD166'][i % 4] }} />}
          </motion.span>
        );
      })}
    </div>
  );
}

/** Vòng đo độ chính xác + vòng giữ ổn định. */
function AccuracyRing({ value, hold, active, demo }) {
  const pct = Math.round(value * 100);
  const good = meetsPracticeThreshold(value);
  const color = good ? '#2FB67A' : value >= 0.55 ? '#F5AE13' : '#F2674E';
  const R = 34, C = 2 * Math.PI * R, R2 = 41, C2 = 2 * Math.PI * R2;
  return (
    <div className="practice-score relative grid h-[104px] w-[104px] place-items-center rounded-full bg-[#0F2236]/85" aria-label={`Độ chính xác ${pct}%`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="8" />
        <circle cx="50" cy="50" r={R} fill="none" stroke={active ? color : 'rgba(255,255,255,.25)'} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - value)} style={{ transition: 'stroke-dashoffset .18s linear, stroke .3s' }} />
        <circle cx="50" cy="50" r={R2} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeDasharray={C2} strokeDashoffset={C2 * (1 - hold)} opacity={hold > 0 ? 0.95 : 0} />
        <line x1="50" y1="9" x2="50" y2="20" stroke="#fff" strokeWidth="2" opacity=".55" transform={`rotate(${THRESHOLD * 360} 50 50)`} />
      </svg>
      <div className="relative text-center leading-none text-white">
        <p className="practice-score-value font-display text-[28px] font-extrabold">{active ? pct : '–'}<span className="text-sm">%</span></p>
        <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/75">{demo ? 'Demo' : 'Chính xác'}</p>
      </div>
    </div>
  );
}

const PART_META = [
  ['shape', 'Hình dạng tay', Hand],
  ['palm', 'Hướng lòng bàn tay', RotateCw],
  ['location', 'Vị trí', MapPin],
  ['movement', 'Chuyển động', Move],
];

export function CameraPractice({ open, signId, onClose, onComplete, wasWeak = false, title = 'Thực hành ký hiệu' }) {
  return createPortal(
    <AnimatePresence>{open && getSign(signId) && <PracticePanel key={signId} signId={signId} onClose={onClose} onComplete={onComplete} wasWeak={wasWeak} title={title} />}</AnimatePresence>,
    document.body,
  );
}

function PracticePanel({ signId, onClose, onComplete, wasWeak, title }) {
  const { profile, recordPracticeAttempt, completeSignPractice, consumeCameraTurn, updateSettings } = useApp();
  const sign = getSign(signId);
  const legacy = sign.kind !== 'vsl';
  const sequence = legacy ? sign.sequence : [];
  const [view, setView] = useState(profile.region);
  const spec = useMemo(() => (legacy ? null : parseSpec(variantsFor(signId, profile.region).note)), [legacy, signId, profile.region]);
  // Mọi từ VSL đều có video QIPEDC → chấm bằng so khớp với điểm mốc trích từ đúng video mẫu đang hiển thị.
  const refCode = legacy ? null : variantsFor(signId, profile.region).video?.code || null;
  const canScore = legacy || !!refCode || !!spec;
  const cam = useCamera({ deviceId: profile.settings.cameraId || undefined });
  const [mode, setMode] = useState(profile.settings.aiMode === 'demo' ? 'demo' : canScore ? 'local' : 'self');
  const [model, setModel] = useState('idle');
  const [retry, setRetry] = useState(0);
  const [live, setLive] = useState({ acc: 0, hold: 0, parts: {}, hint: '', hands: 0, active: false, pose: false });
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [limit, setLimit] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [showSpec, setShowSpec] = useState(false);
  const [rotationHelp, setRotationHelp] = useState(false);
  const [landscapeLocked, setLandscapeLocked] = useState(false);
  const overlay = useRef(null);
  const finished = useRef(false), charged = useRef(false), timer = useRef(null), dialog = useRef(null);
  const capture = useRef(null);
  const scroller = useRef(null);
  const landscapeRequest = useRef(null);
  const demoTimer = useRef(null);
  const indexRef = useRef(0), activeMs = useRef(0), bestAcc = useRef(0), lastParts = useRef({});
  const env = useRef(cam.env); env.current = cam.env;
  const cb = useRef({ onComplete, onClose, stop: cam.stop }); cb.current = { onComplete, onClose, stop: cam.stop };

  function showCamera() {
    const region = scroller.current;
    const target = capture.current;
    if (!region || !target) return;
    region.scrollTop += target.getBoundingClientRect().top - region.getBoundingClientRect().top;
  }

  useEffect(() => {
    const landscape = window.matchMedia('(min-width: 520px) and (max-width: 1023px) and (orientation: landscape)');
    let frame = 0;
    const onRotation = ({ matches }) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (matches && scroller.current) scroller.current.scrollTop = 0;
        else if (cam.videoRef.current?.srcObject?.active) showCamera();
      });
    };
    landscape.addEventListener('change', onRotation);
    return () => {
      landscape.removeEventListener('change', onRotation);
      cancelAnimationFrame(frame);
    };
  }, [cam.videoRef]);

  function releaseLandscape() {
    const request = landscapeRequest.current;
    landscapeRequest.current = null;
    if (request?.locked) screen.orientation.unlock?.();
    if (request?.ownsFullscreen) exitFullscreen();
  }

  async function requestLandscape() {
    if (landscapeRequest.current) return;
    if (!screen.orientation?.lock || (!isFullscreen() && !document.documentElement.requestFullscreen)) {
      setRotationHelp(true);
      return;
    }
    const alreadyFullscreen = isFullscreen();
    const request = { locked: false, ownsFullscreen: false };
    landscapeRequest.current = request;
    const entered = await enterFullscreen();
    request.ownsFullscreen = entered && !alreadyFullscreen;
    if (landscapeRequest.current !== request) {
      if (request.ownsFullscreen) exitFullscreen();
      return;
    }
    try {
      if (!entered) throw new Error('Fullscreen unavailable');
      await screen.orientation.lock('landscape');
      if (landscapeRequest.current !== request) {
        screen.orientation.unlock?.();
        return;
      }
      request.locked = true;
      setLandscapeLocked(true);
      setRotationHelp(false);
    } catch {
      if (landscapeRequest.current !== request) return;
      releaseLandscape();
      setRotationHelp(true);
    }
  }

  const finish = useCallback((source) => {
    if (finished.current) return;
    finished.current = true;
    setDone(true);
    cb.current.stop();
    recordPracticeAttempt(signId, { passed: true, source });
    completeSignPractice(signId, { wasWeak, source });
    playSfx(profile.settings.sfx, 'success');
    const payload = { attempts: 1, passes: 1, mode: source, accuracy: Math.round(bestAcc.current * 100) };
    timer.current = setTimeout(() => cb.current.onComplete?.(payload), LEARNING_CONFIG.practice.autoCloseMs + 250);
  }, [completeSignPractice, recordPracticeAttempt, signId, wasWeak, profile.settings.sfx]);

  const passStep = useCallback((source) => {
    if (finished.current) return;
    playSfx(profile.settings.sfx, 'correct');
    if (legacy && indexRef.current < sequence.length - 1) { indexRef.current += 1; setIndex(indexRef.current); return; }
    finish(source);
  }, [legacy, sequence.length, finish, profile.settings.sfx]);
  const passRef = useRef(passStep); passRef.current = passStep;

  async function startCamera() {
    if (done) return;
    if (!charged.current) {
      if (!consumeCameraTurn()) { setLimit(true); return; }
      charged.current = true;
    }
    setLimit(false);
    updateSettings({ cameraConsent: true });
    await cam.start();
  }
  function changeMode(next) {
    if (done || next === mode) return;
    clearTimeout(demoTimer.current);
    cam.stop();
    setModel('idle');
    setLive({ acc: 0, hold: 0, parts: {}, hint: '', hands: 0, active: false, pose: false });
    setMode(next);
  }

  // Vòng lặp AI local: phát hiện tay → (cơ thể) → chấm % → cổng giữ ổn định.
  useEffect(() => {
    if (mode !== 'local' || cam.state !== 'live' || done) return undefined;
    let alive = true, timeout = null, lastVideo = -1, tickN = 0, pose = null, bodyBusy = false, needDrop = false, absent = 0, ema = 0;
    const gate = new HoldGate(THRESHOLD, HOLD_MS);
    let scorer = null, refScorer = null;
    setModel('loading');
    (async () => {
      const engine = await import('../ai/hand-local');
      const tracker = await engine.getTracker();
      const classifier = legacy ? await engine.getClassifier() : null;
      if (!legacy) {
        const refs = refCode ? await loadRefs((import.meta.env.BASE_URL || '/') + 'ai/') : null;
        const ref = refs?.refs?.[refCode];
        if (ref) refScorer = new RefScorer(ref, refs.calibration || DEFAULT_KNOTS);
        else if (spec) scorer = new PhonologyScorer(spec);
      }
      let body = null;
      if (!legacy) engine.getBodyModel().then((b) => { body = b; }).catch(() => { body = null; });
      if (!alive) return;
      setModel('ready');
      const buffers = [document.createElement('canvas'), document.createElement('canvas')];
      const tick = async () => {
        if (!alive || finished.current) return;
        const video = cam.videoRef.current;
        try {
          if (!video || video.readyState < 2 || lastVideo === video.currentTime) return;
          lastVideo = video.currentTime;
          tickN += 1;
          const t = performance.now();
          const hands = await engine.detectHands(tracker, video);
          if (!alive || finished.current) return;
          // Khung xương cơ thể chạy song song (không chặn vòng nhận diện bàn tay).
          if (body && !bodyBusy && tickN % 2 === 0) { bodyBusy = true; engine.estimateBody(body, video).then((p) => { pose = p; }).catch(() => { pose = null; }).finally(() => { bodyBusy = false; }); }
          engine.drawSkeleton(overlay.current, hands, video);
          if (pose) engine.drawBody(overlay.current, pose, video);
          const W = video.videoWidth || 640, H = video.videoHeight || 480;
          const e = env.current;
          if (e?.dark || e?.frozen) {
            gate.reset();
            setLive((s) => ({ ...s, hold: 0, hands: hands.length, active: false, hint: e.dark ? 'Phòng hơi tối – di chuyển tới nơi sáng hơn. Lượt này không tính.' : 'Camera bị đứng hình, đang chờ hoạt động lại.' }));
            return;
          }
          let acc = 0, parts = {}, hint = '', zone = null;
          if (legacy) {
            const target = sequence[indexRef.current];
            if (hands.length === 0) { absent += 1; if (absent >= 2) needDrop = false; ema *= 0.5; hint = 'Đưa một bàn tay vào khung.'; }
            else if (needDrop) { absent = 0; ema *= 0.6; hint = 'Hạ tay khỏi khung một nhịp rồi làm ký tự tiếp theo.'; }
            else if (hands.length > 1) { absent = 0; ema *= 0.6; hint = 'Mỗi ký tự chỉ dùng một bàn tay.'; }
            else {
              absent = 0;
              const mask = engine.extractHandMask(video, hands[0].points, buffers, false);
              const domain = /^\d$/.test(target) ? 'digits' : 'letters';
              const r = await engine.scoreSymbol(classifier, hands[0], mask, domain, target);
              if (!alive) return;
              ema = ema * 0.6 + r.acc * 0.4;
              parts = { shape: r.acc };
              hint = meetsPracticeThreshold(ema) ? 'Rất tốt! Giữ ổn định…' : r.nearest && r.nearest !== target ? `Tay đang giống “${r.nearest}” hơn – đối chiếu lại ảnh mẫu “${target}”.` : 'Điều chỉnh các ngón cho giống ảnh mẫu.';
            }
            acc = ema;
          } else if (refScorer) {
            const r = refScorer.update({ hands, pose, width: W, height: H, t });
            acc = r.acc; parts = r.parts; hint = r.hint;
          } else if (scorer) {
            const r = scorer.update({ hands, pose, width: W, height: H, t, bodyReady: !!body });
            acc = r.acc; parts = r.parts; hint = r.hint; zone = r.zone;
          }
          if (zone && overlay.current) {
            const g = overlay.current.getContext('2d');
            g.save(); g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,214,102,.9)';
            g.beginPath(); g.arc(zone.x * W, zone.y * H, zone.r * W, 0, Math.PI * 2); g.stroke(); g.restore();
          }
          if (hands.length) { activeMs.current += 100; bestAcc.current = Math.max(bestAcc.current, acc); lastParts.current = parts; }
          const g = gate.feed(hands.length ? acc : 0, t);
          setLive({ acc, hold: g.progress, parts, hint, hands: hands.length, active: hands.length > 0, pose: !!pose });
          if (g.passed) {
            gate.reset(); scorer?.reset(); refScorer?.reset(); ema = 0;
            if (legacy) needDrop = indexRef.current + 1 < sequence.length && sequence[indexRef.current + 1] === sequence[indexRef.current];
            passRef.current('ai');
            setLive((st) => ({ ...st, acc: 0, hold: 0, parts: {}, hint: legacy ? 'Tuyệt! Chuyển sang ký tự tiếp theo.' : st.hint }));
          }
        } catch {
          if (alive) { setModel('error'); alive = false; }
        } finally {
          if (alive && !finished.current) timeout = setTimeout(tick, 90);
        }
      };
      void tick();
    })().catch(() => { if (alive) setModel('error'); });
    return () => { alive = false; clearTimeout(timeout); };
  }, [mode, cam.state, legacy, signId, retry, done, spec, refCode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Đóng bằng Esc, khôi phục focus, ghi nhận lượt chưa đạt (để ôn tập cá nhân hoá).
  useEffect(() => {
    const old = document.activeElement;
    dialog.current?.focus();
    const key = (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (!finished.current) {
        clearTimeout(demoTimer.current);
        cb.current.stop();
        releaseLandscape();
        cb.current.onClose?.();
      }
    };
    const onFullscreenChange = () => {
      if (!isFullscreen() && landscapeRequest.current?.locked) {
        releaseLandscape();
        setLandscapeLocked(false);
      }
    };
    window.addEventListener('keydown', key, true);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('keydown', key, true);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
      clearTimeout(timer.current);
      clearTimeout(demoTimer.current);
      releaseLandscape();
      cb.current.stop();
      if (!finished.current && activeMs.current > 2500) {
        const p = lastParts.current, map = { shape: 'handshape', palm: 'palm', location: 'location', movement: 'movement' };
        const failed = Object.entries(p).filter(([k, v]) => map[k] && !meetsPracticeThreshold(v)).map(([k]) => map[k]);
        recordPracticeAttempt(signId, { passed: false, failed, source: 'ai' });
      }
      old?.focus?.();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => {
    if (done) return;
    clearTimeout(demoTimer.current);
    cam.stop();
    releaseLandscape();
    onClose?.();
  };
  const demo = (value) => {
    if (done) return;
    const passed = meetsPracticeThreshold(value);
    setLive({ acc: value, hold: passed ? 1 : 0, parts: {}, hint: passed ? 'Mô phỏng đạt yêu cầu.' : 'Mô phỏng chưa đạt – không phân tích hình ảnh.', hands: 0, active: true, pose: false });
    bestAcc.current = Math.max(bestAcc.current, value);
    clearTimeout(demoTimer.current);
    if (passed) demoTimer.current = setTimeout(() => passRef.current('demo'), 450);
    else { recordPracticeAttempt(signId, { passed: false, source: 'demo' }); playSfx(profile.settings.sfx, 'wrong'); }
  };
  const selfComplete = () => { if (confirmed && !done) finish('self'); };

  const cameraLive = mode === 'local' && cam.state === 'live';
  const camError = mode === 'local' && ['denied', 'unavailable', 'error', 'lost'].includes(cam.state);
  const pct = Math.round(live.acc * 100);
  const verdict = !live.active ? null : meetsPracticeThreshold(live.acc) ? 'good' : live.acc >= 0.55 ? 'mid' : 'low';
  const mascot = done ? ['cheer', 'celebrate'] : verdict === 'good' ? ['cheer', 'celebrate'] : verdict === 'low' ? ['shrug', 'encourage'] : live.active ? ['present', 'happy'] : ['think', 'thinking'];
  const target = legacy ? sequence[Math.min(index, sequence.length - 1)] : null;

  return (
    <motion.div className="practice-layer fixed inset-0 z-[95] flex items-center justify-center sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div onClick={close} className="practice-backdrop absolute inset-0 bg-[#172744]/65 sm:backdrop-blur" />
      <motion.section ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${title}: ${sign.word}`}
        className="practice-panel relative flex max-h-[96dvh] w-full max-w-[1180px] flex-col overflow-hidden rounded-t-[28px] bg-[#F4F7FC] shadow-lift outline-none sm:rounded-5xl"
        initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 18, opacity: 0 }} transition={{ duration: 0.18 }}>
        <header className="practice-header flex shrink-0 items-center gap-3 border-b border-ink/10 bg-white px-4 py-3 sm:px-6">
          <Mascot className="practice-mascot h-14 w-14 shrink-0" equip={profile.equip} pose={mascot[0]} mood={mascot[1]} greet={false} />
          <div className="min-w-0 flex-1"><p className="label truncate">{title}</p><h2 className="truncate text-2xl font-extrabold">{sign.word}</h2></div>
          <span className={`chip hidden sm:inline-flex ${mode === 'demo' ? 'bg-sun-100' : mode === 'self' ? 'bg-lilac-100' : 'bg-mint-100 text-mint-600'}`}>
            {mode === 'demo' ? <FlaskConical size={14} /> : mode === 'self' ? <Eye size={14} /> : <Zap size={14} />}
            {mode === 'demo' ? 'Demo mô phỏng' : mode === 'self' ? 'Tự luyện' : legacy ? 'AI local · Landmark + CNN' : 'AI local · Tay + Cơ thể'}
          </span>
          {landscapeLocked && <button type="button" className="btn-icon shrink-0" aria-label="Mở khóa xoay màn hình" title="Mở khóa xoay màn hình" onClick={() => {
            releaseLandscape();
            setLandscapeLocked(false);
          }}><Smartphone size={18} /></button>}
          <button type="button" className="btn-icon shrink-0" onClick={close} disabled={done} aria-label="Đóng luyện tập"><X size={20} /></button>
        </header>

        <div ref={scroller} className="practice-scroll grid min-h-0 flex-1 content-start grid-cols-1 gap-4 overflow-y-auto overscroll-contain p-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:p-6">
          <div className="practice-shortcuts items-center justify-between gap-2 rounded-2xl bg-sky-50 px-2 text-sm font-semibold text-sky-700">
            <button type="button" className="inline-flex min-h-11 items-center gap-1.5 px-2 text-left" onClick={requestLandscape}>
              <Smartphone size={17} className="shrink-0 rotate-90" /> Xoay ngang
            </button>
            <button type="button" className="inline-flex min-h-11 items-center gap-1.5 px-2 text-left" onClick={() => {
              showCamera();
              capture.current?.focus({ preventScroll: true });
            }}>
              <Camera size={17} className="shrink-0" /> Đến camera
            </button>
          </div>
          {rotationHelp && <p role="status" className="practice-rotation-help rounded-2xl bg-white px-3 py-2 text-sm text-ink-soft">Bật tự động xoay trên điện thoại rồi xoay ngang để xem mẫu và camera cạnh nhau.</p>}
          <div className="practice-reference min-w-0 space-y-3">
            <div className="practice-sample-area min-w-0 space-y-3">
              {!legacy && (
                <div className="practice-tools flex flex-wrap items-center gap-1" aria-label="Vùng miền video mẫu">
                  {REGIONS.map((r) => {
                    const locked = profile.plan !== 'promax' && r.id !== profile.region;
                    return <button key={r.id} className={`chip px-3 py-2 ${r.id === view ? 'bg-sky-500 text-white' : 'bg-white ring-1 ring-ink/10'}`} disabled={locked} aria-pressed={r.id === view} onClick={() => setView(r.id)}>{r.short}{locked && <Lock size={11} />}</button>;
                  })}
                </div>
              )}
              {legacy && (
                <div className="practice-tools practice-sequence flex flex-wrap items-center gap-2 rounded-3xl bg-white p-3 ring-1 ring-ink/10">
                  {sequence.map((t, i) => (
                    <motion.span key={i} layout className={`grid min-h-11 min-w-11 place-items-center rounded-xl px-2 font-display text-xl font-bold ${i < index || (done && i === index) ? 'bg-mint-100 text-mint-600' : i === index ? 'bg-sky-500 text-white shadow-soft' : 'bg-lilac-50 text-ink-mute'}`}>
                      {i < index || (done && i === index) ? <Check size={19} /> : t}
                    </motion.span>
                  ))}
                  <span className="ml-auto text-xs font-semibold text-ink-mute">Ký tự {Math.min(index + 1, sequence.length)}/{sequence.length}</span>
                </div>
              )}
              {legacy && <div className="practice-reference-title items-center gap-1.5 rounded-t-3xl border-b border-ink/5 bg-white px-3 text-xs font-bold text-ink-soft"><Hand size={14} className="text-sky-600" /> Ảnh mẫu</div>}
              <SignMedia signId={signId} region={view} compact tokenIndex={index} className="practice-sample" />
            </div>
            {!legacy && (
              <div className="practice-description rounded-3xl bg-white ring-1 ring-ink/10">
                <button className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left font-semibold" onClick={() => setShowSpec((v) => !v)} aria-expanded={showSpec}>
                  <span className="flex items-center gap-2"><ScanLine size={17} className="text-sky-600" /> Mô tả ký hiệu & cách AI chấm</span>
                  <ChevronDown size={18} className={`transition ${showSpec ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {showSpec && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-3 pb-3">{refCode && <p className="mb-2 rounded-2xl bg-sky-50 p-3 text-xs leading-relaxed text-ink-soft">AI theo dõi 21 điểm mốc bàn tay và vị trí mặt, vai, rồi so khớp theo thời gian với chuỗi điểm mốc trích từ chính video mẫu (mã {refCode}). Điểm gồm hình dạng tay, vị trí và chuyển động.</p>}<Phonology signId={signId} region={view} compact /></motion.div>}
                </AnimatePresence>
              </div>
            )}
          </div>

          <div ref={capture} tabIndex={-1} aria-label="Camera luyện tập" className="practice-capture min-w-0 space-y-3 outline-none">
            <div className="practice-tools flex flex-wrap items-center gap-2" role="tablist" aria-label="Chế độ luyện tập">
              {canScore && <button role="tab" className={`chip px-3 py-2 ${mode === 'local' ? 'bg-sky-500 text-white' : 'bg-white ring-1 ring-ink/10'}`} onClick={() => changeMode('local')} aria-selected={mode === 'local'} disabled={done}><Zap size={15} /> AI chấm điểm</button>}
              <button role="tab" className={`chip px-3 py-2 ${mode === 'demo' ? 'bg-sun-100 text-ink' : 'bg-white ring-1 ring-ink/10'}`} onClick={() => changeMode('demo')} aria-selected={mode === 'demo'} disabled={done}><FlaskConical size={15} /> Demo mô phỏng</button>
              {!canScore && <button role="tab" className={`chip px-3 py-2 ${mode === 'self' ? 'bg-lilac-100 text-ink' : 'bg-white ring-1 ring-ink/10'}`} aria-selected={mode === 'self'} onClick={() => changeMode('self')} disabled={done}><Eye size={15} /> Tự luyện</button>}
            </div>

            <div className="practice-camera-title items-center gap-1.5 rounded-t-3xl border-b border-ink/5 bg-white px-3 text-xs font-bold text-ink-soft"><Camera size={14} className="text-sky-600" /> Camera của bạn</div>
            <div className="practice-camera relative aspect-[4/3] w-full overflow-hidden rounded-4xl bg-[#1B3049] text-white sm:aspect-video sm:min-h-[230px]">
              {mode === 'local' && <><video ref={cam.videoRef} muted playsInline autoPlay className="absolute inset-0 h-full w-full -scale-x-100 object-contain" /><canvas ref={overlay} className="pointer-events-none absolute inset-0 h-full w-full object-contain" /></>}
              {(cameraLive || mode === 'demo') && !done && (
                <>
                  {cameraLive && <span className="chip absolute left-3 top-3 bg-[#132C43]/80 text-white"><span className="pulse-dot h-2 w-2 rounded-full bg-mint-500" /> {live.hands ? `${live.hands} tay · ${live.hands * 21} điểm` : 'Đang tìm bàn tay'}</span>}
                  {cameraLive && !refCode && spec?.zone && <span className="chip absolute left-3 top-11 bg-[#132C43]/80 text-white"><MapPin size={12} /> {live.pose ? `Vùng mục tiêu: ${ZONE_LABEL[spec.zone]}` : 'Đưa mặt & vai vào khung'}</span>}
                  {legacy && cameraLive && <span className="absolute bottom-16 left-3 rounded-2xl bg-white/95 px-3 py-1.5 text-center text-ink shadow-soft"><span className="block text-[10px] font-semibold text-ink-mute">Mục tiêu</span><span className="font-display text-2xl font-extrabold leading-none">{target}</span></span>}
                  <div className="absolute right-3 top-3" data-acc={Math.round(live.acc * 100)}><AccuracyRing value={live.acc} hold={live.hold} active={live.active} demo={mode === 'demo'} /></div>
                  <AnimatePresence>
                    {live.active && (
                      <motion.div key={verdict} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
                        className={`practice-live-hint absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold shadow-soft ${verdict === 'good' ? 'bg-mint-500 text-white' : verdict === 'mid' ? 'bg-sun-300 text-ink' : 'bg-white text-ink'}`}>
                        <span className="font-display text-lg font-extrabold">{pct}%</span>
                        <span className="min-w-0 flex-1 truncate">{verdict === 'good' ? `Đạt yêu cầu! ${live.hold < 1 ? 'Giữ ổn định…' : ''}` : live.hint || 'Hãy điều chỉnh lại vị trí bàn tay.'}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
              {!cameraLive && !done && mode !== 'demo' && (
                <div className="practice-camera-prompt absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#233D5C] to-[#365B78] p-5 text-center">
                  <span className="practice-camera-icon grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-white/10">{mode === 'self' ? <Eye size={31} /> : cam.state === 'requesting' ? <Loader2 className="animate-spin" size={31} /> : camError ? <CameraOff size={31} /> : <Camera size={31} />}</span>
                  <p className="practice-camera-heading text-lg font-bold">{mode === 'self' ? 'Tự thực hành theo mẫu' : cam.state === 'requesting' ? 'Đang yêu cầu quyền camera…' : camError ? 'Camera chưa khả dụng' : 'Bật camera để AI chấm điểm'}</p>
                  <p className="max-w-sm text-xs leading-relaxed text-white/80">{mode === 'self' ? 'Từ này chưa có mô tả âm vị đủ để chấm tự động. Xem video mẫu và tự đối chiếu.' : camError ? cam.error : `Hoàn thành khi độ chính xác từ ${Math.round(THRESHOLD * 100)}% và giữ ổn định ${(HOLD_MS / 1000).toFixed(1)} giây. Mô hình chạy ngay trên máy, không gửi hình đi đâu.`}</p>
                  {mode === 'local' && cam.state !== 'requesting' && <SpringButton className="btn-primary mt-2 px-6" onClick={startCamera} disabled={limit}><Camera size={18} /> {camError ? 'Thử bật lại' : 'Bật camera & AI'}</SpringButton>}
                  {limit && <p className="text-xs">Đã hết lượt camera hôm nay của gói Free. Bạn vẫn có thể dùng Demo.</p>}
                </div>
              )}
              {mode === 'demo' && !done && !live.active && (
                <div className="absolute inset-0 grid place-content-center gap-2 bg-gradient-to-br from-[#3C4E2A]/40 to-[#233D5C] p-5 text-center">
                  <FlaskConical className="mx-auto" size={32} /><p className="text-lg font-bold">Chế độ Demo mô phỏng</p><p className="max-w-sm text-xs text-white/80">Không bật camera, không phân tích hình ảnh. Dùng các nút bên dưới để thử luồng câu chuyện.</p>
                </div>
              )}
              {cameraLive && model === 'loading' && <div className="absolute inset-0 grid place-content-center gap-2 bg-ink/55 text-center"><Loader2 className="mx-auto animate-spin" size={30} /><p className="font-semibold">Đang tải mô hình AI trên thiết bị…</p><p className="text-xs text-white/80">Lần đầu có thể mất vài giây.</p></div>}
              {done && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#F5FFFA] to-[#E3F4FF] text-ink">
                  <Mascot className="max-h-[55%] w-32" pose="cheer" mood="celebrate" equip={profile.equip} greet={false} />
                  <p className="font-display text-2xl font-extrabold text-mint-600">Hoàn thành!{mode === 'local' && bestAcc.current ? ` ${Math.round(bestAcc.current * 100)}%` : ''}</p>
                  <p className="text-sm text-ink-soft">Cùng {heroName()} tiếp tục câu chuyện…</p>
                  <SuccessBurst />
                </div>
              )}
            </div>

            {/* Chi tiết tiêu chí */}
            <div className="rounded-3xl bg-white p-4 ring-1 ring-ink/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="label">{legacy ? `Ký tự ${target} · so với mẫu tham chiếu` : 'Độ chính xác theo từng tiêu chí'}</p>
                <span className="text-[11px] font-semibold text-ink-mute">Ngưỡng hoàn thành: {Math.round(THRESHOLD * 100)}% · giữ {(HOLD_MS / 1000).toFixed(1)}s</span>
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {(legacy ? [['shape', 'Hình dạng bàn tay', Hand]] : refCode ? PART_META.filter(([k]) => k !== 'palm') : PART_META.filter(([k]) => spec?.[k === 'shape' ? 'shapes' : k === 'location' ? 'zone' : k])).map(([k, label, I]) => {
                  const v = live.parts?.[k];
                  const measured = v != null;
                  return (
                    <div key={k}>
                      <div className="flex items-center justify-between text-xs font-semibold"><span className="flex items-center gap-1.5 text-ink-soft"><I size={14} className="text-sky-600" />{label}</span><span className={measured ? (meetsPracticeThreshold(v) ? 'text-mint-600' : 'text-ink') : 'text-ink-mute'}>{measured ? `${Math.round(v * 100)}%` : k === 'location' && mode === 'local' ? 'cần thấy mặt & vai' : '–'}</span></div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/10"><div className={`h-full rounded-full transition-all duration-200 ${!measured ? '' : meetsPracticeThreshold(v) ? 'bg-mint-500' : v >= 0.55 ? 'bg-sun-400' : 'bg-coral-500'}`} style={{ width: `${measured ? v * 100 : 0}%` }} /></div>
                    </div>
                  );
                })}
              </div>
              <p aria-live="polite" className="mt-3 text-sm leading-relaxed text-ink-soft">
                {done ? 'Hoàn thành nhiệm vụ.' : mode === 'demo' ? 'Kết quả Demo chỉ minh họa luồng, không tính là điểm AI.' : model === 'error' ? 'Không chạy được mô hình trên trình duyệt này. Thử tải lại hoặc dùng Demo.' : live.hint || (cameraLive ? 'Đưa tay vào khung và làm theo video mẫu.' : 'Bật camera để bắt đầu.')}
              </p>
              {cameraLive && cam.env && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className={`chip ${cam.env.dark || cam.env.backlight ? 'bg-sun-100' : 'bg-mint-100 text-mint-600'}`}><SunDim size={12} /> {cam.env.dark ? 'Thiếu sáng' : cam.env.backlight ? 'Ngược sáng' : 'Ánh sáng ổn'}</span>
                  {!legacy && <span className="chip bg-lilac-50 text-ink-soft">{refCode ? `So khớp với video mẫu QIPEDC · ${refCode}` : `Chấm theo mô tả âm vị${spec?.source ? ` · ${spec.source}` : ''}`}</span>}
                </div>
              )}
              {model === 'error' && mode === 'local' && !done && <button className="btn-soft mt-3 py-2 text-sm" onClick={() => { setModel('idle'); setRetry((x) => x + 1); }}><RefreshCw size={15} /> Tải lại mô hình</button>}
            </div>

            {mode === 'demo' && !done && (
              <div className="rounded-3xl border border-[#E4D6A5] bg-[#FFFAE9] p-4">
                <p className="flex items-center gap-2 font-semibold"><FlaskConical size={17} /> Mô phỏng kết quả</p>
                <p className="my-2 text-xs text-ink-soft">Lượt Demo lưu riêng, không tính vào độ thành thạo AI.</p>
                <div className="flex flex-wrap gap-2">
                  <SpringButton className="btn-primary px-4 py-2.5 text-sm" onClick={() => demo(0.92)}><Check size={17} /> Mô phỏng 92% – đạt</SpringButton>
                  <SpringButton className="btn-ghost px-4 py-2.5 text-sm" onClick={() => demo(0.45)}>Mô phỏng 45% – chưa đạt</SpringButton>
                </div>
              </div>
            )}
            {mode === 'self' && !done && (
              <div className="rounded-3xl bg-[#EDF7F4] p-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm font-medium"><input type="checkbox" className="mt-1 h-5 w-5 accent-[#268F7B]" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} /> Mình đã xem mẫu và tự thực hành ký hiệu này.</label>
                <SpringButton className="btn-primary mt-3 w-full" disabled={!confirmed} onClick={selfComplete}>Đã luyện · Tiếp tục <ArrowRight size={18} /></SpringButton>
              </div>
            )}
            <p className="flex items-center gap-2 px-1 text-xs text-ink-mute"><ShieldCheck size={17} className="shrink-0 text-mint-600" /> Xử lý tại thiết bị: không ghi hình, không lưu ảnh, không gửi camera lên mạng.</p>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}
