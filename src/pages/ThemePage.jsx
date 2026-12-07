import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Crown, Lock, PartyPopper, Play, RotateCcw, Swords,Zap } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Scene } from '../art/Scene';
import { LockBadge, ProgressBar, StatusChip, Stars } from '../components/ui';
import { LEARNING_CONFIG } from '../data/config';
import { challengeOfTheme, REVIEW, storiesOfTheme } from '../data/stories';
import { THEME_BY_ID } from '../data/themes';
import { getSign } from '../data/vocabulary';
import { challengeStatus, reviewStatus, storyStatus, themeAccess } from '../lib/progress';
import { enterFullscreen } from '../lib/fullscreen';
import { useApp } from '../store/AppStore';
import { themeProgress } from './Library';

export default function ThemePage() {
  const { themeId } = useParams();
  const theme = THEME_BY_ID[themeId];
  const { profile, region } = useApp();
  const navigate = useNavigate();
  if (!theme) return <Navigate to="/library" replace />;
  const stories = storiesOfTheme(theme.id);
  const challenge = challengeOfTheme(theme.id);
  const cs = challengeStatus(profile, region, challenge);
  const rs = reviewStatus(profile, region);
  const access = themeAccess(profile, theme.id);
  const p = themeProgress(profile, region, theme.id);
  const go = (path) => { if (profile.settings.autoFullscreen) enterFullscreen(); navigate(path); };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to="/library" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> Thư viện truyện</Link>
      <section className="relative isolate overflow-hidden rounded-5xl ring-1 ring-ink/5">
        <Scene name={theme.cover} className={`absolute inset-0 -z-10 h-full w-full ${access.ok ? '' : 'premium-art'}`} />
        {!access.ok && <div className="premium-wash -z-10" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-white via-white/70 to-white/0 sm:bg-gradient-to-r" />
        <div className="flex min-h-[260px] flex-col justify-end p-6 sm:p-10">
          <span className="chip w-fit bg-white/90" style={{ color: access.ok ? theme.accent : '#46546A' }}>{access.ok ? <><BookOpen size={14} /> Chủ đề</> : <><Lock size={14} /> PRO</>}</span>
          <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{theme.title}</h1>
          <p className="mt-1 max-w-lg text-ink-soft">{theme.blurb}</p>
          <div className="mt-4 flex max-w-md items-center gap-3"><ProgressBar value={(p.done / p.total) * 100} className="flex-1" color="bg-mint-500" track="bg-white" /><span className="text-sm font-semibold">{p.done}/{p.total} chương</span><Stars value={Math.round((p.stars / p.maxStars) * 3)} size={16} /></div>
        </div>
      </section>

      {!access.ok && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-4xl bg-sun-100 p-5">
          <p className="flex items-center gap-2 font-semibold"><Crown size={20} className="text-sun-500" /> Chủ đề này thuộc gói Pro. Bạn vẫn có thể xem trước các chương.</p>
          <Link to="/pricing" className="btn-sun px-4 py-2.5">Nâng cấp</Link>
        </div>
      )}

      <h2 className="mb-4 mt-8 text-2xl font-bold">Các chương</h2>
      <div className="space-y-4">
        {stories.map((s, i) => {
          const st = storyStatus(profile, region, s);
          const locked = st.status === 'locked';
          return (
            <motion.div key={s.id} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }}
              className={`card flex flex-col gap-4 overflow-hidden p-3 sm:flex-row sm:items-center ${st.premium ? 'premium-locked' : ''}`}>
              <button onClick={() => navigate(`/story/${s.id}`)} className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-3xl sm:w-56" aria-label={`Xem ${s.title}`}>
                <Scene name={s.cover} className={`absolute inset-0 h-full w-full ${st.premium ? 'premium-art' : locked ? 'grayscale-[.35]' : ''}`} />
                {st.premium && <div className="premium-wash" />}
                {locked && <LockBadge premium={st.premium} className="absolute left-3 top-3" />}
                <span className="chip absolute bottom-3 left-3 bg-white/95 text-ink">Chương {i + 1}</span>
              </button>
              <div className="min-w-0 flex-1 px-2 sm:px-0">
                <div className="flex flex-wrap items-center gap-2"><span className="chip bg-sky-100 text-sky-700">Micro Story</span>{s.aiSupported&&<span className="chip bg-mint-100 text-mint-600"><Zap size={13}/> AI local · Chuỗi ký tự</span>}<StatusChip status={st.status} stars={st.stars} /></div>
                <h3 className="mt-2 text-2xl font-bold">{s.title}</h3>
                <p className="text-sm text-ink-soft">{s.description}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{s.signs.map((id) => <span key={id} className="rounded-full bg-lilac-100 px-2.5 py-0.5 text-xs font-semibold text-lilac-500">{getSign(id).word}</span>)}</div>
                {locked && <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-mute"><Lock size={14} /> {st.reason}</p>}
              </div>
              <div className="flex shrink-0 gap-2 px-2 pb-2 sm:flex-col sm:px-3 sm:pb-0">
                {locked ? (
                  st.premium ? <Link to="/pricing" className="btn-sun flex-1 px-5">Nâng cấp</Link> : <button className="btn-ghost flex-1 px-5" onClick={() => navigate(`/story/${s.id}`)}>Xem trước</button>
                ) : (
                  <button className="btn-primary flex-1 px-6" onClick={() => go(`/play/${s.id}`)}>
                    {st.status === 'done' ? <><RotateCcw size={18} /> Học lại</> : st.status === 'in-progress' ? <><Play size={18} className="fill-white" /> Tiếp tục</> : <><Play size={18} className="fill-white" /> Bắt đầu</>}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}

        <Milestone
          kind="challenge" icon={Swords} color="from-coral-500 to-sun-400" title={challenge.title} scene={challenge.bg}
          desc={`${challenge.intro} Xem và đối chiếu video, chọn ký hiệu để ứng dụng rồi luyện theo mẫu.`}
          status={cs} onPlay={() => go(`/challenge/${challenge.id}`)}
        />
        <Milestone
          kind="review" icon={PartyPopper} color="from-lilac-500 to-sky-400" title={REVIEW.title} scene={REVIEW.bg}
          desc={`Đi qua ba gian để nhận diện, đối chiếu và ứng dụng ký hiệu. Mở sau ${LEARNING_CONFIG.review.requiredChallenges} Story Challenge (${rs.done}/${rs.need}).`}
          status={rs} onPlay={() => go('/review')}
        />
      </div>
    </div>
  );
}

function Milestone({ kind, icon: Icon, color, title, desc, status, onPlay, scene }) {
  const locked = status.status === 'locked';
  return (
    <div className={`relative overflow-hidden rounded-4xl bg-gradient-to-r p-[3px] ${status.premium ? 'from-slate-200 to-slate-300' : color}`}>
      <div className={`flex flex-col gap-4 rounded-[1.85rem] bg-white p-3 sm:flex-row sm:items-center ${status.premium ? 'premium-locked' : ''}`}>
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-3xl sm:w-56">
          <Scene name={scene} className={`absolute inset-0 h-full w-full ${status.premium ? 'premium-art' : locked ? 'grayscale-[.35]' : ''}`} />
          {status.premium ? <div className="premium-wash" /> : <span className={`absolute inset-0 bg-gradient-to-br ${color} opacity-30`} />}
          <span className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink"><Icon size={22} /></span>
        </div>
        <div className="min-w-0 flex-1 px-2 sm:px-0">
          <div className="flex flex-wrap items-center gap-2"><span className={`chip text-white ${kind === 'challenge' ? 'bg-coral-500' : 'bg-lilac-500'}`}>{kind === 'challenge' ? 'Story Challenge' : 'Story Review'}</span><StatusChip status={status.status} stars={status.stars} /></div>
          <h3 className="mt-2 text-2xl font-bold">{title}</h3>
          <p className="text-sm text-ink-soft">{desc}</p>
          {locked && <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-mute"><Lock size={14} /> {status.reason}</p>}
        </div>
        <div className="flex shrink-0 px-2 pb-2 sm:px-3 sm:pb-0">
          {locked ? (status.premium ? <Link to="/pricing" className="btn-sun w-full px-5">Nâng cấp</Link> : <button className="btn-ghost w-full px-5" disabled><Lock size={16} /> Chưa mở</button>)
            : <button className={`btn w-full px-6 text-white ${kind === 'challenge' ? 'bg-coral-500 hover:bg-coral-500/90' : 'bg-lilac-500 hover:bg-lilac-500/90'}`} onClick={onPlay}><Play size={18} className="fill-white" /> {status.status === 'done' ? 'Chơi lại' : 'Bắt đầu'}</button>}
        </div>
      </div>
    </div>
  );
}
