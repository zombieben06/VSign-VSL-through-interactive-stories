/** Fullscreen API của trình duyệt – phải gọi trong sự kiện người dùng (click). */
export const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

export function enterFullscreen() {
  const el = document.documentElement;
  try {
    if (isFullscreen()) return;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    req?.call(el)?.catch?.(() => {});
  } catch { /* iOS Safari không hỗ trợ – giao diện vẫn chiếm toàn màn hình */ }
}

export function exitFullscreen() {
  try {
    if (!isFullscreen()) return;
    (document.exitFullscreen || document.webkitExitFullscreen)?.call(document)?.catch?.(() => {});
  } catch { /* ignore */ }
}

export const toggleFullscreen = () => (isFullscreen() ? exitFullscreen() : enterFullscreen());
