import { AnimatePresence, motion } from 'framer-motion';
import { Award, Lock, Sparkles, Star, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../store/AppStore';
import { Mascot } from '../art/Mascot';

export function Logo({ className = '', light = false }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 font-display text-[1.8rem] font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'} ${className}`}>
      <img src={`${import.meta.env.BASE_URL}brand/logo-vsign.png`} className="h-11 w-11 object-contain" alt="" width="44" height="44" />
      VSign
    </span>
  );
}

/** Spring interaction for the main learning actions; respects the app motion preference. */
export function SpringButton({ children, disabled, ...props }) {
  const { profile } = useApp();
  const reduced = profile?.settings?.reduceMotion || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  return <motion.button type="button" {...props} disabled={disabled}
    whileHover={disabled || reduced ? undefined : { scale: 1.035, y: -2 }}
    whileTap={disabled || reduced ? undefined : { scale: 0.95, y: 1 }}
    transition={{ type: 'spring', stiffness: 390, damping: 22 }}>{children}</motion.button>;
}

export function Stars({ value = 0, max = 3, size = 18, className = '' }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-label={`${value}/${max} sao`}>
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} size={size} className={i < value ? 'fill-sun-400 text-sun-500' : 'fill-ink/10 text-ink/15'} strokeWidth={1.6} />
      ))}
    </span>
  );
}

export function ProgressBar({ value, className = '', color = 'bg-sky-500', track = 'bg-ink/10' }) {
  return (
    <div className={`h-2.5 overflow-hidden rounded-full ${track} ${className}`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className={`h-full rounded-full ${color}`} initial={{ width: 0 }} animate={{ width: `${Math.max(0, Math.min(100, value))}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
    </div>
  );
}

export function Modal({ open, onClose, children, className = '', label = 'Hộp thoại', dismissable = true, wide = false }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && dismissable) closeRef.current?.(); };
    window.addEventListener('keydown', onKey);
    const prev = document.activeElement;
    const focusTimer = setTimeout(() => ref.current?.focus({ preventScroll: true }), 30);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, dismissable]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="app-modal fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget && dismissable) onClose?.(); }}>
          <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label}
            className={`app-modal-content relative w-full overflow-y-auto overscroll-contain rounded-t-4xl bg-white p-6 outline-none sm:rounded-4xl sm:p-8 ${wide ? 'sm:max-w-5xl' : 'sm:max-w-lg'} ${className}`}
            initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}>
            {dismissable && <button className="btn-icon absolute right-4 top-4 z-10" onClick={onClose} aria-label="Đóng"><X size={20} /></button>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Confirm({ open, title, body, confirmLabel = 'Đồng ý', cancelLabel = 'Hủy', danger, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} label={title}>
      <h3 className="pr-10 text-2xl font-bold">{title}</h3>
      {body && <p className="mt-2 text-ink-soft">{body}</p>}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="btn-ghost" onClick={onCancel}>{cancelLabel}</button>
        <button className={danger ? 'btn bg-coral-500 text-white hover:bg-coral-500/90' : 'btn-primary'} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}

export function LockBadge({ premium, className = '' }) {
  return (
    <span className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${premium ? 'bg-sun-400 text-ink' : 'bg-white/90 text-ink-soft'} ring-1 ring-ink/10 ${className}`} title={premium ? 'Gói Pro' : 'Chưa mở khóa'}>
      <Lock size={16} strokeWidth={2.4} />
    </span>
  );
}

export function StatusChip({ status, stars }) {
  const map = {
    done: ['Hoàn thành', 'bg-mint-100 text-mint-600'],
    'in-progress': ['Đang học', 'bg-sky-100 text-sky-700'],
    unlocked: ['Đã mở khóa', 'bg-lilac-100 text-lilac-500'],
    locked: ['Chưa mở khóa', 'bg-ink/5 text-ink-mute'],
  };
  const [label, cls] = map[status] ?? map.locked;
  return (
    <span className={`chip ${cls}`}>
      {label}
      {status === 'done' && stars != null && <Stars value={stars} size={12} />}
    </span>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-[100] flex flex-col items-center gap-2 px-3" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button key={t.id} layout onClick={() => dismissToast(t.id)} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-3xl bg-white px-4 py-3 text-left shadow-lift ring-1 ring-ink/10">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${t.kind === 'badge' ? 'bg-sun-100 text-sun-500' : t.kind === 'error' ? 'bg-coral-100 text-coral-500' : 'bg-sky-100 text-sky-600'}`}>
              {t.kind === 'badge' ? <Award size={22} /> : <Sparkles size={20} />}
            </span>
            <span>
              <span className="block font-semibold">{t.title}</span>
              {t.body && <span className="block text-sm text-ink-soft">{t.body}</span>}
            </span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  );
}

/** Avatar = Mascot với màu áo khác nhau (không dùng ảnh người thật). */
export const AVATARS = ['outfit-sky', 'outfit-mint', 'outfit-peach', 'outfit-lilac', 'outfit-sun'];
export function Avatar({ index = 0, size = 44, equip, className = '' }) {
  const outfit = equip?.outfit ?? AVATARS[index % AVATARS.length];
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-gradient-to-b from-sky-100 to-lilac-100 ring-2 ring-white ${className}`} style={{ width: size, height: size }}>
      <Mascot animate={false} equip={{ ...(equip ?? {}), outfit }} framing="portrait" title=""
        pose="idle" mood="happy" className="block h-full w-full" />
    </span>
  );
}

export function MascotSays({ children, mood = 'happy', pose = 'idle', className = '', size = 'w-28' }) {
  const { profile } = useApp();
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <div className={`${size} shrink-0`}><Mascot pose={pose} mood={mood} equip={profile?.equip} /></div>
      <div className="relative mb-6 rounded-3xl rounded-bl-md bg-white px-4 py-3 text-ink shadow-soft ring-1 ring-ink/5">{children}</div>
    </div>
  );
}

export function SectionTitle({ eyebrow, title, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        {eyebrow && <p className="label mb-1">{eyebrow}</p>}
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export const kindLabel = { micro: 'Micro Story', challenge: 'Story Challenge', review: 'Story Review' };
