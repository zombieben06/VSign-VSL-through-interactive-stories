/** Fullscreen API của trình duyệt – phải gọi trong sự kiện người dùng (click). */
export const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

export async function enterFullscreen() {
  const el = document.documentElement;
  try {
    if (isFullscreen()) return true;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) return false;
    await req.call(el);
    return isFullscreen();
  } catch {
    return false;
  }
}

export function exitFullscreen() {
  try {
    if (!isFullscreen()) return;
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
  } catch { /* ignore */ }
}

export const toggleFullscreen = () => (isFullscreen() ? exitFullscreen() : enterFullscreen());
