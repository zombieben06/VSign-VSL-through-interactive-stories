import { ArrowLeft, Film, LoaderCircle, Maximize2, RotateCcw, Snail } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { mediaFor } from '../SignMedia';
import { Modal } from '../ui';
import { useApp } from '../../store/AppStore';
import { ArenaClip } from './ArenaClip';

export const spring = { type: 'spring', stiffness: 320, damping: 24 };

export function useArenaMotion() {
  const reduced = useReducedMotion();
  const { profile } = useApp();
  return !reduced && !profile.settings.reduceMotion;
}

export function ArenaVideo({ signId, region, manifest, label = 'Video ký hiệu', dense = false, masked = true, tapToZoom = false, onStatus, children }) {
  const clip = manifest ? mediaFor(signId, region, manifest) : null;
  const usable = clip?.type === 'mp4' && clip.quizSafe !== false && (clip.code || clip.quizSafe);
  const [media, setMedia] = useState({ url: '', state: 'loading' });
  const [retry, setRetry] = useState(0);
  const [slow, setSlow] = useState(false);
  const [zoom, setZoom] = useState(false);
  const statusRef = useRef(onStatus);
  statusRef.current = onStatus;
  const closeZoom = useCallback(() => setZoom(false), []);
  const status = !manifest ? 'loading' : !usable ? 'error' : media.url === clip.url ? media.state : 'loading';

  useEffect(() => {
    statusRef.current?.(status);
  }, [status]);

  useEffect(() => {
    if (!usable || status !== 'loading') return;
    const timer = setTimeout(() => setMedia({ url: clip.url, state: 'error' }), 12000);
    return () => clearTimeout(timer);
  }, [usable, clip?.url, status, retry]);

  return (
    <div className={`arena-video ${dense ? 'arena-video-dense' : ''}`}>
      <div className="relative">
        {usable && status !== 'error' ? <ArenaClip key={clip.url + ':' + retry} clip={clip} label={label} active={!zoom} slow={slow} masked={masked}
          onReady={() => setMedia({ url: clip.url, state: 'ready' })} onError={() => setMedia({ url: clip.url, state: 'error' })} /> : <div className="arena-video-frame" />}
        {tapToZoom && status === 'ready' && <button type="button" className="arena-video-zoom-area" aria-label={'Phóng to ' + label.toLowerCase()} onClick={() => setZoom(true)}><Maximize2 size={14} aria-hidden="true" /></button>}
        {status === 'loading' && <div className="arena-video-message" role="status"><LoaderCircle className="animate-spin" size={19} /><span>Đang tải video</span></div>}
        {status === 'error' && <div className="arena-video-message" role="status">
          <Film size={17} /><span>Video chưa tải được</span>
          {usable && <button type="button" className="arena-video-control" onClick={() => { setMedia({ url: '', state: 'loading' }); setRetry((n) => n + 1); }}><RotateCcw size={13} /> Tải lại</button>}
        </div>}
      </div>
      <div className="arena-video-bar">
        <button type="button" aria-label="Xem chậm 0.5×" aria-pressed={slow} disabled={status !== 'ready'} className="arena-video-control" onClick={() => setSlow((on) => !on)}>
          {!dense && <Snail size={14} />}{slow ? '1×' : '0.5×'}
        </button>
        {!tapToZoom && <button type="button" aria-label="Phóng to video" disabled={status !== 'ready'} className="arena-video-control" onClick={() => setZoom(true)}><Maximize2 size={14} />{!dense && <span className="hidden sm:inline">Phóng to</span>}</button>}
        {children}
      </div>
      <Modal open={zoom && status === 'ready'} onClose={closeZoom} label="Xem gần video ký hiệu" wide>
        <h3 className="mb-3 pr-10 text-xl font-extrabold">{label}</h3>
        {usable && zoom && <ArenaClip clip={clip} label={label} active slow={slow} masked={masked} />}
        <button type="button" className="btn-soft mt-4" aria-pressed={slow} onClick={() => setSlow((on) => !on)}><Snail size={16} /> {slow ? 'Tốc độ 1×' : 'Xem chậm 0.5×'}</button>
      </Modal>
    </div>
  );
}

export function GameHeader({ icon: Icon, title, description, children }) {
  return (
    <header className="arena-game-header">
      <Link to="/tro-choi" className="arena-back"><ArrowLeft size={16} /> Sân chơi</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2.5"><Icon size={26} aria-hidden="true" /><h1 className="text-3xl font-black sm:text-4xl">{title}</h1></div>
          <p className="max-w-xl text-sm text-white/80">{description}</p>
        </div>
        {children}
      </div>
    </header>
  );
}

export function timerText(milliseconds) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
