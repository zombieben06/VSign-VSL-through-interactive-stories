import { Play } from 'lucide-react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';

let viewportObserver;
const visibilityCallbacks = new WeakMap();

function watchViewport(video, callback) {
  if (typeof IntersectionObserver !== 'function') {
    callback(true);
    return () => {};
  }
  viewportObserver ??= new IntersectionObserver((entries) => {
    for (const entry of entries) visibilityCallbacks.get(entry.target)?.(entry.isIntersecting);
  });
  visibilityCallbacks.set(video, callback);
  viewportObserver.observe(video);
  return () => {
    viewportObserver.unobserve(video);
    visibilityCallbacks.delete(video);
  };
}

function connectVideo(video, source, settings, setBlocked) {
  let visible = false, disposed = false, pending = false, blocked = false;
  let canRecover = true, ready = false, retry;

  function canPlayHere() {
    return settings.current.active && visible && !document.hidden && !video.error;
  }

  function play(manual = false) {
    if (disposed || !settings.current.active || !video.paused || pending || (!manual && (!canPlayHere() || blocked))) return;
    pending = true;
    Promise.resolve(video.play()).catch((error) => {
      if (!disposed && (manual || canPlayHere()) && error.name === 'NotAllowedError') {
        blocked = true;
        setBlocked(true);
      }
    }).finally(() => { pending = false; });
  }

  function sync() {
    const { active, rate } = settings.current;
    if (video.defaultPlaybackRate !== rate) video.defaultPlaybackRate = rate;
    if (video.playbackRate !== rate) video.playbackRate = rate;
    if (active) play();
    else video.pause();
  }

  function onReady() {
    if (!ready) { ready = true; settings.current.onReady?.(); }
    sync();
  }

  function onPause() {
    if (!canPlayHere() || !canRecover || blocked) return;
    canRecover = false;
    clearTimeout(retry);
    retry = setTimeout(() => play(), 120);
  }

  const onProgress = () => { if (!video.paused) canRecover = true; };
  const onPlaying = () => { blocked = false; setBlocked(false); };
  const onError = () => settings.current.onError?.();
  const onVisible = () => {
    if (!canPlayHere()) return;
    canRecover = true;
    blocked = false;
    play();
  };
  const listeners = { loadeddata: onReady, canplay: onReady, pause: onPause, timeupdate: onProgress, playing: onPlaying, error: onError };
  for (const [event, listener] of Object.entries(listeners)) video.addEventListener(event, listener);

  // Gắn dạng tắt tiếng mặc định và phát nội tuyến trước khi trình duyệt nhận nguồn.
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  video.setAttribute('webkit-playsinline', '');
  video.src = source;
  const unwatch = watchViewport(video, (inView) => { visible = inView; if (inView) onVisible(); });
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('pageshow', onVisible);
  sync();

  return {
    play,
    sync,
    dispose() {
      disposed = true;
      clearTimeout(retry);
      unwatch();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
      for (const [event, listener] of Object.entries(listeners)) video.removeEventListener(event, listener);
      video.pause();
      video.removeAttribute('src');
      video.load();
    },
  };
}

export function ArenaClip({ clip, label, active, slow, masked, onReady, onError }) {
  const [blocked, setBlocked] = useState(false);
  const controls = useRef(null);
  const source = clip.url;
  const rate = slow ? 0.5 : 1;
  const settings = useRef(null);
  settings.current = { active, rate, onReady, onError };

  const attach = useCallback((video) => {
    controls.current?.dispose();
    controls.current = video ? connectVideo(video, source, settings, setBlocked) : null;
  }, [source]);

  useLayoutEffect(() => { controls.current?.sync(); }, [active, rate]);

  return (
    <div className="arena-video-frame">
      <video ref={attach} muted loop playsInline autoPlay={active} preload="auto" aria-label={label} />
      {masked && clip.code && <span className="arena-video-mask" aria-hidden="true" />}
      {blocked && active && <button type="button" className="arena-video-start" aria-label={'Phát ' + label.toLowerCase()} onClick={() => controls.current?.play(true)}><Play size={16} fill="currentColor" /> Phát</button>}
    </div>
  );
}
