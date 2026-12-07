import { motion } from 'framer-motion';
import { Camera, Check, Home, Lock, RotateCcw, Sparkles, TrendingDown, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Scene } from '../art/Scene';
import { CameraPractice } from '../components/CameraPractice';
import { TaskRunner } from '../components/TaskRunner';
import { ProgressBar } from '../components/ui';
import { REVIEW } from '../data/stories';
import { getSign } from '../data/vocabulary';
import { canStudySign, mastery, reviewStatus, weakSigns } from '../lib/progress';
import { REVIEW_STATIONS, reviewTasks } from '../lib/tasks';
import { playSfx } from '../lib/sound';
import { useApp } from '../store/AppStore';

export default function ReviewPlayer() {
  const { profile, region } = useApp();
  const status = reviewStatus(profile, region);

  if (status.status === 'locked') {
    return (
      <div className="relative flex min-h-dvh items-center justify-center p-4">
        <Scene name="festival" className="absolute inset-0 h-full w-full" />
        <div className="relative w-full max-w-md rounded-5xl bg-white/95 p-7 text-center shadow-lift">
          <div className="mx-auto w-28"><Mascot pose="think" mood="thinking" equip={profile.equip} /></div>
          <p className="label mt-2">Story Review</p>
          <h1 className="text-3xl font-bold">{REVIEW.title}</h1>
          <p className="mt-2 flex items-center justify-center gap-2 text-ink-soft"><Lock size={16} /> {status.reason}</p>
          <ProgressBar value={(status.done / status.need) * 100} className="mt-4" color="bg-lilac-500" />
          <p className="mt-1 text-sm font-semibold text-ink-soft">{status.done}/{status.need} Story Challenge</p>
          <Link to="/library" className="btn-primary mt-6 w-full">Về thư viện</Link>
        </div>
      </div>
    );
  }

  return <ReviewSession key={profile.region} />;
}

function ReviewSession() {
  const { profile, region, completeReview } = useApp();
  const navigate = useNavigate();
  const make = () => reviewTasks(profile, region);
  const [tasks, setTasks] = useState(make);

  const onFinish = (results) => {
    const correct = results.filter((r) => r.correct).length;
    const reward = completeReview({ correct, total: results.length });
    playSfx(profile.settings.sfx, 'success');
    return { results, correct, total: results.length, ...reward };
  };

  return (
    <TaskRunner review title={REVIEW.title} kindLabel="Story Review" bg={REVIEW.bg} intro={REVIEW.intro} tasks={tasks} rounds={REVIEW_STATIONS}
      onExit={() => navigate('/library')} onRestart={() => setTasks(make())} onFinish={onFinish}
      renderResult={(s, restart) => <ReviewReport s={s} restart={restart} />} />
  );
}

function ReviewReport({ s, restart }) {
  const { profile, region } = useApp();
  const navigate = useNavigate();
  const [practice, setPractice] = useState(null);
  const bySign = {};
  s.results.forEach((r) => { (bySign[r.signId] ??= { right: 0, wrong: 0 }); r.correct ? bySign[r.signId].right++ : bySign[r.signId].wrong++; });
  const weak = weakSigns(region, Infinity).filter((word) => canStudySign(profile, word.id)).slice(0, 6);
  return (
    <motion.section initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="my-auto w-full max-w-3xl rounded-5xl bg-white p-6 sm:p-8">
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <div className="w-28 shrink-0"><Mascot pose="cheer" mood="celebrate" equip={profile.equip} /></div>
        <div>
          <p className="label">Báo cáo Story Review</p>
          <h2 className="text-4xl font-extrabold">Ngày hội thật vui!</h2>
          <p className="text-ink-soft">Bạn đúng {s.correct}/{s.total} nhiệm vụ ở {Object.keys(bySign).length} ký hiệu thuộc nhiều chủ đề.</p>
          <span className="chip mt-2 bg-sun-100 px-4 py-2 text-base text-ink"><Sparkles size={16} className="text-sun-500" /> +{s.xp} XP</span>
        </div>
      </div>
      <ol className="mt-5 grid gap-2 sm:grid-cols-3" aria-label="Kết quả theo gian">
        {REVIEW_STATIONS.map(({ label }, round) => {
          const results = s.results.filter((task) => task.round === round);
          const correct = results.filter((task) => task.correct).length;
          return <li key={label} className="rounded-2xl bg-mint-100/60 px-3 py-2.5 text-sm"><p className="font-bold">{label}</p><p className="text-ink-soft">{correct}/{results.length} nhiệm vụ đúng</p></li>;
        })}
      </ol>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-4xl bg-lilac-50 p-4">
          <p className="font-semibold">Kết quả lượt ôn này</p>
          <ul className="mt-2 space-y-1.5">
            {Object.entries(bySign).map(([id, v]) => (
              <li key={id} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2">{v.wrong ? <X size={16} className="text-coral-500" /> : <Check size={16} className="text-mint-500" />}<b>{getSign(id).word}</b></span><span className="text-ink-soft">{v.right} đúng · {v.wrong} sai</span></li>
            ))}
          </ul>
        </div>
        <div className="rounded-4xl bg-coral-100/50 p-4">
          <p className="flex items-center gap-2 font-semibold"><TrendingDown size={18} className="text-coral-500" /> Ký hiệu bạn hay làm sai</p>
          {weak.length ? (
            <ul className="mt-2 space-y-2">
              {weak.map((w) => (
                <li key={w.id} className="flex items-center gap-2 text-sm">
                  <b className="w-24 shrink-0 truncate">{getSign(w.id).word}</b>
                  <ProgressBar value={(mastery(w.rec) ?? 0) * 100} className="h-1.5 flex-1" color="bg-coral-500" />
                  <button className="chip bg-white px-2.5 py-1 ring-1 ring-ink/10" onClick={() => setPractice(w.id)}><Camera size={12} /> Luyện</button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-ink-soft">Tuyệt vời – chưa có ký hiệu nào cần lo lắng!</p>}
          <p className="mt-3 text-xs text-ink-mute">Lần ôn sau, các ký hiệu yếu sẽ xuất hiện thường xuyên hơn; ký hiệu đã thành thạo sẽ xuất hiện ít hơn.</p>
        </div>
      </div>
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <button className="btn-ghost px-6 py-3.5" onClick={restart}><RotateCcw size={18} /> Ôn lượt mới</button>
        <button className="btn-ghost px-6 py-3.5" onClick={() => navigate('/progress')}>Xem tiến độ</button>
        <button className="btn-primary px-6 py-3.5" onClick={() => navigate('/library')}><Home size={18} /> Về thư viện</button>
      </div>
      <CameraPractice open={!!practice} signId={practice} wasWeak onClose={() => setPractice(null)} onComplete={() => setPractice(null)} title="Luyện lại ký hiệu yếu" />
    </motion.section>
  );
}
