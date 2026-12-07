/**
 * Cấu hình học tập – thay đổi tại đây, không cần sửa code màn hình.
 * Khi có backend, các giá trị này có thể được tải từ API.
 */
export const LEARNING_CONFIG = {
  /** Số Story Challenge phải hoàn thành để mở Story Review (tài liệu gợi ý 5–7; prototype dùng 3 để gói Free cũng ôn tập được). */
  review: { requiredChallenges: 3, signCount: 8, weakWeight: 4, masteredWeight: 1, newWeight: 2 },
  /** Mặc định cho bài luyện camera; mỗi ký hiệu có thể ghi đè trong vocabulary.js. */
  /** AI: hoàn thành khi độ chính xác ≥ accuracyThreshold liên tục trong holdMs. */
  practice: { defaultRequiredPasses: 2, autoCloseMs: 1500, accuracyThreshold: 0.8, holdMs: 800 },
  stars: { maxAttemptsForQuality: 4, challengePassRatio: 0.6 },
  rewards: {
    signXP: 10,
    gameMatchXP: 10,
    microStoryXP: 30,
    starXP: 10,
    challengeXP: 60,
    reviewXP: 100,
    dailyStudyXP: 5,
  },
  plans: {
    free: { dailyCameraTurns: 20, themeLimit: 4, multiRegion: false, quizMaxQuestions: 5, premiumGames: false },
    pro: { dailyCameraTurns: Infinity, themeLimit: Infinity, multiRegion: false, quizMaxQuestions: 20, premiumGames: true },
    promax: { dailyCameraTurns: Infinity, themeLimit: Infinity, multiRegion: true, quizMaxQuestions: 20, premiumGames: true },
  },
};

export function meetsPracticeThreshold(accuracy, threshold = LEARNING_CONFIG.practice.accuracyThreshold) {
  return accuracy >= threshold;
}

export const REGIONS = [
  { id: 'bac', label: 'Miền Bắc', short: 'Bắc' },
  { id: 'trung', label: 'Miền Trung', short: 'Trung' },
  { id: 'nam', label: 'Miền Nam', short: 'Nam' },
];

export const regionLabel = (id) => REGIONS.find((r) => r.id === id)?.label ?? 'Miền Bắc';
