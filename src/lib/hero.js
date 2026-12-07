/**
 * Nhân vật chính mang tên người học.
 * Truyện được viết với tên gốc "Vi"; khi hiển thị, mọi chuỗi trong dữ liệu truyện được thay bằng tên gọi của người dùng.
 * Tên dài → lấy tên gọi (tên riêng). Họ Việt đứng đầu nên tên gọi là từ cuối; tên nước ngoài lấy từ đầu.
 */
const DEFAULT = 'Bạn nhỏ';
const PLACEHOLDER = /^(bạn nhỏ|khách|guest|người dùng|user)$/i;
const SURNAMES = new Set('nguyễn trần lê phạm hoàng huỳnh phan vũ võ đặng bùi đỗ hồ ngô dương lý đinh trịnh đoàn lâm mai trương hà cao lưu tô tạ châu quách thái kiều vương la hứa từ lương chu triệu tăng thân ninh khúc phùng mạc lục âu nông tôn diệp văn'.split(' '));
const MAX = 10;

const cap = (w) => w.charAt(0).toLocaleUpperCase('vi') + w.slice(1);

export function heroNameOf(fullName) {
  const name = String(fullName ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!name || PLACEHOLDER.test(name)) return DEFAULT;
  const words = name.split(' ').filter(Boolean).map(cap);
  const vnOrder = words.length > 1 && SURNAMES.has(words[0].toLocaleLowerCase('vi'));
  const joined = words.join(' ');
  if (!vnOrder && joined.length <= MAX && words.length <= 2) return joined;
  const given = vnOrder ? words[words.length - 1] : words[0];
  return given.length > 14 ? given.slice(0, 12) + '…' : given;
}

let current = DEFAULT;
const listeners = new Set();
export const heroName = () => current;
export function setHeroName(fullName) {
  const next = heroNameOf(fullName);
  if (next === current) return;
  current = next;
  listeners.forEach((fn) => fn(current));
}
export const onHeroName = (fn) => (listeners.add(fn), () => listeners.delete(fn));

const VI = /(?<![\p{L}\p{N}])Vi(?![\p{L}\p{N}])/gu;
/** Thay "Vi" (tên gốc trong kịch bản) bằng tên nhân vật hiện tại. */
export const personalize = (text) => (typeof text === 'string' && text.includes('Vi') ? text.replace(VI, current) : text);

/**
 * Biến mọi chuỗi chứa "Vi" trong một cây dữ liệu thành getter để dữ liệu tĩnh luôn hiển thị tên mới nhất
 * mà không phải sửa từng nơi render.
 */
export function personalizeTree(node, seen = new WeakSet()) {
  if (!node || typeof node !== 'object' || seen.has(node)) return node;
  seen.add(node);
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (typeof value === 'string' && VI.test(value)) {
      VI.lastIndex = 0;
      Object.defineProperty(node, key, { enumerable: true, configurable: true, get: () => personalize(value) });
    } else if (value && typeof value === 'object') personalizeTree(value, seen);
    VI.lastIndex = 0;
  }
  return node;
}
