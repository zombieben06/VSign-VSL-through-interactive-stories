import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera, Check, Eye, GitCompareArrows, MessageCircleQuestion, SkipForward, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Scene } from '../art/Scene';
import { getSign } from '../data/vocabulary';
import { playSfx, speak, stopSpeaking } from '../lib/sound';
import { TASK_LABELS } from '../lib/tasks';
import { useApp } from '../store/AppStore';
import { CameraPractice } from './CameraPractice';
import { ImmersiveFrame } from './Immersive';
import { SignMedia } from './SignMedia';
import { VideoChoices } from './VideoChoices';

const TYPE_ICONS = { recognize: Eye, match: GitCompareArrows, context: MessageCircleQuestion, practice: Camera };
const ROUND_STYLES = [
  'bg-sky-100 text-sky-800',
  'bg-lilac-100 text-[#554294]',
  'bg-mint-100 text-[#17674C]',
];

export function TaskRunner({ title, kindLabel, bg, intro, tasks, rounds, onExit, onFinish, renderResult, review = false, onRestart }) {
  const { profile, recordQuiz } = useApp();
  const settings = profile.settings;
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [paused, setPaused] = useState(false);
  const [practice, setPractice] = useState(false);
  const [summary, setSummary] = useState(null);
  const recorded = useRef(new Set());
  const finished = useRef(false);
  const task = tasks[step];
  const answered = task ? answers[task.id] : null;

  useEffect(() => {
    if (step === -1) speak(intro, { enabled: settings.narration, rate: settings.voiceRate });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const record = (answer) => {
    if (!task || recorded.current.has(task.id)) return false;
    recorded.current.add(task.id);
    setAnswers((current) => ({ ...current, [task.id]: answer }));
    return true;
  };
  const choose = (id) => {
    const correct = id === task.signId;
    if (!record({ choice: id, correct })) return;
    recordQuiz(task.signId, correct, { review: true });
    playSfx(settings.sfx, correct ? 'correct' : 'wrong');
  };
  const practiceDone = (result) => {
    setPractice(false);
    if (record({ correct: true, practice: result })) playSfx(settings.sfx, 'correct');
  };
  const skip = () => record({ skipped: true, correct: false });
  const next = () => {
    if (!answered || finished.current) return;
    if (step + 1 < tasks.length) {
      setStep(step + 1);
      playSfx(settings.sfx, 'page');
      return;
    }
    finished.current = true;
    setSummary(onFinish(tasks.map((item) => ({ ...item, ...answers[item.id] }))));
    setStep(tasks.length);
  };
  const restart = () => {
    recorded.current.clear();
    finished.current = false;
    setPractice(false);
    setAnswers({});
    setSummary(null);
    setStep(-1);
    onRestart?.();
  };

  const progress = tasks.map((_, index) => (step > index || summary ? 'done' : step === index ? 'current' : 'todo'));

  return (
    <ImmersiveFrame title={title} progress={progress} paused={paused} setPaused={setPaused} onExit={onExit} onRestart={restart} exitBody="Kết quả lượt này sẽ không được lưu.">
      <div className={`absolute inset-0 ${practice ? 'blur-[2px]' : ''}`} aria-hidden="true">
        <Scene name={bg} time={review ? 'evening' : 'day'} className="h-full w-full" />
        <div className={`absolute inset-0 ${review ? 'task-scene-festival' : 'task-scene-challenge'}`} />
      </div>

      <AnimatePresence mode="wait">
        {step === -1 && (
          <motion.div key="intro" className="immersive-content absolute inset-x-0 bottom-0 z-20 flex overflow-y-auto overscroll-contain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <section className={`mx-auto my-auto w-full max-w-3xl overflow-hidden rounded-5xl bg-white shadow-lift ${review ? 'task-festival' : 'task-challenge'}`}>
              <div className="task-intro-cover p-5 text-white sm:p-8">
                <p className="text-sm font-bold text-white/80">{kindLabel}</p>
                <h1 className="mt-1 text-3xl font-extrabold sm:text-5xl">{title}</h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">{intro}</p>
              </div>
              <div className="p-5 sm:p-8">
                <ol className="grid gap-3 sm:grid-cols-3">
                  {rounds.map(({ label, types }, index) => {
                    const Icon = TYPE_ICONS[types[0]];
                    return <li key={label} className={`rounded-3xl p-3 sm:p-4 ${ROUND_STYLES[index]}`}><Icon size={20} aria-hidden="true" /><p className="mt-2 font-extrabold">{label}</p><p className="text-xs">{types.length} nhiệm vụ</p></li>;
                  })}
                </ol>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  {!tasks.length && <p role="status" className="text-sm text-ink-soft">Chưa có video phù hợp để bắt đầu lượt này.</p>}
                  <button type="button" className="btn-primary ml-auto w-full px-6 py-3.5 sm:w-auto" disabled={!tasks.length} onClick={() => { stopSpeaking(); setStep(0); }}>{review ? 'Vào ngày hội' : 'Bắt đầu thử thách'} <ArrowRight size={18} /></button>
                </div>
              </div>
            </section>
          </motion.div>
        )}

        {task && (
          <motion.div key={task.id} className="immersive-content absolute inset-x-0 bottom-0 z-20 flex overflow-y-auto overscroll-contain" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <section className={`mx-auto my-auto w-full max-w-5xl overflow-hidden rounded-5xl bg-white shadow-lift ${review ? 'task-festival' : 'task-challenge'}`}>
              <ol className="grid grid-cols-3 gap-px bg-slate-200 text-[11px] font-bold sm:text-sm" aria-label={review ? 'Các gian ngày hội' : 'Các chặng thử thách'}>
                {rounds.map(({ label }, index) => (
                  <li key={label} aria-current={index === task.round ? 'step' : undefined} className={`px-2 py-2.5 text-center leading-tight sm:px-4 sm:py-3 ${index === task.round ? 'task-active-round text-white' : index < task.round ? 'bg-mint-100 text-mint-600' : 'bg-slate-50 text-slate-600'}`}>
                    {index < task.round && <Check size={13} className="mr-0.5 inline" aria-label="Đã qua" />} {label}
                  </li>
                ))}
              </ol>
              <div className="p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <TaskLabel type={task.type} round={task.round} />
                  <span className="text-xs font-semibold text-ink-soft">Nhiệm vụ {step + 1}/{tasks.length}</span>
                </div>
                {task.type === 'practice'
                  ? <Practice task={task} region={profile.region} paused={paused || practice} answered={answered} open={() => setPractice(true)} skip={skip} />
                  : <TaskQuestion task={task} region={profile.region} paused={paused} answered={answered} choose={choose} skip={skip} />}
                {answered && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3 sm:mt-5" role="status">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      {answered.correct ? <Check size={19} className="text-mint-600" /> : <X size={19} className="text-coral-500" />}
                      {feedback(task, answered)}
                    </p>
                    <button type="button" className="btn-primary px-5 py-2.5" onClick={next}>{step < tasks.length - 1 ? 'Nhiệm vụ tiếp theo' : 'Xem kết quả'} <ArrowRight size={17} /></button>
                  </div>
                )}
              </div>
            </section>
          </motion.div>
        )}

        {summary && (
          <motion.div key="result" className="immersive-content absolute inset-x-0 bottom-0 z-20 flex justify-center overflow-y-auto overscroll-contain" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {renderResult(summary, restart)}
          </motion.div>
        )}
      </AnimatePresence>

      <CameraPractice open={practice} signId={task?.signId} onClose={() => setPractice(false)} onComplete={practiceDone} title={`${title} · Thực hành`} />
    </ImmersiveFrame>
  );
}

function TaskLabel({ type, round }) {
  const Icon = TYPE_ICONS[type];
  return <span className={`chip ${ROUND_STYLES[round]}`}><Icon size={15} aria-hidden="true" /> {TASK_LABELS[type]}</span>;
}

function feedback(task, answer) {
  if (answer.skipped) return 'Đã bỏ qua nhiệm vụ.';
  if (!answer.correct) return `Đáp án đúng là “${getSign(task.signId).word}”.`;
  if (task.type !== 'practice') return `Đúng rồi. Đây là ký hiệu “${getSign(task.signId).word}”.`;
  return answer.practice?.mode === 'demo' ? 'Đã hoàn thành lượt mô phỏng.' : 'Đã hoàn thành lượt thực hành ký hiệu.';
}

function TaskQuestion({ task, region, paused, answered, choose, skip }) {
  const [reference, setReference] = useState('loading');
  const [choices, setChoices] = useState('loading');
  const recognize = task.type === 'recognize';
  const match = task.type === 'match';
  const ready = (recognize || match ? reference === 'ready' : true) && (recognize || choices === 'ready');
  const failed = reference === 'error' || choices === 'error';
  const picked = answered ? answered.choice ?? '__skip' : null;
  const title = recognize ? 'Ký hiệu trong video có nghĩa là gì?' : match ? 'Video nào thể hiện cùng một ký hiệu?' : 'Chọn video phù hợp với tình huống';

  return (
    <>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{title}</h2>
      {!recognize && !match && <p className="mt-3 rounded-2xl bg-lilac-50 px-4 py-3 text-base font-medium">“{getSign(task.signId).situation || getSign(task.signId).meaning}”</p>}
      <div className={`mt-4 grid items-start gap-3 ${recognize || match ? 'mobile-media-pair md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : ''}`}>
        {(recognize || match) && <div>
          <p className="mb-1.5 text-xs font-bold text-ink-soft">{match ? 'Video để đối chiếu' : 'Video câu hỏi'}</p>
          <SignMedia signId={task.signId} region={task.referenceRegion} hideLabel={!answered} assessment paused={paused} onStatus={setReference} />
        </div>}
        {recognize ? (
          <div className="grid gap-2 md:pt-5">
            {task.options.map((id) => {
              const correct = answered && id === task.signId;
              const wrong = answered?.choice === id && !correct;
              return <button key={id} type="button" onClick={() => choose(id)} disabled={!ready || paused || !!answered}
                className={`flex min-h-12 items-center justify-between rounded-2xl px-4 py-2.5 text-left font-bold ring-2 ${correct ? 'bg-mint-100 ring-mint-500' : wrong ? 'bg-coral-100 ring-coral-500' : 'bg-slate-50 ring-ink/10 enabled:hover:ring-sky-400'}`}>
                {getSign(id).word}{correct && <Check size={17} />}{wrong && <X size={17} />}
              </button>;
            })}
          </div>
        ) : (
          <VideoChoices className={match ? 'md:pt-5' : 'sm:grid-cols-3'} options={task.options} region={region} answer={task.signId}
            picked={picked} enabled={ready && !paused} paused={paused} onChoose={choose} onStatus={setChoices} />
        )}
      </div>
      {failed && !answered && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-50 p-3 text-sm">
          <p role="status" className="text-ink-soft">Video chưa sẵn sàng. Bạn có thể tải lại hoặc đi tiếp.</p>
          <button type="button" className="btn-ghost px-3 py-2" onClick={skip}>Bỏ qua nhiệm vụ</button>
        </div>
      )}
    </>
  );
}

function Practice({ task, region, paused, answered, open, skip }) {
  const sign = getSign(task.signId);
  return (
    <>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Thực hiện ký hiệu “{sign.word}”</h2>
      <div className="mobile-media-pair mt-4 grid items-start gap-4 md:grid-cols-2">
        <SignMedia signId={sign.id} region={region} paused={paused} />
        <div>
          <p className="text-sm text-ink-soft">Xem vị trí bàn tay, hướng lòng bàn tay và cách chuyển động. Khi sẵn sàng, hãy thử làm theo.</p>
          {!answered && <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn-primary px-5 py-3" onClick={open}><Camera size={19} /> Mở bảng luyện</button>
            <button type="button" className="btn-ghost px-4 py-3" onClick={skip}><SkipForward size={17} /> Bỏ qua</button>
          </div>}
        </div>
      </div>
    </>
  );
}
