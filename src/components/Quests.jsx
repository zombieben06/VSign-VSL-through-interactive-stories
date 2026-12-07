import { motion } from 'framer-motion';
import { Check, Flame, Gift, Target } from 'lucide-react';
import { dailyQuests } from '../lib/progress';
import { playSfx } from '../lib/sound';
import { useApp } from '../store/AppStore';
import { ProgressBar } from './ui';

export function DailyQuests({ className = '' }) {
  const { profile, region, claimQuest, toast } = useApp();
  const quests = dailyQuests(profile, region);
  return (
    <div className={`card p-5 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <h3 className="inline-flex items-center gap-2 whitespace-nowrap text-lg font-bold"><Target size={20} className="shrink-0 text-coral-500" /> Nhiệm vụ hôm nay</h3>
        <span className="whitespace-nowrap text-xs font-semibold text-ink-mute">Làm mới lúc 0:00</span>
      </div>
      <ul className="mt-3 space-y-3">
        {quests.map((q) => {
          const v = Math.min(q.target, profile.daily.quests[q.id] ?? 0);
          const complete = v >= q.target;
          const claimed = profile.daily.claimed.includes(q.id);
          return (
            <li key={q.id} className="flex items-center gap-3">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${claimed ? 'bg-mint-100 text-mint-600' : complete ? 'bg-sun-100 text-sun-500' : 'bg-lilac-100 text-lilac-500'}`}>
                {claimed ? <Check size={20} /> : <Gift size={18} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${claimed ? 'text-ink-mute line-through' : ''}`}>{q.title}</p>
                <div className="mt-1 flex items-center gap-2"><ProgressBar value={(v / q.target) * 100} className="h-1.5 flex-1" color={complete ? 'bg-mint-500' : 'bg-sky-400'} /><span className="text-xs font-semibold text-ink-soft">{v}/{q.target}</span></div>
              </div>
              {complete && !claimed ? (
                <motion.button initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="btn-sun px-3 py-1.5 text-sm" onClick={() => { claimQuest(q); playSfx(profile.settings.sfx, 'correct'); toast({ title: `+${q.xp} XP`, body: q.title }); }}>Nhận</motion.button>
              ) : (
                <span className="text-xs font-bold text-ink-mute">+{q.xp} XP</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function StreakCard({ className = '' }) {
  const { profile } = useApp();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { key, label: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()], active: !!profile.activity[key] };
  });
  const n = profile.streak.count;
  const today = days[6].active;
  return (
    <div className={`card p-5 ${className}`}>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-100"><Flame size={26} className={n ? 'fill-coral-300 text-coral-500' : 'text-ink-mute'} /></span>
        <div><p className="font-display text-2xl font-bold leading-none">{n} ngày liên tiếp</p><p className="mt-1 text-sm text-ink-soft">{today ? 'Tuyệt! Hôm nay bạn đã học rồi.' : n ? 'Một câu chuyện ngắn là đủ để giữ chuỗi.' : 'Mỗi ngày một chút là đủ – không áp lực nhé.'}</p></div>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {days.map((d) => (
          <div key={d.key} className="text-center">
            <span className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${d.active ? 'bg-coral-500 text-white' : 'bg-ink/5 text-ink-mute'}`}>{d.active ? <Check size={14} /> : ''}</span>
            <span className="mt-1 block text-[11px] font-semibold text-ink-mute">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
