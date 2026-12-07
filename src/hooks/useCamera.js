import { useCallback, useEffect, useRef, useState } from 'react';
import { analyzeFrame } from '../ai/recognizer';

/**
 * Camera + giám sát môi trường thật (độ sáng, ngược sáng, phông nền rối, khung hình bị đứng).
 * Không ghi hình, không lưu hay gửi video – khung hình chỉ được đọc tạm thời trong trình duyệt.
 */
export function useCamera({ deviceId } = {}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);
  const prevLum = useRef(null);
  const stillSince = useRef(null);
  const generation = useRef(0);
  const lastTime = useRef(-1);
  const [state, setState] = useState('idle'); // idle | requesting | live | denied | unavailable | lost | error
  const [error, setError] = useState('');
  const [env, setEnv] = useState(null);

  const stop = useCallback(() => {
    generation.current++;
    streamRef.current?.getTracks().forEach((t) => { t.onended = null; t.stop(); });
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    prevLum.current = null;
    stillSince.current=null;lastTime.current=-1;
    setEnv(null);
    setState((s) => (s === 'live' || s === 'requesting' ? 'idle' : s));
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState('unavailable');
      setError(window.isSecureContext ? 'Trình duyệt này không hỗ trợ camera.' : 'Camera chỉ hoạt động trên HTTPS hoặc localhost.');
      return false;
    }
    stop();
    const request=++generation.current;
    setState('requesting');
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user', ...(deviceId ? { deviceId: { exact: deviceId } } : {}) },
        audio: false,
      });
      if(request!==generation.current){stream.getTracks().forEach(t=>t.stop());return false;}
      streamRef.current = stream;
      stream.getVideoTracks().forEach((t) => { t.onended = () => { setState('lost'); setError('Camera bị ngắt kết nối.'); }; });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      if(request!==generation.current){stream.getTracks().forEach(t=>t.stop());return false;}
      setState('live');
      return true;
    } catch (e) {
      if(request!==generation.current)return false;
      const name = e?.name;
      if (name === 'NotAllowedError' || name === 'SecurityError') { setState('denied'); setError('Bạn chưa cho phép VSign dùng camera.'); }
      else if (name === 'NotFoundError' || name === 'OverconstrainedError') { setState('unavailable'); setError('Không tìm thấy camera trên thiết bị.'); }
      else if (name === 'NotReadableError') { setState('error'); setError('Camera đang được ứng dụng khác sử dụng.'); }
      else { setState('error'); setError('Không mở được camera. Hãy thử lại.'); }
      return false;
    }
  }, [deviceId, stop]);

  // Gắn lại stream nếu phần tử video được render lại.
  useEffect(() => {
    if (state === 'live' && videoRef.current && streamRef.current && videoRef.current.srcObject !== streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  });

  // Giám sát môi trường mỗi 600ms.
  useEffect(() => {
    if (state !== 'live') return undefined;
    canvasRef.current ??= document.createElement('canvas');
    const cv = canvasRef.current;
    cv.width = 64; cv.height = 48;
    const g = cv.getContext('2d', { willReadFrequently: true });
    const tick = () => {
      const v = videoRef.current;
      const track = streamRef.current?.getVideoTracks()[0];
      if (!v || !track || track.readyState !== 'live') { setState('lost'); setError('Camera bị ngắt kết nối.'); return; }
      if (v.readyState < 2) return;
      g.drawImage(v, 0, 0, 64, 48);
      const r = analyzeFrame(g.getImageData(0, 0, 64, 48), prevLum.current);
      prevLum.current = r.lum;
      const now = performance.now();
      // A student may hold a perfectly still sign. Check video time, not
      // pixel difference, when deciding that a stream has frozen.
      if (v.currentTime===lastTime.current) stillSince.current ??= now; else stillSince.current = null;
      lastTime.current=v.currentTime;
      setEnv({
        brightness: r.brightness,
        dark: r.brightness < 55,
        backlight: r.backlight,
        cluttered: r.clutter > 30,
        frozen: stillSince.current !== null && now - stillSince.current > 3000,
        at: Date.now(),
      });
    };
    const id = setInterval(tick, 600);
    return () => clearInterval(id);
  }, [state]);

  useEffect(() => stop, [stop]);

  /** Khung hình local, chỉ phục vụ xem thử camera. Không đưa lên mạng. */
  const captureFrame = useCallback((w = 320) => {
    const v = videoRef.current;
    if (!v || v.readyState < 2) return null;
    const c = document.createElement('canvas');
    c.width = w; c.height = Math.round((v.videoHeight / v.videoWidth) * w) || 240;
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.7);
  }, []);

  return { videoRef, state, error, env, start, stop, captureFrame };
}

export async function listCameras() {
  try {
    const all = await navigator.mediaDevices?.enumerateDevices?.();
    return (all ?? []).filter((d) => d.kind === 'videoinput');
  } catch { return []; }
}
