/**
 * Lớp nhận diện có thể thay thế.
 *
 *  - Chế độ DEMO: KHÔNG phân tích ký hiệu. Kết quả chỉ được tạo khi người dùng bấm nút mô phỏng
 *    và luôn mang nhãn `demo: true` để giao diện hiển thị là "kết quả minh họa".
 *  - AI local nằm trong hand-local.js: MediaPipe + CNN TensorFlow.js.
 *    Tệp này chỉ còn helper đánh giá ánh sáng và dữ liệu minh họa.
 *
 * Định dạng kết quả chung (EvaluationResult):
 * {
 *   status: 'ok' | 'uncertain' | 'no_hand' | 'error',
 *   passed: boolean,                     // đạt tiêu chí của lượt này
 *   score: number | null,                // độ tương đồng 0..1 do AI trả về (null với demo)
 *   criteria: { handshape|location|palm|movement: { ok: boolean|null, message: string } },
 *   message: string, demo: boolean
 * }
 */

const ok = (message = 'Đạt') => ({ ok: true, message });
const bad = (message) => ({ ok: false, message });
const unknown = () => ({ ok: null, message: 'Chưa đánh giá' });

export const DEMO_SCENARIOS = [
  {
    id: 'pass', label: 'Thực hiện đạt', tone: 'good',
    result: { status: 'ok', passed: true, message: 'Hoàn thành xuất sắc!', criteria: { handshape: ok(), location: ok(), palm: ok(), movement: ok() } },
  },
  {
    id: 'high', label: 'Tay đặt hơi cao', tone: 'warn',
    result: { status: 'ok', passed: false, message: 'Bạn đang đặt tay hơi cao, hãy hạ xuống một chút.', criteria: { handshape: ok(), location: bad('Tay cao hơn vị trí mẫu'), palm: ok(), movement: ok() } },
  },
  {
    id: 'palm', label: 'Sai hướng lòng bàn tay', tone: 'warn',
    result: { status: 'ok', passed: false, message: 'Hướng lòng bàn tay chưa chính xác. Xoay nhẹ cổ tay giống video mẫu nhé.', criteria: { handshape: ok(), location: ok(), palm: bad('Lòng bàn tay chưa đúng hướng'), movement: ok() } },
  },
  {
    id: 'shape', label: 'Hình dạng tay chưa đúng', tone: 'warn',
    result: { status: 'ok', passed: false, message: 'Hình dạng bàn tay chưa giống mẫu. Hãy chú ý vị trí từng ngón tay.', criteria: { handshape: bad('Các ngón tay chưa đúng tư thế'), location: ok(), palm: ok(), movement: ok() } },
  },
  {
    id: 'movement', label: 'Chuyển động chưa rõ', tone: 'warn',
    result: { status: 'ok', passed: false, message: 'Bạn cần thực hiện chuyển động rõ hơn. Hãy thử lại chậm hơn.', criteria: { handshape: ok(), location: ok(), palm: ok(), movement: bad('Biên độ chuyển động nhỏ') } },
  },
  {
    id: 'uncertain', label: 'AI chưa đủ tin cậy', tone: 'neutral',
    result: { status: 'uncertain', passed: false, message: 'Mình chưa đủ chắc chắn để đánh giá lượt này. Lượt này không bị tính là sai.', criteria: { handshape: unknown(), location: unknown(), palm: unknown(), movement: unknown() } },
  },
];

export function demoResult(id) {
  const s = DEMO_SCENARIOS.find((x) => x.id === id) ?? DEMO_SCENARIOS[0];
  return { ...structuredClone(s.result), score: null, demo: true, scenario: s.id, at: Date.now() };
}

/** Đo điều kiện môi trường thật từ khung hình (không cần mô hình AI). */
export function analyzeFrame(imageData, prev) {
  const { data, width, height } = imageData;
  let sum = 0, center = 0, cN = 0, edge = 0, eN = 0, grad = 0, diff = 0;
  const lum = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      lum[y * width + x] = l;
      sum += l;
      const inCenter = x > width * 0.3 && x < width * 0.7 && y > height * 0.25 && y < height * 0.8;
      if (inCenter) { center += l; cN++; } else if (y < height * 0.35) { edge += l; eN++; }
      if (x > 0) grad += Math.abs(l - lum[y * width + x - 1]);
      if (prev) diff += Math.abs(l - prev[y * width + x]);
    }
  }
  const n = width * height;
  const brightness = sum / n;
  const c = center / Math.max(1, cN), e = edge / Math.max(1, eN);
  return {
    lum,
    brightness,
    backlight: e > 175 && e - c > 55,
    clutter: grad / n,
    motion: prev ? diff / n : null,
  };
}
