/** Giọng đọc (Web Speech API) + hiệu ứng âm thanh tổng hợp bằng WebAudio – không cần tệp âm thanh. */
let ctx = null;
const audio = () => {
  if (typeof window === 'undefined') return null;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
};

const tone = (freq, start, dur, type = 'sine', gain = 0.08) => {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime + start);
  g.gain.setValueAtTime(0.0001, a.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + start);
  o.stop(a.currentTime + start + dur + 0.05);
};

export const sfx = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.04),
  page: () => { tone(420, 0, 0.12, 'sine', 0.05); tone(560, 0.06, 0.12, 'sine', 0.04); },
  correct: () => { tone(660, 0, 0.14, 'triangle'); tone(880, 0.1, 0.2, 'triangle'); },
  wrong: () => { tone(300, 0, 0.18, 'sine', 0.06); tone(240, 0.12, 0.22, 'sine', 0.05); },
  success: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.07)),
  star: (i = 0) => tone(880 + i * 180, 0, 0.22, 'triangle', 0.06),
};

export function playSfx(enabled, name, ...args) {
  if (enabled) sfx[name]?.(...args);
}

let voices = [];
const loadVoices = () => { voices = window.speechSynthesis?.getVoices?.() ?? []; };
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Chỉ dùng giọng tiếng Việt thật. Nếu thiết bị không có, KHÔNG đọc (tránh giọng nước ngoài đọc tiếng Việt).
 * Ưu tiên giọng tự nhiên: Edge "HoaiMy/NamMinh (Natural)", Google Tiếng Việt, Apple "Linh", Microsoft "An".
 */
export function vietnameseVoice() {
  const vi = voices.filter((v) => /^vi(-|_|$)/i.test(v.lang || ''));
  if (!vi.length) return null;
  const rank = (v) => (/natural|online/i.test(v.name) ? 0 : /google/i.test(v.name) ? 1 : /linh|hoaimy|namminh/i.test(v.name) ? 2 : 3);
  return [...vi].sort((a, b) => rank(a) - rank(b))[0];
}
export const hasVietnameseVoice = () => !!vietnameseVoice();

export function speak(text, { enabled = true, rate = 1 } = {}) {
  if (!enabled || !ttsSupported()) return false;
  const v = vietnameseVoice();
  if (!v) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[“”"]/g, ''));
    u.voice = v;
    u.lang = v.lang || 'vi-VN';
    u.rate = Math.max(0.7, Math.min(1.3, rate * 0.95));
    u.pitch = 1.05;
    window.speechSynthesis.speak(u);
    return true;
  } catch { return false; }
}
export const stopSpeaking = () => { try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } };
export const pauseSpeaking = () => { try { window.speechSynthesis?.pause(); } catch { /* ignore */ } };
export const resumeSpeaking = () => { try { window.speechSynthesis?.resume(); } catch { /* ignore */ } };
