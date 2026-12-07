import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LEARNING_CONFIG } from '../data/config';
import { DEFAULT_EQUIP, ITEM_BY_ID, SHOP_ITEMS, BADGES } from '../data/rewards';
import { emptyRegion, todayKey, dayDiff, levelInfo, planOf, summary, weakSigns } from '../lib/progress';
import { storage, hashPassword, uid } from '../lib/storage';
import { setHeroName } from '../lib/hero';
import { SIGN_BY_ID } from '../data/vocabulary';
import { STORY_BY_ID } from '../data/stories';

/**
 * Lớp dữ liệu prototype (localStorage). Mọi thay đổi đi qua `commit` → dễ thay bằng API backend sau này.
 * Khóa lưu: vsign.v1.accounts, vsign.v1.session, vsign.v1.user.<id>
 */
const Ctx = createContext(null);
const K = { accounts: 'vsign.v1.accounts', session: 'vsign.v1.session', user: (id) => `vsign.v1.user.${id}` };

const DEFAULT_SETTINGS = {
  narration: true, sfx: true, voiceRate: 1, reduceMotion: false, autoFullscreen: true,
  aiMode: 'local', cameraId: '', cameraConsent: false, devUnlockAll: false,
};

export const newProfile = (name, extra = {}) => ({
  version: 2,
  name,
  avatar: 0,
  region: 'bac',
  plan: 'free',
  billing: 'monthly',
  onboarded: false,
  xpTotal: 0,
  xpSpent: 0,
  owned: SHOP_ITEMS.filter((i) => i.owned).map((i) => i.id),
  equip: { ...DEFAULT_EQUIP },
  streak: { count: 0, best: 0, lastDay: null },
  activity: {},
  daily: { day: todayKey(), cameraTurns: 0, quests: {}, claimed: [] },
  regions: { bac: emptyRegion() },
  settings: { ...DEFAULT_SETTINGS },
  badges: [],
  createdAt: new Date().toISOString(),
  ...extra,
});

