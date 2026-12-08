import { AnimatePresence, motion } from 'framer-motion';
import { Home, LogOut, Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { exitFullscreen, isFullscreen, toggleFullscreen } from '../lib/fullscreen';
import { pauseSpeaking, resumeSpeaking, stopSpeaking } from '../lib/sound';
import { useApp } from '../store/AppStore';
import { Confirm } from './ui';

/** Khung học toàn màn hình: ẩn toàn bộ điều hướng, chỉ giữ Tạm dừng · Âm thanh · Thoát. */
export function ImmersiveFrame({ children, progress, title, onExit, onRestart, paused, setPaused, exitBody = 'Tiến độ của bạn được lưu ở cảnh hiện tại.' }) {
  const { profile, updateSettings } = useApp();
  const [confirmExit, setConfirmExit] = useState(false);
  const [fs, setFs] = useState(isFullscreen());
  const muted = !profile.settings.narration && !profile.settings.sfx;

  useEffect(() => {
    const on = () => setFs(isFullscreen());
    document.addEventListener('fullscreenchange', on);
    document.addEventListener('webkitfullscreenchange', on);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('fullscreenchange', on);
      document.removeEventListener('webkitfullscreenchange', on);
      document.body.style.overflow = overflow;
      stopSpeaking();
    };
  }, []);

  useEffect(() => { if (paused) pauseSpeaking(); else resumeSpeaking(); }, [paused]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !isFullscreen()) setPaused((p) => !p); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPaused]);

  const leave = () => { stopSpeaking(); exitFullscreen(); onExit(); };

  return (
    <div className="immersive-stage fixed inset-0 z-50 overflow-hidden bg-ink text-ink">
      {children}
      {/* Thanh điều khiển tối giản */}
      <div className="immersive-toolbar pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center gap-3">
        <button className="btn-icon pointer-events-auto h-12 w-12 shrink-0 shadow-soft" onClick={() => setPaused(true)} aria-label="Tạm dừng"><Pause size={20} /></button>
        <div className="pointer-events-auto mx-auto min-w-0 max-w-lg flex-1 rounded-3xl bg-white/90 px-4 py-2 shadow-soft backdrop-blur" aria-label={`Tiến trình ${title}`}>
          <div className="mb-1 flex items-center justify-between gap-2"><p className="truncate text-xs font-bold sm:text-sm">{title}</p><span className="shrink-0 text-[10px] text-ink-mute">{Math.min(progress.length,progress.filter(p=>p==='done').length+1)}/{progress.length}</span></div>
          <div className="flex gap-1.5">{progress.map((p,i)=><span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${p==='done'?'bg-sky-500':p==='current'?'bg-sky-300':'bg-ink/10'}`}/>)}</div>
        </div>
        <div className="ml-auto flex gap-2 sm:ml-0">
          <button className="btn-icon pointer-events-auto h-12 w-12 shadow-soft" onClick={() => updateSettings({ narration: muted, sfx: muted })} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'} aria-pressed={!muted}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
          <button className="btn-icon pointer-events-auto h-12 w-12 shadow-soft" onClick={() => setConfirmExit(true)} aria-label="Thoát"><LogOut size={20} /></button>
        </div>
      </div>

      <AnimatePresence>
        {paused && (
          <motion.div className="immersive-pause absolute inset-0 z-40 flex justify-center overflow-y-auto overscroll-contain bg-ink/45 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="my-auto w-full max-w-sm rounded-5xl bg-white p-6 text-center" role="dialog" aria-label="Tạm dừng">
              <p className="label">Đã tạm dừng</p>
              <h2 className="mt-1 text-3xl font-bold">{title}</h2>
              <div className="mt-6 space-y-2">
                <button className="btn-primary w-full py-3.5" onClick={() => setPaused(false)} autoFocus><Play size={18} className="fill-white" /> Tiếp tục</button>
                <button className="btn-ghost w-full" onClick={() => toggleFullscreen()}>{fs ? <><Minimize size={18} /> Thoát toàn màn hình trình duyệt</> : <><Maximize size={18} /> Toàn màn hình trình duyệt</>}</button>
                {onRestart && <button className="btn-ghost w-full" onClick={() => { setPaused(false); onRestart(); }}><RotateCcw size={18} /> Bắt đầu lại</button>}
                <button className="btn-ghost w-full text-coral-500" onClick={leave}><Home size={18} /> Về thư viện</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <Confirm open={confirmExit} title="Thoát khỏi câu chuyện?" body={exitBody} confirmLabel="Thoát" cancelLabel="Ở lại" onCancel={() => setConfirmExit(false)} onConfirm={leave} />
    </div>
  );
}

/** Lời dẫn có hiệu ứng gõ chữ; bấm để hiện toàn bộ. */
export function useTypewriter(text, enabled = true) {
  const [n, setN] = useState(enabled ? 0 : text.length);
  useEffect(() => {
    if (!enabled) { setN(text.length); return undefined; }
    setN(0);
    const id = setInterval(() => setN((x) => { if (x >= text.length) { clearInterval(id); return x; } return x + 1; }), 22);
    return () => clearInterval(id);
  }, [text, enabled]);
  return { shown: text.slice(0, n), complete: n >= text.length, finish: () => setN(text.length) };
}
