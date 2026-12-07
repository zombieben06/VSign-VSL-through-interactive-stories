import { DICTIONARY_TOPICS, variantsFor } from '../data/sign-sources.js';
import { MICRO_STORIES } from '../data/stories.js';
import { VSL_VOCABULARY } from '../data/vocabulary.js';
import { canStudySign, mastery, planOf } from './progress.js';

const TYPES = ['video', 'truefalse', 'pickvideo', 'situation'];
export const QUIZ_COUNTS = [5, 10, 15, 20];

export function allowedQuizCounts(profile) {
  return profile.settings?.devUnlockAll
    ? QUIZ_COUNTS
    : QUIZ_COUNTS.filter((count) => count <= planOf(profile).quizMaxQuestions);
}

export const canStartQuiz = (words) => words.length > 0;

export function quizWords(profile) {
  return VSL_VOCABULARY.filter((word) => {
    const video = variantsFor(word.id, profile.region).video;
    return video?.type === 'mp4' && video.quizSafe !== false && canStudySign(profile, word.id);
  });
}

export function studiedSignIds(region) {
  const studied = new Set(Object.entries(region.signs).filter(([, rec]) => rec?.learned).map(([id]) => id));
  for (const story of MICRO_STORIES) {
    if (region.stories[story.id]?.done) story.signs.forEach((id) => studied.add(id));
  }
  return studied;
}

export function quizTopics(profile, region) {
  const available = quizWords(profile);
  const practiced = available.filter((word) => region.signs[word.id]?.learned);
  const studied = studiedSignIds(region);
  const known = available.filter((word) => studied.has(word.id));
  const unlockAll = profile.settings?.devUnlockAll;
  const weak = known.filter((word) => {
    const score = mastery(region.signs[word.id]);
    return score !== null && score < 0.75;
  });
  const topic = (id, label, words, sample = available) => {
    const preview = Boolean(unlockAll && !words.length);
    return { id, label, words: preview ? sample : words, preview };
  };
  return {
    available,
    studied,
    topics: [
      topic('all', 'Tất cả chủ đề', known),
      ...DICTIONARY_TOPICS.map(({ id, title }) => topic(id, title, known.filter((word) => word.topic === id), available.filter((word) => word.topic === id))),
      topic('learned', 'Từ đã luyện', practiced, known.length ? known : available),
      topic('weak', 'Từ cần ôn', weak, known.length ? known : available),
    ],
  };
}

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function repeatShuffled(items, count) {
  if (!items.length) return [];
  const result = [];
  while (result.length < count) {
    const deck = shuffle(items);
    if (deck.length > 1 && deck[0] === result.at(-1)) [deck[0], deck[1]] = [deck[1], deck[0]];
    result.push(...deck.slice(0, count - result.length));
  }
  return result;
}

export function distractorsFor(sign, candidates, { region, studied = new Set(), count = 3, random = Math.random } = {}) {
  const seenWords = new Set([sign.word]);
  const seenVideos = new Set([variantsFor(sign.id, region).video?.url]);
  const ranked = shuffle(candidates, random).sort((a, b) => {
    const priority = (word) => Number(studied.has(word.id)) * 2 + Number(word.topic !== sign.topic);
    return priority(a) - priority(b);
  });
  const options = [];
  for (const word of ranked) {
    if (options.length >= count) break;
    const url = variantsFor(word.id, region).video?.url;
    if (word.id === sign.id || !url || seenWords.has(word.word) || seenVideos.has(url)) continue;
    options.push(word.id);
    seenWords.add(word.word);
    seenVideos.add(url);
  }
  return options;
}

export function buildQuestions({ pool, count, distractorPool, studied, region }) {
  const types = repeatShuffled(TYPES, count);
  return repeatShuffled(pool, count).map((sign, index) => {
    const type = types[index];
    const id = index + 1;
    const distractors = distractorsFor(sign, distractorPool, { studied, region });
    if (type === 'truefalse') {
      const truth = !distractors.length || Math.random() < 0.5;
      return { id, signId: sign.id, type, shown: truth ? sign.id : distractors[0], truth, options: ['yes', 'no'], answer: truth ? 'yes' : 'no' };
    }
    return { id, signId: sign.id, type, options: shuffle([sign.id, ...distractors]), answer: sign.id };
  });
}
