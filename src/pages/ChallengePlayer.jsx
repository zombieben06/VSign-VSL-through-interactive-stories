import { motion } from 'framer-motion';
import { AlertCircle, Check, Home, PartyPopper, RotateCcw, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { TaskRunner } from '../components/TaskRunner';
import { Stars } from '../components/ui';
import { LEARNING_CONFIG } from '../data/config';
import { CHALLENGE_BY_ID } from '../data/stories';
import { getSign } from '../data/vocabulary';
import { challengeStatus, reviewStatus } from '../lib/progress';
import { CHALLENGE_ROUNDS, challengeTasks, starsFor, TASK_LABELS } from '../lib/tasks';
import { playSfx } from '../lib/sound';
import { useApp } from '../store/AppStore';

export default function ChallengePlayer() {
  const { challengeId } = useParams();
  const challenge = CHALLENGE_BY_ID[challengeId];
  const { profile, region } = useApp();
  if (!challenge) return <Navigate to="/library" replace />;
  if (challengeStatus(profile, region, challenge).status === 'locked') return <Navigate to={`/theme/${challenge.themeId}`} replace />;
  return <ChallengeSession key={`${challenge.id}:${profile.region}`} challenge={challenge} />;
}

function ChallengeSession({ challenge }) {
  const { profile, region, completeChallenge } = useApp();
  const navigate = useNavigate();
  const make = () => challengeTasks(profile, region, challenge.themeId);
  const [tasks, setTasks] = useState(make);

  const onFinish = (results) => {
    const correct = results.filter((r) => r.correct).length;
    const stars = starsFor(correct / results.length);
    const reward = completeChallenge(challenge, { stars, correct, total: results.length });
    playSfx(profile.settings.sfx, reward.passed ? 'success' : 'wrong');
    return { results, correct, total: results.length, stars: reward.passed ? stars : 0, ...reward };
  };

  return (
    <TaskRunner
      title={challenge.title} kindLabel="Story Challenge" bg={challenge.bg} intro={challenge.intro} tasks={tasks} rounds={CHALLENGE_ROUNDS}
      onExit={() => navigate(`/theme/${challenge.themeId}`)}
      onRestart={() => setTasks(make())}
      onFinish={onFinish}
      renderResult={(s, restart) => <ResultCard s={s} restart={restart} themeId={challenge.themeId} />}
    />
  );
}

function ResultCard({ s, restart, themeId }) {
  const { profile, region } = useApp();
  const navigate = useNavigate();
  const rs = reviewStatus(profile, region);
  return (
    <motion.section initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="my-auto w-full max-w-2xl rounded-5xl bg-white p-6 text-center sm:p-8">
      <div className="mx-auto w-32"><Mascot pose={s.passed ? 'cheer' : 'idle'} mood={s.passed ? 'celebrate' : 'encourage'} equip={profile.equip} /></div>
      <p className="label mt-2">Story Challenge</p>
      <h2 className="text-4xl font-extrabold">{s.passed ? 'Vượt qua thử thách!' : 'Gần được rồi!'}</h2>
      <p className="mt-1 text-ink-soft">Bạn trả lời đúng {s.correct}/{s.total} nhiệm vụ. {s.passed ? '' : `Cần đạt ${Math.ceil(LEARNING_CONFIG.stars.challengePassRatio * s.total)} để vượt qua.`}</p>
      <Stars value={s.stars} size={44} className="mt-3 justify-center" />
      <ul className="mx-auto mt-5 max-w-lg space-y-1.5 text-left">
        {s.results.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-2 rounded-2xl bg-lilac-50 px-3 py-2 text-sm">
            <span className="flex items-center gap-2">{r.correct ? <Check size={16} className="text-mint-500" /> : <X size={16} className="text-coral-500" />}<b>{getSign(r.signId).word}</b></span>
            <span className="text-right text-ink-soft">{r.skipped ? 'Đã bỏ qua' : TASK_LABELS[r.type]}</span>
          </li>
        ))}
      </ul>
      <span className="chip mt-4 bg-sun-100 px-4 py-2 text-base text-ink"><Sparkles size={16} className="text-sun-500" /> +{s.xp} XP</span>
      {s.passed && rs.status !== 'locked' && <p className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 rounded-2xl bg-lilac-100 px-4 py-2 text-sm font-semibold text-lilac-500"><PartyPopper size={16} /> Story Review “Ngày hội giao lưu” đã mở!</p>}
      {!s.passed && <p className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 text-sm text-ink-soft"><AlertCircle size={16} /> Hãy học lại các câu chuyện rồi thử lần nữa nhé.</p>}
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        {s.passed && rs.status !== 'locked' && <button className="btn bg-lilac-500 px-6 py-3.5 text-white" onClick={() => navigate('/review', { replace: true })}><PartyPopper size={18} /> Vào Story Review</button>}
        <button className="btn-ghost px-6 py-3.5" onClick={restart}><RotateCcw size={18} /> Làm lại</button>
        <button className="btn-primary px-6 py-3.5" onClick={() => navigate(`/theme/${themeId}`)}><Home size={18} /> Về chủ đề</button>
      </div>
    </motion.section>
  );
}
