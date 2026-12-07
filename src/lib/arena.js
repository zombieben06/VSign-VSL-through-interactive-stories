import { variantsFor } from '../data/sign-sources.js';
import { distractorsFor, quizWords, shuffle } from './quiz.js';

export const MATCH_PAIRS = 8;
export const RACE_LENGTH = 10;
export const RACE_SECONDS = 16;
export const BOT_LEVELS = {
  easy: { label: 'Dễ', accuracy: 0.52, min: 2400, max: 4300 },
  medium: { label: 'Vừa', accuracy: 0.74, min: 1700, max: 3500 },
  hard: { label: 'Khó', accuracy: 0.9, min: 1000, max: 2700 },
};

const SENTENCES = [
  { id: 'school', text: 'Vào buổi sáng, bạn đến trường.', signs: ['buoi-sang', 'ban', 'di-hoc'] },
  { id: 'family', text: 'Bố mẹ đang dùng bữa.', signs: ['bo', 'me', 'an-uong'] },
  { id: 'help', text: 'Bạn giúp mẹ một tay.', signs: ['ban', 'giup-do', 'me'] },
  { id: 'greet', text: 'Buổi sáng, bạn chào cô giáo.', signs: ['buoi-sang', 'ban', 'xin-chao', 'co-giao'] },
  { id: 'sorry', text: 'Bạn nói lời xin lỗi với cô giáo.', signs: ['ban', 'xin-loi', 'co-giao'] },
  { id: 'bye', text: 'Cô giáo chào tạm biệt bạn.', signs: ['co-giao', 'tam-biet', 'ban'] },
  { id: 'dinner', text: 'Buổi tối, bố dùng bữa.', signs: ['buoi-toi', 'bo', 'an-uong'] },
];

const REGION_PREFIX = { bac: 'B', trung: 'T', nam: 'N' };
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function normalizeRoom(value) {
  const code = String(value ?? '').trim().toUpperCase();
  return /^[BTN][A-HJ-NP-Z2-9]{5}$/.test(code) ? code : '';
}

export function newRoom(region) {
  return (REGION_PREFIX[region] ?? 'B') + Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('');
}

export function roomRegion(code) {
  return { B: 'bac', T: 'trung', N: 'nam' }[code[0]] ?? 'bac';
}

export function uniqueGameWords(words, region) {
  const labels = new Set();
  const clips = new Set();
  return words.filter((word) => {
    const url = variantsFor(word.id, region).video?.url;
    if (!url || labels.has(word.word) || clips.has(url)) return false;
    labels.add(word.word);
    clips.add(url);
    return true;
  });
}

export function makeMatch(words, region, studied) {
  const priority = shuffle(words).sort((a, b) => Number(studied.has(b.id)) - Number(studied.has(a.id)));
  const selected = uniqueGameWords(priority, region).slice(0, MATCH_PAIRS);
  if (selected.length < MATCH_PAIRS) return [];
  return shuffle(selected.flatMap((word) => ['word', 'video'].map((kind) => ({ id: kind + ':' + word.id, signId: word.id, kind }))));
}

export function makeSentences(words, region) {
  const allowed = new Set(words.map((word) => word.id));
  return shuffle(SENTENCES.filter(({ signs }) => {
    if (!signs.every((id) => allowed.has(id))) return false;
    return new Set(signs.map((id) => variantsFor(id, region).video?.url)).size === signs.length;
  })).slice(0, 5).map((entry, index) => {
    const pieces = shuffle(entry.signs);
    if (pieces.every((id, position) => id === entry.signs[position])) pieces.push(pieces.shift());
    return { ...entry, mode: index % 2 === 0 ? 'order-video' : 'order-word', pieces };
  });
}

function seededRandom(key) {
  let state = 2166136261;
  for (const ch of key) state = Math.imul(state ^ ch.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function makeRace(words, region, seed) {
  const random = seed ? seededRandom(seed) : Math.random;
  return uniqueGameWords(shuffle(words, random), region).slice(0, RACE_LENGTH).map((word, index) => ({
    id: index + 1,
    signId: word.id,
    type: index % 2 === 0 ? 'recognize' : 'video',
    options: shuffle([word.id, ...distractorsFor(word, words, { region, random })], random),
  }));
}

export function roomRace(code, raceId = '') {
  const region = roomRegion(code);
  return makeRace(quizWords({ plan: 'free', region }), region, code + raceId);
}

export function makeBot(level) {
  const { accuracy, min, max } = BOT_LEVELS[level];
  return Array.from({ length: RACE_LENGTH }, () => ({
    correct: Math.random() < accuracy,
    elapsed: Math.round(min + Math.random() * (max - min)),
  }));
}

export function raceTotals(answers) {
  return answers.reduce((total, item) => ({
    correct: total.correct + Number(item.correct),
    elapsed: total.elapsed + item.elapsed,
    answered: total.answered + 1,
  }), { correct: 0, elapsed: 0, answered: 0 });
}

export function compareRacers(player, opponent) {
  return Math.sign((player.correct - opponent.correct) || (opponent.elapsed - player.elapsed));
}
