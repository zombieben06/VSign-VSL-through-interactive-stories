import { motion } from 'framer-motion';
import { ArrowRight, Crown, Lock, PartyPopper, Play, Star, Trophy, Zap, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Scene } from '../art/Scene';
import northBackdrop from '../assets/library/bac.webp';
import centralBackdrop from '../assets/library/trung.webp';
import southBackdrop from '../assets/library/nam.webp';
import { DailyQuests, StreakCard } from '../components/Quests';
import { ProgressBar, SectionTitle, Stars } from '../components/ui';
import { regionLabel } from '../data/config';
import { challengeOfTheme, REVIEW, storiesOfTheme } from '../data/stories';
import { THEMES } from '../data/themes';
import { challengeStatus, nextStoryFor, reviewStatus, storyStatus, themeAccess } from '../lib/progress';
import { useApp } from '../store/AppStore';
import './library.css';

// Tọa độ tâm mặt đá trên từng ảnh WebP, đo từ góc trên bên trái.
const REGION_BACKDROPS = {
  bac: { src: northBackdrop, height: 742, rockX: 1777, rockY: 629 },
  trung: { src: centralBackdrop, height: 747, rockX: 1795, rockY: 626 },
  nam: { src: southBackdrop, height: 738, rockX: 1754, rockY: 611 },
};
const BACKDROP_WIDTH = 2200;

export function themeProgress(profile, region, themeId) {
  const stories = storiesOfTheme(themeId);
  const challenge = challengeOfTheme(themeId);
  const done = stories.filter((s) => region.stories[s.id]?.done).length + (region.challenges[challenge.id]?.done ? 1 : 0);
  const stars = stories.reduce((a, s) => a + (region.stories[s.id]?.bestStars ?? 0), 0) + (region.challenges[challenge.id]?.bestStars ?? 0);
  return { done, total: stories.length + 1, stars, maxStars: (stories.length + 1) * 3 };
}

