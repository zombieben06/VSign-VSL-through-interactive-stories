import { Award, BookOpen, Camera, Flame, Lock, Sparkles, Star, Target, TrendingDown } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CameraPractice } from '../components/CameraPractice';
import { DailyQuests, StreakCard } from '../components/Quests';
import { ProgressBar, SectionTitle, Stars } from '../components/ui';
import { regionLabel } from '../data/config';
import { BADGES } from '../data/rewards';
import { THEMES } from '../data/themes';
import { CRITERIA, getSign } from '../data/vocabulary';
import { mastery, todayKey } from '../lib/progress';
import { useApp } from '../store/AppStore';
import { themeProgress } from './Library';

export function StatGrid() {
  const { profile, stats, level } = useApp();
  const items = [
    { icon: Sparkles, label: 'Tổng XP', value: profile.xpTotal, sub: `Cấp ${level.level}`, c: 'bg-sun-100 text-sun-500' },
    { icon: Star, label: 'Sao', value: stats.stars, sub: 'từ truyện & thử thách', c: 'bg-sun-100 text-sun-500' },
    { icon: Flame, label: 'Chuỗi ngày', value: profile.streak.count, sub: `Kỷ lục ${profile.streak.best} ngày`, c: 'bg-coral-100 text-coral-500' },
    { icon: BookOpen, label: 'Micro Story', value: stats.microDone, sub: `${stats.challengesDone} thử thách · ${stats.reviewsDone} ôn tập`, c: 'bg-sky-100 text-sky-600' },
    { icon: Target, label: 'Ký hiệu đã học', value: stats.learnedSigns, sub: regionLabel(profile.region), c: 'bg-mint-100 text-mint-600' },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {items.map(({ icon: I, label, value, sub, c }) => (
        <div key={label} className="card p-4">
          <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${c}`}><I size={20} /></span>
          <p className="mt-3 font-display text-3xl font-bold leading-none">{value}</p>
          <p className="mt-1 text-sm font-semibold">{label}</p>
          <p className="text-xs text-ink-mute">{sub}</p>
        </div>
      ))}
    </div>
  );
}

export function WeakSigns({ limit = 8 }) {
  const { weak, region } = useApp();
  const [practice, setPractice] = useState(null);
  const criteriaCount = {};
  Object.values(region.signs).forEach((s) => Object.entries(s.failedCriteria ?? {}).forEach(([k, v]) => { criteriaCount[k] = (criteriaCount[k] ?? 0) + v; }));
  const top = Object.entries(criteriaCount).sort((a, b) => b[1] - a[1])[0];
  return (
    <div className="card p-5">
      <h3 className="flex items-center gap-2 text-xl font-bold"><TrendingDown size={20} className="text-coral-500" /> Ký hiệu cần cải thiện</h3>
      {top && <p className="mt-1 text-sm text-ink-soft">Lỗi luyện tập thường gặp: <b>{CRITERIA.find((c) => c.id === top[0])?.label}</b> ({top[1]} lần)</p>}
      {weak.length === 0 ? (
        <p className="mt-3 rounded-2xl bg-mint-100 px-4 py-3 text-sm text-mint-600">Chưa có ký hiệu nào cần lo – hãy tiếp tục học để VSign hiểu bạn hơn.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {weak.slice(0, limit).map((w) => (
            <li key={w.id} className="flex items-center gap-3">
              <span className="w-28 shrink-0 truncate font-semibold">{getSign(w.id).word}</span>
              <div className="flex-1"><ProgressBar value={(mastery(w.rec) ?? 0) * 100} className="h-2" color="bg-coral-500" /><p className="mt-0.5 text-[11px] text-ink-mute">{w.rec.passes} đạt · {w.rec.fails} chưa đạt · {w.rec.quizWrong} câu nhớ sai</p></div>
              <button className="chip bg-sky-100 px-3 py-1.5 text-sky-700" onClick={() => setPractice(w.id)}><Camera size={14} /> Luyện lại</button>
            </li>
          ))}
        </ul>
      )}
      <CameraPractice open={!!practice} signId={practice} wasWeak onClose={() => setPractice(null)} onComplete={() => setPractice(null)} title="Luyện lại ký hiệu" />
    </div>
  );
}

export default function Progress() {
  const { profile, region } = useApp();
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const key = todayKey(d);
    return { key, n: profile.activity[key] ?? 0, label: `${d.getDate()}/${d.getMonth() + 1}` };
  });
  const max = Math.max(3, ...days.map((d) => d.n));
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <SectionTitle eyebrow="Learning Progress" title="Hành trình của bạn" action={<Link to="/library" className="btn-soft">Tiếp tục học</Link>} />
      <StatGrid />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="text-xl font-bold">Hoạt động 14 ngày</h3>
            <div className="mt-4 flex h-40 items-end gap-1.5" role="img" aria-label="Biểu đồ số hoạt động học mỗi ngày">
              {days.map((d) => (
                <div key={d.key} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <div className={`w-full rounded-t-lg ${d.n ? 'bg-sky-400' : 'bg-ink/5'}`} style={{ height: `${Math.max(6, (d.n / max) * 128)}px` }} title={`${d.label}: ${d.n} hoạt động`} />
                  <span className="text-[10px] font-semibold text-ink-mute">{d.label.split('/')[0]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <h3 className="text-xl font-bold">Tiến độ theo chủ đề</h3>
            <ul className="mt-3 space-y-3">
              {THEMES.map((t) => {
                const p = themeProgress(profile, region, t.id);
                return (
                  <li key={t.id}>
                    <Link to={`/theme/${t.id}`} className="flex items-center gap-3 rounded-2xl p-1 hover:bg-lilac-50">
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: t.accent }} />
                      <span className="w-40 shrink-0 truncate font-semibold">{t.title}</span>
                      <ProgressBar value={(p.done / p.total) * 100} className="flex-1" color="bg-mint-500" />
                      <span className="w-12 text-right text-sm font-semibold text-ink-soft">{p.done}/{p.total}</span>
                      <Stars value={Math.round((p.stars / p.maxStars) * 3)} size={14} className="hidden sm:inline-flex" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <WeakSigns />
        </div>
        <aside className="space-y-4">
          <StreakCard />
          <DailyQuests />
          <div className="card p-5">
            <h3 className="flex items-center gap-2 text-xl font-bold"><Award size={20} className="text-sun-500" /> Huy hiệu</h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {BADGES.map((b) => {
                const has = profile.badges.includes(b.id);
                return (
                  <div key={b.id} className={`rounded-3xl p-2 text-center ${has ? 'bg-sun-100' : 'bg-ink/5'}`} title={b.desc}>
                    <span className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full ${has ? 'bg-sun-400 text-ink' : 'bg-white text-ink-mute'}`}>{has ? <Award size={22} /> : <Lock size={16} />}</span>
                    <p className={`mt-1 text-[11px] font-semibold leading-tight ${has ? '' : 'text-ink-mute'}`}>{b.name}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
