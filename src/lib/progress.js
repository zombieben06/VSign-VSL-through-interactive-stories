import { getSign } from '../data/vocabulary.js';
import { LEARNING_CONFIG } from '../data/config.js';
import { THEMES } from '../data/themes.js';
import { MICRO_STORIES, CHALLENGES, storiesOfTheme, storiesWithSign, challengeOfTheme } from '../data/stories.js';

export const todayKey = (d = new Date()) => {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};
export const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);

export const emptyRegion = () => ({ stories: {}, challenges: {}, reviews: { count: 0, last: null }, signs: {} });

/** Cấp độ: mỗi cấp cần nhiều XP hơn cấp trước một chút. */
export function levelInfo(xpTotal) {
  let level = 1, need = 120, floor = 0;
  while (xpTotal >= floor + need) { floor += need; level += 1; need = 120 + (level - 1) * 40; }
  return { level, into: xpTotal - floor, need, pct: Math.min(100, ((xpTotal - floor) / need) * 100) };
}

export const planOf = (profile) => LEARNING_CONFIG.plans[profile?.plan ?? 'free'];

export function themeAccess(profile, themeId) {
  const idx = THEMES.findIndex((t) => t.id === themeId);
  const ok = profile?.settings?.devUnlockAll || idx < planOf(profile).themeLimit;
  return { ok, reason: ok ? '' : 'Chủ đề thuộc gói Pro' };
}

export function canStudySign(profile, signId) {
  const stories = storiesWithSign(signId);
  return !stories.length || stories.some((story) => themeAccess(profile, story.themeId).ok);
}

export function storyStatus(profile, region, story) {
  const rd = region ?? emptyRegion();
  const rec = rd.stories[story.id];
  const access = themeAccess(profile, story.themeId);
  if (!access.ok) return { status: 'locked', reason: access.reason, premium: true };
  if (rec?.done) return { status: 'done', stars: rec.bestStars ?? 0 };
  if (rec?.scene > 0) return { status: 'in-progress', progress: rec.scene };
  const list = storiesOfTheme(story.themeId);
  const i = list.findIndex((s) => s.id === story.id);
  if (i === 0 || story.standalone || profile?.settings?.devUnlockAll || rd.stories[list[i - 1].id]?.done) return { status: 'unlocked' };
  return { status: 'locked', reason: `Hoàn thành “${list[i - 1].title}” để mở khóa` };
}

export function challengeStatus(profile, region, challenge) {
  const rd = region ?? emptyRegion();
  const rec = rd.challenges[challenge.id];
  const access = themeAccess(profile, challenge.themeId);
  if (!access.ok) return { status: 'locked', reason: access.reason, premium: true };
  if (rec?.done) return { status: 'done', stars: rec.bestStars ?? 0 };
  const list = storiesOfTheme(challenge.themeId);
  const done = list.filter((s) => rd.stories[s.id]?.done).length;
  if (profile?.settings?.devUnlockAll || done >= list.length) return { status: 'unlocked' };
  return { status: 'locked', reason: `Hoàn thành ${list.length - done} Micro Story nữa để mở`, progress: done / list.length };
}

export function reviewStatus(profile, region) {
  const rd = region ?? emptyRegion();
  const need = LEARNING_CONFIG.review.requiredChallenges;
  const done = CHALLENGES.filter((c) => rd.challenges[c.id]?.done).length;
  if (profile?.settings?.devUnlockAll || done >= need) return { status: rd.reviews.count > 0 ? 'done' : 'unlocked', done, need };
  return { status: 'locked', reason: `Vượt qua ${need - done} Story Challenge nữa để mở`, done, need };
}

export function summary(profile, region) {
  const rd = region ?? emptyRegion();
  const stories = Object.values(rd.stories);
  const challenges = Object.values(rd.challenges);
  return {
    microDone: stories.filter((s) => s.done).length,
    challengesDone: challenges.filter((c) => c.done).length,
    reviewsDone: rd.reviews.count,
    stars: stories.reduce((a, s) => a + (s.bestStars || 0), 0) + challenges.reduce((a, c) => a + (c.bestStars || 0), 0),
    learnedSigns: Object.values(rd.signs).filter((s) => s.learned).length,
    bestStreak: profile?.streak?.best ?? 0,
  };
}

/** Điểm thành thạo 0..1 dựa trên luyện tập + ghi nhớ. null = chưa có dữ liệu. */
export function mastery(rec) {
  if (!rec) return null;
  const practice = rec.passes + rec.fails;
  const quiz = rec.quizRight + rec.quizWrong;
  if (!practice && !quiz) return null;
  const p = practice ? rec.passes / practice : null;
  const q = quiz ? rec.quizRight / quiz : null;
  if (p === null) return q;
  if (q === null) return p;
  return p * 0.5 + q * 0.5;
}

export function weakSigns(region, limit = 8) {
  const rd = region ?? emptyRegion();
  return Object.entries(rd.signs ?? {})
    .filter(([id, rec]) => rec && getSign(id))
    .map(([id, rec]) => ({ id, rec, m: mastery(rec), errors: (rec.fails || 0) + (rec.quizWrong || 0) }))
    .filter((x) => x.m !== null && x.errors > 0 && x.m < 0.75)
    .sort((a, b) => a.m - b.m || b.errors - a.errors)
    .slice(0, limit);
}

/** Chọn ký hiệu cho Story Review: tăng tần suất ký hiệu yếu, giảm ký hiệu đã thành thạo. */
export function pickReviewSigns(region, count, signIds) {
  const { weakWeight, masteredWeight, newWeight } = LEARNING_CONFIG.review;
  const bag = signIds.map((id) => {
    const m = mastery(region.signs[id]);
    const w = m === null ? newWeight : m < 0.75 ? weakWeight : masteredWeight;
    return { id, w };
  });
  const picked = [];
  while (picked.length < count && bag.length) {
    const total = bag.reduce((a, b) => a + b.w, 0);
    let r = Math.random() * total;
    const idx = bag.findIndex((b) => (r -= b.w) <= 0);
    picked.push(bag.splice(idx < 0 ? 0 : idx, 1)[0].id);
  }
  return picked;
}

/** Nhiệm vụ hằng ngày thay đổi theo tiến độ. */
export function dailyQuests(profile, region) {
  const hasWeak = weakSigns(region, 1).length > 0;
  const learned = summary(profile, region).learnedSigns;
  const q = [
    { id: 'micro', title: 'Học 1 Micro Story', target: 1, xp: 20 },
    { id: 'camera', title: 'Hoàn thành 1 nhiệm vụ camera', target: 1, xp: 15 },
  ];
  if (learned >= 3) q.push({ id: 'review3', title: 'Ôn tập 3 ký hiệu cũ', target: 3, xp: 15 });
  else q.push({ id: 'stars', title: 'Đạt 3 sao ở một câu chuyện', target: 1, xp: 20 });
  if (hasWeak) q.push({ id: 'retry', title: 'Thực hiện lại 1 ký hiệu từng mắc lỗi', target: 1, xp: 20 });
  return q;
}

export function nextStoryFor(profile, region) {
  for (const t of THEMES) {
    for (const s of storiesOfTheme(t.id)) {
      const st = storyStatus(profile, region, s);
      if (st.status === 'in-progress' || st.status === 'unlocked') return s;
    }
    const c = challengeOfTheme(t.id);
    if (c && challengeStatus(profile, region, c).status === 'unlocked') return null;
  }
  return null;
}

export const normalizeVi = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