export default function Library() {
  const { profile, region, level } = useApp();
  const navigate = useNavigate();
  const next = nextStoryFor(profile, region);
  const nextStatus = next ? storyStatus(profile, region, next) : null;
  const backdrop = REGION_BACKDROPS[profile.region] ?? REGION_BACKDROPS.bac;
  const review = reviewStatus(profile, region);
  const hour = new Date().getHours();
  const greet = hour < 11 ? 'Chào buổi sáng' : hour < 18 ? 'Xin chào' : 'Chào buổi tối';

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-5xl bg-sky-50 ring-1 ring-ink/5">
        <div aria-hidden="true" className="library-banner-viewport pointer-events-none absolute inset-0"
          style={{ '--art-ratio': BACKDROP_WIDTH / backdrop.height, '--rock-x': backdrop.rockX / BACKDROP_WIDTH, '--rock-y': backdrop.rockY / backdrop.height }}>
          <div className="library-banner-art absolute">
            <img src={backdrop.src} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full select-none" />
            <div className="library-banner-mascot absolute z-[2]">
              <Mascot pose="present" mood="happy" equip={profile.equip} title="" className="relative block w-full" />
            </div>
          </div>
          <div className="library-banner-shade absolute inset-0 z-[1] bg-gradient-to-b from-white/95 via-white/65 to-transparent lg:bg-gradient-to-r lg:from-white/90 lg:via-white/50" />
        </div>
        <div className="library-banner-content relative z-10 px-6 pb-60 pt-6 sm:px-10 sm:pt-10 lg:min-h-[21rem] lg:pb-10 lg:pr-[30%]">
          <div className="min-w-0 max-w-xl">
            <p className="label">{regionLabel(profile.region)} · Cấp {level.level}</p>
            <h1 className="mt-1 text-[clamp(1.75rem,6vw,3rem)] font-extrabold leading-tight">
              {greet},<br /><span className="break-words">{profile.name}!</span>
            </h1>
            <p className="mt-2 text-ink-soft">Hôm nay mình cùng khám phá câu chuyện nào nhé?</p>
            <div className="mt-4 flex max-w-sm items-center gap-3"><ProgressBar value={level.pct} className="flex-1" color="bg-sun-400" track="bg-white/80" /><span className="text-xs font-bold text-ink-soft">{level.into}/{level.need} XP</span></div>
            {next ? (
              <button onClick={() => navigate(`/story/${next.id}`)} className="mt-6 flex w-full max-w-md items-center gap-2.5 rounded-4xl bg-white/95 p-3 text-left shadow-soft ring-1 ring-ink/5 transition hover:-translate-y-0.5 sm:gap-4 sm:pr-5">
                <span className="relative hidden h-14 w-14 shrink-0 overflow-hidden rounded-2xl min-[360px]:block sm:h-20 sm:w-24 sm:rounded-3xl"><Scene name={next.cover} className="absolute inset-0 h-full w-full" /></span>
                <span className="min-w-0 flex-1"><span className="label block whitespace-nowrap text-[10px] sm:text-xs">{nextStatus.status === 'in-progress' ? 'Đang học dở' : 'Câu chuyện tiếp theo'}</span><span className="block truncate font-display text-lg font-bold sm:text-xl">{next.title}</span><span className="block truncate text-sm text-ink-soft">{next.description}</span></span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white sm:h-12 sm:w-12"><Play size={20} className="ml-0.5 fill-white" /></span>
              </button>
            ) : (
              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-semibold"><Trophy size={18} className="text-sun-500" /> Bạn đã mở hết câu chuyện hiện có – thử Story Challenge nhé!</p>
            )}
          </div>
        </div>
      </section>
      <p className="mt-2 flex items-center gap-2 px-1 text-xs text-ink-mute"><ShieldCheck size={14} className="text-mint-600"/> AI chạy local từ mô hình đóng gói, không gửi hình ảnh camera lên máy chủ.</p>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <section>
          <SectionTitle eyebrow="Thư viện truyện" title="Khám phá thế giới truyện" />
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {THEMES.map((t, i) => <ThemeCard key={t.id} theme={t} index={i} />)}
          </div>

          <motion.button initial={{ y: 16, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} onClick={() => navigate('/review')}
            className="group relative mt-6 block w-full overflow-hidden rounded-5xl text-left ring-1 ring-ink/5">
            <Scene name="festival" className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-lilac-500/90 via-lilac-500/60 to-transparent" />
            <div className="relative flex min-h-[180px] items-center gap-6 p-6 text-white sm:p-8">
              <div className="max-w-md">
                <span className="chip bg-white/20 text-white"><PartyPopper size={14} /> Story Review · Cột mốc</span>
                <h3 className="mt-2 text-3xl font-bold">{REVIEW.title}</h3>
                <p className="mt-1 text-white/85">Ôn tập ký hiệu của nhiều chủ đề trong một bối cảnh mới.</p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-ink">
                  {review.status === 'locked' ? <><Lock size={16} /> {review.reason} ({review.done}/{review.need})</> : <><Play size={16} className="fill-ink" /> {review.status === 'done' ? 'Ôn tập lại' : 'Bắt đầu ôn tập'}</>}
                </p>
              </div>
            </div>
          </motion.button>
        </section>

        <aside className="space-y-4">
          <StreakCard />
          <DailyQuests />
          {profile.plan === 'free' && !profile.settings.devUnlockAll && (
            <div className="rounded-4xl bg-gradient-to-br from-sun-300 to-sun-400 p-5">
              <p className="flex items-center gap-2 font-display text-xl font-bold"><Crown size={20} /> Mở khóa toàn bộ truyện</p>
              <p className="mt-1 text-sm text-ink/80">Gói Pro mở {THEMES.length-4} chủ đề còn lại, thử thách đầy đủ và không giới hạn lượt camera.</p>
              <Link to="/pricing" className="btn mt-3 bg-ink px-4 py-2.5 text-sm text-white hover:bg-ink/90">Xem gói học <ArrowRight size={16} /></Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function ThemeCard({ theme, index }) {
  const { profile, region } = useApp();
  const navigate = useNavigate();
  const access = themeAccess(profile, theme.id);
  const p = themeProgress(profile, region, theme.id);
  const stories = storiesOfTheme(theme.id);
  const anyOpen = stories.some((s) => storyStatus(profile, region, s).status !== 'locked');
  const ch = challengeStatus(profile, region, challengeOfTheme(theme.id));
  return (
    <motion.button initial={{ y: 16, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: (index % 3) * 0.05 }}
      onClick={() => navigate(`/theme/${theme.id}`)} className={`card group overflow-hidden text-left transition hover:-translate-y-1 hover:shadow-lift ${access.ok ? '' : 'premium-locked'}`}>
      <div className="relative aspect-[16/10] overflow-hidden">
        <Scene name={theme.cover} className={`absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105 ${access.ok ? '' : 'premium-art'}`} />
        {!access.ok && <div className="premium-wash" />}
        <div className="absolute left-3 top-3 flex gap-2">
          {!access.ok ? <span className="chip bg-white/95 text-slate-700"><Crown size={13} /> PRO</span>
            : p.done === p.total ? <span className="chip bg-white/95 text-mint-600"><Star size={12} className="fill-sun-400 text-sun-500" /> {p.stars}/{p.maxStars}</span>
            : p.done > 0 ? <span className="chip bg-white/95 text-sky-700">{p.done}/{p.total} chương</span>
            : anyOpen ? <span className="chip bg-white/95 text-ink">Mới</span> : null}
          {ch.status === 'unlocked' && <span className="chip bg-coral-500 text-white">Thử thách mở!</span>}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xl font-bold">{theme.title}</h3>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition group-hover:scale-110" style={{ background: access.ok ? theme.accent : '#626F83' }}>{access.ok ? <ArrowRight size={18} /> : <Lock size={16} />}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{theme.blurb}</p>
        <div className="mt-3 flex items-center gap-3"><ProgressBar value={(p.done / p.total) * 100} className="h-1.5 flex-1" color="bg-mint-500" /><Stars value={Math.round((p.stars / p.maxStars) * 3)} size={14} /></div>
      </div>
    </motion.button>
  );
}