function migrate(p) {
  if (!p) return p;
  const out = { ...newProfile(p.name ?? 'Bạn nhỏ'), ...p };
  out.settings = { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) };
  // 4.0 mixed demo and real attempts. Keep learning history and XP but never
  // present ambiguous historical counters as validated CNN results.
  if((p.version ?? 1)<2){
    out.version=2;
    out.settings.aiMode='local';
    out.regions=Object.fromEntries(Object.entries(p.regions||{}).map(([rid,r])=>[rid,{...r,signs:Object.fromEntries(Object.entries(r.signs||{}).map(([id,s])=>[id,{...s,priorPractice:{attempts:s.attempts||0,passes:s.passes||0,fails:s.fails||0},attempts:0,passes:0,fails:0,failedCriteria:{}}]))}]));
  }
  delete out.settings.aiEndpoint;
  if(!['local','demo'].includes(out.settings.aiMode))out.settings.aiMode='local';
  out.equip = { ...DEFAULT_EQUIP, ...(p.equip ?? {}) };
  out.regions = out.regions && Object.keys(out.regions).length ? out.regions : { [out.region]: emptyRegion() };
  if (!out.regions[out.region]) out.regions[out.region] = emptyRegion();
  // Dọn dữ liệu của các mục từ/câu chuyện đã bỏ ở phiên bản mới (tránh lỗi khi hiển thị tiến độ cũ).
  out.regions = Object.fromEntries(Object.entries(out.regions).map(([rid, r]) => [rid, {
    ...emptyRegion(), ...r,
    signs: Object.fromEntries(Object.entries(r?.signs ?? {}).filter(([id, v]) => v && SIGN_BY_ID[id])),
    stories: Object.fromEntries(Object.entries(r?.stories ?? {}).filter(([id]) => STORY_BY_ID[id])),
  }]));
  if (out.daily?.day !== todayKey()) out.daily = { day: todayKey(), cameraTurns: 0, quests: {}, claimed: [] };
  return out;
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(() => storage.get(K.session, null));
  const [profile, setProfile] = useState(() => (session ? migrate(storage.get(K.user(session.userId), null)) : null));
  const [toasts, setToasts] = useState([]);
  const profileRef = useRef(profile);
  profileRef.current = profile;
  // Nhân vật chính mang tên người học – đặt trước khi các trang con render.
  setHeroName(profile?.name);

  useEffect(() => {
    if (session && profile) storage.set(K.user(session.userId), profile);
  }, [session, profile]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', !!profile?.settings?.reduceMotion);
  }, [profile?.settings?.reduceMotion]);

  // Ngày mới khi app đang mở.
  useEffect(() => {
    const t = setInterval(() => {
      const p = profileRef.current;
      if (p && p.daily?.day !== todayKey()) setProfile((cur) => migrate(cur));
    }, 60000);
    return () => clearInterval(t);
  }, []);

  const toast = useCallback((t) => {
    const id = uid();
    setToasts((list) => [...list.slice(-3), { id, ...t }]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), t.duration ?? 2800);
  }, []);
  const dismissToast = useCallback((id) => setToasts((l) => l.filter((x) => x.id !== id)), []);

  /** Cập nhật hồ sơ bất biến. fn nhận bản nháp đã sao chép sâu. */
  const commit = useCallback((fn) => {
    setProfile((cur) => {
      if (!cur) return cur;
      const draft = structuredClone(migrate(cur));
      fn(draft);
      // Huy hiệu mới (thuần – thông báo được phát trong useEffect bên dưới)
      const s = summary(draft, draft.regions[draft.region]);
      BADGES.forEach((b) => { if (!draft.badges.includes(b.id) && b.test(s)) draft.badges.push(b.id); });
      return draft;
    });
  }, []);

  const badgeRef = useRef(null);
  useEffect(() => {
    const list = profile?.badges ?? null;
    if (badgeRef.current && list) {
      list.filter((b) => !badgeRef.current.includes(b)).forEach((id) => {
        const b = BADGES.find((x) => x.id === id);
        if (b) toast({ kind: 'badge', title: `Huy hiệu mới: ${b.name}`, body: b.desc, duration: 3600 });
      });
    }
    badgeRef.current = list;
  }, [profile?.badges, toast]);

  const region = profile ? profile.regions[profile.region] ?? emptyRegion() : null;

  // ---------- Auth ----------
  const startSession = useCallback((userId, prof, guest = false) => {
    const s = { userId, guest };
    storage.set(K.session, s);
    storage.set(K.user(userId), prof);
    setSession(s);
    setProfile(migrate(prof));
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    const accounts = storage.get(K.accounts, []);
    const mail = email.trim().toLowerCase();
    if (accounts.some((a) => a.email === mail)) throw new Error('Email này đã có tài khoản. Hãy đăng nhập.');
    const salt = uid();
    const account = { id: uid(), email: mail, name: name.trim(), salt, hash: await hashPassword(password, salt), createdAt: Date.now() };
    storage.set(K.accounts, [...accounts, account]);
    startSession(account.id, newProfile(account.name, { email: mail }));
  }, [startSession]);

  const login = useCallback(async ({ email, password }) => {
    const accounts = storage.get(K.accounts, []);
    const acc = accounts.find((a) => a.email === email.trim().toLowerCase());
    if (!acc || (await hashPassword(password, acc.salt)) !== acc.hash) throw new Error('Email hoặc mật khẩu chưa đúng.');
    const prof = storage.get(K.user(acc.id), null) ?? newProfile(acc.name, { email: acc.email, onboarded: true });
    startSession(acc.id, prof);
  }, [startSession]);

  const loginGuest = useCallback(() => {
    const id = 'guest';
    const prof = storage.get(K.user(id), null) ?? newProfile('Bạn trải nghiệm', { guest: true });
    startSession(id, prof, true);
  }, [startSession]);

  const logout = useCallback(() => {
    storage.remove(K.session);
    setSession(null);
    setProfile(null);
  }, []);

  const deleteLocalData = useCallback(() => {
    if (!session) return;
    storage.remove(K.user(session.userId));
    if (!session.guest) storage.set(K.accounts, storage.get(K.accounts, []).filter((a) => a.id !== session.userId));
    logout();
  }, [session, logout]);

  // ---------- Gamification helpers (chạy bên trong commit) ----------
  const bumpQuest = (d, id, n = 1) => { d.daily.quests[id] = (d.daily.quests[id] ?? 0) + n; };
  const markStudy = (d) => {
    const today = todayKey();
    d.activity[today] = (d.activity[today] ?? 0) + 1;
    if (d.streak.lastDay === today) return 0;
    const gap = d.streak.lastDay ? dayDiff(d.streak.lastDay, today) : null;
    d.streak.count = gap === 1 ? d.streak.count + 1 : 1;
    d.streak.best = Math.max(d.streak.best, d.streak.count);
    d.streak.lastDay = today;
    d.xpTotal += LEARNING_CONFIG.rewards.dailyStudyXP;
    return LEARNING_CONFIG.rewards.dailyStudyXP;
  };
  const signRec = (d, id) => {
    const r = d.regions[d.region];
    r.signs[id] ??= { attempts: 0, passes: 0, fails: 0, quizRight: 0, quizWrong: 0, learned: false, lastSeen: null, failedCriteria: {}, demoAttempts:0,selfAttempts:0 };
    return r.signs[id];
  };

  // ---------- Actions ----------
  const actions = useMemo(() => ({
    commit,
    toast,
    updateProfile: (patch) => commit((d) => Object.assign(d, patch)),
    updateSettings: (patch) => commit((d) => Object.assign(d.settings, patch)),
    setRegion: (regionId) => commit((d) => { d.region = regionId; d.regions[regionId] ??= emptyRegion(); }),
    setPlan: (plan, billing = 'monthly') => commit((d) => {
      d.plan = plan; d.billing = billing;
      if (plan !== 'promax') { /* giữ dữ liệu các miền khác nhưng chỉ học miền hiện tại */ }
    }),

    /** Lưu vị trí cảnh đang học để tiếp tục sau. */
    saveStoryPosition: (storyId, scene, partial = {}) => commit((d) => {
      const r = d.regions[d.region];
      r.stories[storyId] = { ...(r.stories[storyId] ?? {}), scene, partial };
    }),

    /** Một lượt luyện camera (dùng cho giới hạn gói Free). Trả về false nếu hết lượt. */
    consumeCameraTurn: () => {
      const p = profileRef.current;
      const limit = planOf(p).dailyCameraTurns;
      if (p.daily.day === todayKey() && p.daily.cameraTurns >= limit) return false;
      commit((d) => { d.daily.cameraTurns += 1; });
      return true;
    },

    /** Kết quả một lần đánh giá (Demo hoặc AI thật). */
    recordPracticeAttempt: (signId, { passed, failed = [], source='self' }) => commit((d) => {
      const s = signRec(d, signId);
      if(source==='ai'){
        s.attempts += 1;
        if (passed) s.passes += 1; else { s.fails += 1; failed.forEach((c) => { s.failedCriteria[c] = (s.failedCriteria[c] ?? 0) + 1; }); }
      }else if(source==='demo')s.demoAttempts=(s.demoAttempts||0)+1;
      else s.selfAttempts=(s.selfAttempts||0)+1;
      s.lastPracticeMode=source;
      s.lastSeen = Date.now();
    }),

    /** Hoàn thành ký hiệu (đạt điều kiện hoàn thành bài luyện). */
    completeSignPractice: (signId, { wasWeak = false, source='self' } = {}) => {
      commit((d) => {
        const s = signRec(d, signId);
        const first = !s.learned;
        s.learned = true;
        s.lastPracticeMode=source;
        if(source==='ai')s.aiCompleted=(s.aiCompleted||0)+1;
        bumpQuest(d, 'camera');
        if (wasWeak) bumpQuest(d, 'retry');
        if (first) d.xpTotal += LEARNING_CONFIG.rewards.signXP;
        markStudy(d);
      });
    },

    recordQuiz: (signId, correct, { review = false } = {}) => commit((d) => {
      const s = signRec(d, signId);
      if (correct) s.quizRight += 1; else s.quizWrong += 1;
      s.lastSeen = Date.now();
      if (review && s.learned) bumpQuest(d, 'review3');
    }),

    completeMicroStory: (story, { stars, results }) => {
      const p = profileRef.current;
      const prev = p.regions[p.region]?.stories[story.id];
      const firstTime = !prev?.done;
      const prevStars = prev?.bestStars ?? 0;
      const xp = (firstTime ? LEARNING_CONFIG.rewards.microStoryXP : 5) + Math.max(0, stars - prevStars) * LEARNING_CONFIG.rewards.starXP;
      const item = firstTime && story.reward?.item && !p.owned.includes(story.reward.item) ? story.reward.item : null;
      commit((d) => {
        const r = d.regions[d.region];
        r.stories[story.id] = { done: true, scene: 0, partial: {}, bestStars: Math.max(prevStars, stars), lastStars: stars, results, completedAt: Date.now(), plays: (prev?.plays ?? 0) + 1 };
        d.xpTotal += xp;
        if (item) d.owned.push(item);
        bumpQuest(d, 'micro');
        if (stars === 3) bumpQuest(d, 'stars');
        markStudy(d);
      });
      return { xp, item: item ? ITEM_BY_ID[item] : null };
    },

    completeChallenge: (challenge, { stars, correct, total }) => {
      const p = profileRef.current;
      const prev = p.regions[p.region]?.challenges[challenge.id];
      const passed = correct / total >= LEARNING_CONFIG.stars.challengePassRatio;
      const xp = passed ? (prev?.done ? 10 : LEARNING_CONFIG.rewards.challengeXP) + Math.max(0, stars - (prev?.bestStars ?? 0)) * LEARNING_CONFIG.rewards.starXP : 5;
      commit((d) => {
        const r = d.regions[d.region];
        r.challenges[challenge.id] = { done: !!(prev?.done || passed), bestStars: Math.max(prev?.bestStars ?? 0, passed ? stars : 0), lastScore: correct / total, plays: (prev?.plays ?? 0) + 1, at: Date.now() };
        d.xpTotal += xp;
        if (stars === 3) bumpQuest(d, 'stars');
        markStudy(d);
      });
      return { xp, passed };
    },

    completeReview: ({ correct, total }) => {
      const xp = LEARNING_CONFIG.rewards.reviewXP + Math.round((correct / Math.max(1, total)) * 20);
      commit((d) => {
        const r = d.regions[d.region];
        r.reviews = { count: r.reviews.count + 1, last: { correct, total, at: Date.now() } };
        d.xpTotal += xp;
        markStudy(d);
      });
      return { xp };
    },

    /** Bài kiểm tra tự chọn (mục Kiểm tra): lưu lịch sử 20 lượt gần nhất và cộng XP thưởng. */
    completeTest: ({ topic, topicLabel, seconds, count, correct, total, xp, durationMs, answers }) => {
      commit((d) => {
        d.tests = Array.isArray(d.tests) ? d.tests : [];
        d.tests.unshift({ id: uid(), at: Date.now(), topic, topicLabel, seconds, count, correct, total, xp, durationMs, region: d.region });
        d.tests = d.tests.slice(0, 20);
        d.xpTotal += xp;
        for (const a of answers || []) {
          if (a.skipped || a.preview) continue;
          const r = signRec(d, a.signId);
          if (a.correct) r.quizRight += 1; else r.quizWrong += 1;
          r.lastSeen = Date.now();
        }
        markStudy(d);
      });
      return { xp };
    },

    rewardGameMatch: () => commit((d) => { d.xpTotal += LEARNING_CONFIG.rewards.gameMatchXP; }),

    claimQuest: (quest) => commit((d) => {
      if (d.daily.claimed.includes(quest.id)) return;
      d.daily.claimed.push(quest.id);
      d.xpTotal += quest.xp;
    }),

    buyItem: (itemId) => {
      const p = profileRef.current;
      const item = ITEM_BY_ID[itemId];
      const available = p.xpTotal - p.xpSpent;
      if (!item || p.owned.includes(itemId)) return { ok: false, error: 'Bạn đã có vật phẩm này.' };
      if (available < item.price) return { ok: false, error: `Cần thêm ${item.price - available} XP.` };
      commit((d) => { d.xpSpent += item.price; d.owned.push(itemId); d.equip[item.slot] = itemId; });
      return { ok: true };
    },
    equip: (itemId) => commit((d) => {
      const item = ITEM_BY_ID[itemId];
      if (!item || !d.owned.includes(itemId)) return;
      d.equip[item.slot] = d.equip[item.slot] === itemId && item.slot !== 'outfit' && item.slot !== 'backdrop' ? null : itemId;
    }),

    resetProgress: () => commit((d) => {
      d.regions = { [d.region]: emptyRegion() };
      d.xpTotal = 0; d.xpSpent = 0; d.badges = []; d.tests = [];
      d.streak = { count: 0, best: 0, lastDay: null }; d.activity = {};
      d.daily = { day: todayKey(), cameraTurns: 0, quests: {}, claimed: [] };
      d.owned = SHOP_ITEMS.filter((i) => i.owned).map((i) => i.id); d.equip = { ...DEFAULT_EQUIP };
    }),
    exportData: () => JSON.stringify(profileRef.current, null, 2),
    importData: (json) => {
      const data = JSON.parse(json);
      if (!data || data.version !== 1 || typeof data.regions !== 'object') throw new Error('Tệp sao lưu không hợp lệ.');
      setProfile(migrate(data));
    },
  }), [commit, toast]);

  const value = useMemo(() => {
    const lvl = profile ? levelInfo(profile.xpTotal) : null;
    return {
      session, profile, region, toasts, dismissToast,
      register, login, loginGuest, logout, deleteLocalData,
      level: lvl,
      xpAvailable: profile ? profile.xpTotal - profile.xpSpent : 0,
      weak: profile ? weakSigns(region) : [],
      stats: profile ? summary(profile, region) : null,
      ...actions,
    };
  }, [session, profile, region, toasts, dismissToast, register, login, loginGuest, logout, deleteLocalData, actions]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
};
