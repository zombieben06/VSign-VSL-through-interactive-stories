import { LEARNING_CONFIG, REGIONS } from '../data/config.js';
import { variantsFor } from '../data/sign-sources.js';
import { signsOfTheme } from '../data/stories.js';
import { distractorsFor, quizWords, repeatShuffled, shuffle, studiedSignIds } from './quiz.js';
import { pickReviewSigns } from './progress.js';

export const CHALLENGE_ROUNDS = [
  { label: 'Đọc động tác', types: ['recognize', 'match'] },
  { label: 'Ứng dụng trong truyện', types: ['context', 'recognize', 'context'] },
  { label: 'Thực hành ký hiệu', types: ['practice'] },
];

export const REVIEW_STATIONS = [
  { label: 'Sân khấu ký hiệu', types: ['recognize', 'recognize', 'recognize'] },
  { label: 'Gian đối chiếu', types: ['match', 'match', 'match'] },
  { label: 'Quầy giao tiếp', types: ['context', 'context', 'practice'] },
];

export const TASK_LABELS = {
  recognize: 'Nhận diện động tác', match: 'Đối chiếu video', context: 'Chọn ký hiệu cho tình huống', practice: 'Thực hành theo mẫu',
};

function buildTasks(pool, available, rounds, profile, studied) {
  const schedule = rounds.flatMap(({ label, types }, round) => types.map((type) => ({ label, type, round })));
  const words = repeatShuffled(pool, schedule.length);
  return words.map((sign, index) => {
    const { type, label, round } = schedule[index];
    const region = profile.region;
    const options = type === 'practice' ? [] : shuffle([sign.id, ...distractorsFor(sign, available, { region, studied, count: 2 })]);
    let referenceRegion = region;
    if (type === 'match' && (profile.plan === 'promax' || profile.settings?.devUnlockAll)) {
      const source = variantsFor(sign.id, region).video;
      const alternate = REGIONS.find(({ id }) => {
        const clip = variantsFor(sign.id, id).video;
        return id !== region && clip?.type === 'mp4' && clip.quizSafe !== false && !clip.otherRegion && clip.url !== source.url;
      });
      referenceRegion = alternate?.id ?? region;
    }
    return { id: index + 1, type, signId: sign.id, options, referenceRegion, round, label };
  });
}

export function challengeTasks(profile, region, themeId) {
  const available = quizWords(profile);
  const themeSigns = new Set(signsOfTheme(themeId));
  return buildTasks(available.filter((word) => themeSigns.has(word.id)), available, CHALLENGE_ROUNDS, profile, studiedSignIds(region));
}

export function reviewTasks(profile, region) {
  const available = quizWords(profile);
  const studied = studiedSignIds(region);
  const known = available.filter((word) => studied.has(word.id));
  const ids = pickReviewSigns(region, LEARNING_CONFIG.review.signCount, (known.length ? known : available).map((word) => word.id));
  const words = new Map(available.map((word) => [word.id, word]));
  return buildTasks(ids.map((id) => words.get(id)), available, REVIEW_STATIONS, profile, studied);
}

export function starsFor(ratio) {
  if (ratio >= 0.95) return 3;
  if (ratio >= 0.75) return 2;
  if (ratio >= LEARNING_CONFIG.stars.challengePassRatio) return 1;
  return 0;
}
