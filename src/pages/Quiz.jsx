import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, BookOpen, Check, Clapperboard, CheckCircle2, ClipboardCheck, Clock, Eye, Film, Gauge, History, Infinity as InfinityIcon,
  ListChecks, Lock, MessageSquareText, RotateCcw, Settings2, Sparkles, Target, ThumbsDown, ThumbsUp, Timer, Trophy, X, XCircle, Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { SuccessBurst } from '../components/CameraPractice';
import { SignIcon } from '../components/SignIcon';
import { SignMedia } from '../components/SignMedia';
import { VideoChoices } from '../components/VideoChoices';
import { SpringButton } from '../components/ui';
import { getSign } from '../data/vocabulary';
import { heroName } from '../lib/hero';
import { allowedQuizCounts, buildQuestions, canStartQuiz, QUIZ_COUNTS, quizTopics } from '../lib/quiz';
import { playSfx } from '../lib/sound';
import { useApp } from '../store/AppStore';

/* ------------------------------------------------------------------ cấu hình */

const TIMES = [
  { s: 10, label: '10 giây', mult: 2, hint: 'Thử thách tốc độ' },
  { s: 20, label: '20 giây', mult: 1.5, hint: 'Cân bằng' },
  { s: 30, label: '30 giây', mult: 1.25, hint: 'Thong thả' },
  { s: 0, label: 'Không giới hạn', mult: 1, hint: 'Luyện tập' },
];
const TYPES = [
  { id: 'video', label: 'Xem video → chọn từ', icon: Film },
  { id: 'truefalse', label: 'Video này là từ…? Đúng / Sai', icon: ThumbsUp },
  { id: 'pickvideo', label: 'Cho từ → chọn video đúng', icon: Clapperboard },
  { id: 'situation', label: 'Tình huống → chọn video ký hiệu', icon: MessageSquareText },
];
/** Dạng câu hỏi xem 1 video lớn; các dạng còn lại cho 4 ô video để chọn. */
const ONE_VIDEO = ['video', 'truefalse'];
const BASE_XP = 4;
const KEY = 'vsign.quiz.setup';

const meaningOf = (s) => s.dictMeaning || s.meaning;

export function rewardFor({ correct, total, seconds }) {
  const mult = TIMES.find((t) => t.s === seconds)?.mult ?? 1;
  const ratio = total ? correct / total : 0;
  const bonus = ratio === 1 ? 30 : ratio >= 0.8 ? 15 : 0;
  return { xp: Math.round(correct * BASE_XP * mult) + bonus, bonus, mult, ratio };
}

/* ------------------------------------------------------------------ trang */

export default function Quiz() {
  const { profile, region } = useApp();
  const saved = useMemo(() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, []);
  const [topic, setTopic] = useState(saved.topic ?? 'all');
  const [seconds, setSeconds] = useState(TIMES.some((time) => time.s === saved.seconds) ? saved.seconds : 20);
  const [selectedCount, setCount] = useState(QUIZ_COUNTS.includes(saved.count) ? saved.count : 10);
  const [run, setRun] = useState(null);

  const counts = allowedQuizCounts(profile);
  const count = counts.includes(selectedCount) ? selectedCount : counts[0];
  const { available, studied, topics } = useMemo(() => quizTopics(profile, region), [profile, region]);
  const readyTopics = topics.filter((t) => canStartQuiz(t.words));
  const current = readyTopics.find((t) => t.id === topic) ?? readyTopics[0];
  const preview = rewardFor({ correct: count, total: count, seconds });
  const history = profile.tests ?? [];
  const best = history.length ? Math.max(...history.map((h) => Math.round((h.correct / h.total) * 100))) : null;

  const start = () => {
    if (!current) return;
    const questions = buildQuestions({ pool: current.words, count, distractorPool: available, studied, region: profile.region });
    try { localStorage.setItem(KEY, JSON.stringify({ topic: current.id, seconds, count })); } catch { /* Không giữ thiết lập khi bộ nhớ bị chặn. */ }
    setRun({ key: Date.now(), topic: current.id, topicLabel: current.label, seconds, questions, preview: current.preview });
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-5xl bg-gradient-to-br from-[#E9F1FF] via-white to-[#FFF4DA] p-6 paper-outline sm:p-9">
        <div className="absolute -right-12 -top-16 -z-10 h-72 w-72 rounded-full border-[36px] border-white/70" />
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <span className="chip bg-white text-sky-700"><ClipboardCheck size={15} /> Kiểm tra ký hiệu</span>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">Sẵn sàng thử sức, <span className="text-sky-600">{heroName()}?</span></h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">Ôn lại ký hiệu đã học qua bốn dạng câu hỏi có video. Chọn chủ đề, số câu và thời gian phù hợp với bạn.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="chip bg-white px-3 py-2"><History size={14} /> {history.length} lượt đã làm</span>
              {best !== null && <span className="chip bg-white px-3 py-2 text-mint-600"><Trophy size={14} /> Tốt nhất {best}%</span>}
            </div>
          </div>
          <div className="mx-auto hidden w-40 md:block"><Mascot pose="present" mood="happy" equip={profile.equip} /></div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="card space-y-6 p-5 sm:p-7">
          <Field icon={Target} title="Chủ đề" desc="Một ký hiệu đã học có video phù hợp là đủ để bắt đầu.">
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => {
                const locked = !canStartQuiz(t.words);
                const selected = current?.id === t.id;
                return (
                  <button key={t.id} type="button" onClick={() => setTopic(t.id)} disabled={locked} aria-pressed={selected}
                    className={`chip px-3.5 py-2.5 text-sm transition ${selected ? 'bg-sky-500 text-white shadow-soft' : locked ? 'premium-locked cursor-not-allowed text-slate-600 ring-1 ring-slate-200' : 'bg-white ring-1 ring-ink/10 hover:ring-sky-300'}`}>
                    {locked && <Lock size={13} aria-hidden="true" />}{t.label}
                    <span className={`rounded-full px-1.5 text-[11px] ${selected ? 'bg-white/25' : locked ? 'bg-white/80 text-slate-600' : 'bg-lilac-100 text-ink-mute'}`}>{t.words.length}</span>
                  </button>
                );
              })}
            </div>
            {!current && <div className="mt-4 rounded-3xl bg-sky-50 p-4 text-sm text-ink-soft">
              <p className="font-bold text-ink">Học thêm ký hiệu để mở bài kiểm tra</p>
              <p className="mt-1">Hoàn thành truyện hoặc luyện ký hiệu trong Từ điển. Tiến độ được tính theo miền bạn đang học.</p>
              <div className="mt-3 flex flex-wrap gap-2"><Link to="/library" className="btn-primary px-4 py-2"><BookOpen size={16} /> Mở thư viện</Link><Link to="/dictionary" className="btn-ghost px-4 py-2">Luyện trong Từ điển</Link></div>
            </div>}
          </Field>
          <Field icon={Timer} title="Thời gian mỗi câu" desc="Thời gian càng ngắn, hệ số thưởng càng cao.">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TIMES.map((t) => (
                <button key={t.s} onClick={() => setSeconds(t.s)} aria-pressed={seconds === t.s}
                  className={`rounded-3xl p-3 text-left ring-2 transition ${seconds === t.s ? 'bg-sky-50 ring-sky-500' : 'bg-white ring-ink/10 hover:ring-sky-300'}`}>
                  <span className="flex items-center gap-1.5 font-display text-lg font-bold">{t.s ? <Clock size={16} className="text-sky-600" /> : <InfinityIcon size={16} className="text-sky-600" />}{t.label}</span>
                  <span className="mt-0.5 block text-xs text-ink-soft">{t.hint} · ×{t.mult} XP</span>
                </button>
              ))}
            </div>
          </Field>
          <Field icon={ListChecks} title="Số câu hỏi" desc="Từ đã học có thể xuất hiện lại qua những dạng câu khác nhau.">
            <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
              {QUIZ_COUNTS.map((c) => {
                const locked = !counts.includes(c);
                return (
                  <button key={c} type="button" onClick={() => setCount(c)} disabled={locked} aria-pressed={count === c}
                    aria-label={locked ? `${c} câu, cần gói Pro` : `${c} câu`}
                    className={`inline-flex h-12 items-center justify-center gap-1 rounded-2xl px-2 font-display text-lg font-bold ring-2 transition sm:min-w-14 sm:px-3 sm:text-xl ${count === c ? 'bg-sky-500 text-white ring-sky-500' : locked ? 'premium-locked cursor-not-allowed text-slate-600 ring-slate-200' : 'bg-white ring-ink/10 hover:ring-sky-300'}`}>
                    {locked && <Lock size={14} aria-hidden="true" />}{c}
                  </button>
                );
              })}
            </div>
            {counts.length < QUIZ_COUNTS.length && (
              <p className="mt-3 text-xs text-ink-soft">Gói Pro mở bài kiểm tra 10, 15 và 20 câu. <Link to="/pricing" className="font-semibold text-sky-700 underline underline-offset-2">Xem gói Pro</Link></p>
            )}
          </Field>
        </section>

        <aside className="space-y-4">
          <section className="card overflow-hidden" aria-labelledby="quiz-summary-heading">
            <div className="quiz-cover relative isolate flex min-h-28 items-end overflow-hidden px-5 pb-4 pt-6 text-white">
              <div aria-hidden="true" className="quiz-cover-art"><Film size={21} /><span><Clapperboard size={32} /></span></div>
              <h2 id="quiz-summary-heading" className="relative max-w-[75%] text-xl font-extrabold">Tóm tắt bài kiểm tra</h2>
            </div>
            <div className="space-y-3 p-5">
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between gap-2"><span className="text-ink-soft">Chủ đề</span><span className="text-right font-semibold">{current?.label ?? 'Chưa mở'}</span></li>
                <li className="flex justify-between"><span className="text-ink-soft">Số câu</span><span className="font-semibold">{count}</span></li>
                <li className="flex justify-between"><span className="text-ink-soft">Mỗi câu</span><span className="font-semibold">{seconds ? `${seconds} giây` : 'Không giới hạn'}</span></li>
              </ul>
              {current?.preview && <p className="text-xs font-semibold text-sky-700">Chế độ thử nghiệm dùng từ mẫu cho chủ đề chưa có tiến độ.</p>}
              {current && !current.preview && <p className="text-xs text-ink-soft">Đáp án tập trung vào từ đã học. Video của từ khác có thể xuất hiện để đối chiếu.</p>}
              {current && <div className="rounded-3xl bg-sun-100/70 p-3 text-sm">
                <p className="flex items-center gap-1.5 font-semibold"><Sparkles size={15} className="text-sun-500" /> Thưởng tối đa {preview.xp} XP</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{BASE_XP} XP × {preview.mult} cho mỗi câu đúng · +15 XP khi đạt từ 80% · +30 XP khi đúng tất cả.</p>
              </div>}
              <SpringButton className="btn-primary w-full py-4 text-lg" disabled={!current} onClick={start}>Bắt đầu kiểm tra <ArrowRight size={18} /></SpringButton>
            </div>
          </section>
          {history.length > 0 && (
            <section className="card p-5" aria-labelledby="quiz-history-heading">
              <h2 id="quiz-history-heading" className="label mb-3 flex items-center gap-1.5"><History size={14} /> Lượt gần đây</h2>
              <ul className="space-y-2">
                {history.slice(0, 5).map((h) => {
                  const pct = Math.round((h.correct / h.total) * 100);
                  return (
                    <li key={h.id} className="flex items-center gap-3 rounded-2xl bg-lilac-50 px-3 py-2">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-sm font-bold ${pct >= 80 ? 'bg-mint-100 text-mint-600' : pct >= 50 ? 'bg-sun-100 text-ink' : 'bg-coral-100 text-coral-500'}`}>{pct}%</span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{h.topicLabel}</span><span className="text-[11px] text-ink-mute">{h.correct}/{h.total} câu · {h.seconds ? h.seconds + 's/câu' : 'không giới hạn'} · {new Date(h.at).toLocaleDateString('vi-VN')}</span></span>
                      <span className="text-xs font-bold text-sun-500">+{h.xp}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </aside>
      </div>
      <AnimatePresence>{run && <QuizRun key={run.key} run={run} onExit={() => setRun(null)} onRetry={start} />}</AnimatePresence>
    </main>
  );
}

function Field({ icon: I, title, desc, children }) {
  return (
    <div>
      <div className="mb-3 flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-600"><I size={18} /></span><div><h2 className="font-display text-xl font-bold leading-tight">{title}</h2><p className="text-xs text-ink-soft">{desc}</p></div></div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ làm bài */

function QuizRun({ run, onExit, onRetry }) {
  const { profile, completeTest } = useApp();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);
  const { questions } = run;
  const [media, setMedia] = useState({});
  const [waiting, setWaiting] = useState(false);
  const [left, setLeft] = useState(run.seconds);
  const started = useRef(Date.now());
  const finished = useRef(false);
  const q = questions[i];
  const ready = media[q.id] === 'ready';
  const canSkip = media[q.id] === 'error' || waiting;
  const answerLabel = q.type === 'truefalse' ? (q.truth ? 'Đúng' : 'Sai') : getSign(q.signId).word;
  const sfx = profile.settings.sfx;

  const finish = useCallback((all) => {
    if (finished.current) return;
    finished.current = true;
    const correct = all.filter((a) => a.correct).length;
    const reward = rewardFor({ correct, total: all.length, seconds: run.seconds });
    const durationMs = Date.now() - started.current;
    completeTest({ topic: run.topic, topicLabel: run.topicLabel, seconds: run.seconds, count: all.length, correct, total: all.length, xp: reward.xp, durationMs, answers: all });
    playSfx(sfx, reward.ratio >= 0.8 ? 'success' : 'tap');
    setResult({ correct, total: all.length, durationMs, ...reward, answers: all });
  }, [completeTest, run, sfx]);

  const answer = useCallback((choice) => {
    if (picked !== null || (!ready && choice !== '__skip')) return;
    const correct = choice === q.answer;
    const skipped = choice === '__skip';
    playSfx(sfx, skipped ? 'tap' : correct ? 'correct' : 'wrong');
    setPicked(choice);
    setAnswers((a) => [...a, { id: q.id, signId: q.signId, type: q.type, choice, correct, skipped, preview: run.preview, timedOut: choice === '__timeout' }]);
  }, [picked, q, ready, run.preview, sfx]);

  const next = useCallback(() => {
    if (i + 1 >= questions.length) { finish(answers); return; }
    setI(i + 1); setPicked(null); setWaiting(false); setLeft(run.seconds);
  }, [answers, finish, i, questions.length, run.seconds]);

  // Khi mạng chậm, cho phép đi tiếp và giữ nguyên đồng hồ đến khi các video sẵn sàng.
  useEffect(() => {
    if (ready || picked !== null) return undefined;
    const t = setTimeout(() => setWaiting(true), 8000);
    return () => clearTimeout(t);
  }, [q, ready, picked]);

  useEffect(() => {
    if (!run.seconds || !ready || picked !== null || result) return undefined;
    const end = Date.now() + left * 1000;
    const id = setInterval(() => {
      const remain = Math.max(0, (end - Date.now()) / 1000);
      setLeft(remain);
      if (remain <= 0) { clearInterval(id); answer('__timeout'); }
    }, 100);
    return () => clearInterval(id);
  }, [ready, picked, result, run.seconds, i]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') { onExit(); return; }
      if (result) return;
      if (picked !== null && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); next(); return; }
      if (!q || picked !== null) return;
      const n = Number(e.key);
      if (n >= 1 && n <= q.options.length) answer(q.options[n - 1]);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [answer, next, onExit, picked, q, result]);

  const streak = (() => { let s = 0; for (let k = answers.length - 1; k >= 0 && answers[k].correct; k--) s++; return s; })();

  return (
    <motion.div className="quiz-stage fixed inset-0 z-[90] overflow-y-auto overscroll-contain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Bài kiểm tra">
      <div aria-hidden="true" className="quiz-stage-lines pointer-events-none fixed inset-0" />
      <div className="quiz-stage-content relative mx-auto flex min-h-full max-w-4xl flex-col">
        {!result ? (
          <>
            <header className="quiz-stage-header flex items-center gap-3 rounded-full bg-white/95 p-1.5 pr-3 shadow-lift">
              <button onClick={onExit} className="btn-icon h-10 w-10 shrink-0" aria-label="Thoát bài kiểm tra"><X size={18} /></button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-xs font-semibold text-ink-soft"><span className="truncate">{run.topicLabel}</span><span>Câu {i + 1}/{questions.length}</span></div>
                <div className="mt-1 flex gap-1">{questions.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k < answers.length ? (answers[k].correct ? 'bg-mint-500' : 'bg-coral-500') : k === i ? 'bg-sky-500' : 'bg-ink/10'}`} />)}</div>
              </div>
              {streak >= 2 && <span className="chip hidden bg-sun-100 text-ink sm:inline-flex"><Zap size={13} className="text-sun-500" /> {streak} liên tiếp</span>}
              <TimerRing left={left} total={run.seconds} paused={!ready || picked !== null} />
            </header>
            <AnimatePresence mode="wait">
              <motion.section key={i} initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ type: 'spring', damping: 24, stiffness: 260 }}
                className="mt-4 rounded-[2rem] bg-white p-4 shadow-lift sm:p-6">
                <Question q={q} picked={picked} answer={answer} region={profile.region} ready={ready}
                  onStatus={(state) => setMedia((current) => current[q.id] === state ? current : { ...current, [q.id]: state })} />
                {canSkip && !ready && picked === null && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-50 p-3 text-sm text-ink-soft">
                  <p role="status">Đang chờ video. Bạn có thể thử tải lại hoặc bỏ qua câu này.</p>
                  <button type="button" className="btn-ghost px-3 py-2" onClick={() => answer('__skip')}>Bỏ qua câu này</button>
                </div>}
              </motion.section>
            </AnimatePresence>
            <AnimatePresence>
              {picked !== null && (
                <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className={`sticky bottom-3 z-10 mt-3 flex flex-wrap items-center gap-3 rounded-3xl px-4 py-3 shadow-lift ${answers.at(-1)?.correct ? 'bg-mint-500 text-white' : 'bg-white text-ink'}`}>
                  {answers.at(-1)?.correct ? <CheckCircle2 /> : <XCircle className="text-coral-500" />}
                  <p className="min-w-0 flex-1 font-semibold">{picked === '__skip' ? 'Đã bỏ qua vì video chưa sẵn sàng.' : answers.at(-1)?.correct ? ['Chính xác!', 'Tuyệt vời!', 'Giỏi lắm!'][i % 3] : picked === '__timeout' ? `Hết giờ. Đáp án “${answerLabel}”` : `Chưa đúng. Đáp án “${answerLabel}”`}<span className={`block text-xs font-medium ${answers.at(-1)?.correct ? 'text-white/85' : 'text-ink-mute'}`}>Bấm “{i + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp'}” khi sẵn sàng.</span></p>
                  <button autoFocus className={`btn px-5 py-2.5 ${answers.at(-1)?.correct ? 'bg-white text-mint-600 hover:bg-white/90' : 'btn-primary'}`} onClick={next}>{i + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp'} <ArrowRight size={16} /></button>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <Result result={result} run={run} onExit={onExit} onRetry={onRetry} region={profile.region} equip={profile.equip} />
        )}
      </div>
    </motion.div>
  );
}

function TimerRing({ left, total, paused }) {
  if (!total) return <span className="chip bg-lilac-100 px-3 py-2 text-ink-soft"><InfinityIcon size={15} /></span>;
  const r = 17, c = 2 * Math.PI * r, f = Math.max(0, left / total), danger = left <= Math.min(5, total * 0.3);
  return (
    <span className="relative grid h-11 w-11 place-items-center" aria-label={`Còn ${Math.ceil(left)} giây`}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90"><circle cx="22" cy="22" r={r} fill="none" stroke="#E7ECF5" strokeWidth="5" /><circle cx="22" cy="22" r={r} fill="none" stroke={danger ? '#F2674E' : '#326AD8'} strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - f)} style={{ transition: 'stroke-dashoffset .1s linear' }} /></svg>
      <span className={`font-display text-sm font-bold ${danger ? 'text-coral-500' : 'text-ink'} ${paused ? 'opacity-50' : ''}`}>{Math.ceil(left)}</span>
    </span>
  );
}

function Question({ q, picked, answer, region, ready, onStatus }) {
  const sign = getSign(q.signId);
  const done = picked !== null;
  const tiles = !ONE_VIDEO.includes(q.type);
  const title = {
    video: 'Ký hiệu trong video là từ nào?',
    truefalse: <>Video này có phải ký hiệu “<span className="text-sky-600">{getSign(q.shown || q.signId).word}</span>”?</>,
    pickvideo: <>Video nào là ký hiệu “<span className="text-sky-600">{sign.word}</span>”?</>,
    situation: `${heroName()} nên dùng ký hiệu nào?`,
  }[q.type];
  const word = (id) => <span className="flex items-center gap-3"><SignIcon signId={id} size={36} /><span className="font-display text-xl font-bold">{getSign(id).word}</span></span>;
  const state = (id) => { const right = done && id === q.answer; return { right, wrong: done && picked === id && !right }; };
  const opt = (id, k, render) => {
    const { right, wrong } = state(id);
    return (
      <button key={id} onClick={() => answer(id)} disabled={done || !ready}
        className={`flex min-h-[64px] items-center gap-3 rounded-3xl px-4 py-3 text-left ring-2 transition ${right ? 'bg-mint-100 ring-mint-500' : wrong ? 'bg-coral-100 ring-coral-500' : 'bg-white ring-ink/10 hover:-translate-y-0.5 hover:ring-sky-400'} disabled:cursor-default`}>
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-sm font-bold ${right ? 'bg-mint-500 text-white' : wrong ? 'bg-coral-500 text-white' : 'bg-lilac-100 text-lilac-500'}`}>{right ? <Check size={16} /> : wrong ? <X size={16} /> : k + 1}</span>
        {render}
      </button>
    );
  };
  const T = TYPES.find((t) => t.id === q.type);
  return (
    <div>
      <p className="label flex items-center gap-1.5">{T && <><T.icon size={13} /> {T.label}</>}</p>
      <h2 className="mt-1 text-2xl font-bold leading-tight sm:text-3xl">{title}</h2>
      {q.type === 'situation' && <p className="mt-3 rounded-3xl bg-lilac-50 px-4 py-3 text-lg font-medium">“{sign.situation || meaningOf(sign)}”</p>}
      {q.type === 'pickvideo' && (sign.dictMeaning || sign.meaning) && <p className="mt-2 text-sm text-ink-soft">Gợi ý nghĩa: {meaningOf(sign)}</p>}
      {tiles ? (
        <VideoChoices className="mt-4" options={q.options} region={region} answer={q.answer} picked={picked} enabled={ready} onChoose={answer} onStatus={onStatus} />
      ) : (
        <div className="mobile-media-pair mt-4 grid gap-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <SignMedia signId={q.signId} region={region} hideLabel={!done} assessment onStatus={onStatus} />
          {q.type === 'truefalse' ? (
            <div className="grid content-center gap-3">
              <div className="flex items-center gap-3 rounded-3xl bg-lilac-50 p-3">{word(q.shown)}</div>
              <div className="grid grid-cols-2 gap-3">
                {opt('yes', 0, <span className="flex items-center gap-2 font-display text-xl font-bold"><ThumbsUp size={20} className="text-mint-600" /> Đúng</span>)}
                {opt('no', 1, <span className="flex items-center gap-2 font-display text-xl font-bold"><ThumbsDown size={20} className="text-coral-500" /> Sai</span>)}
              </div>
              {done && !q.truth && <p className="text-sm text-ink-soft">Video là ký hiệu “<b>{sign.word}</b>”.</p>}
            </div>
          ) : (
            <div className="grid content-start gap-2.5">{q.options.map((id, k) => opt(id, k, word(id)))}</div>
          )}
        </div>
      )}
    </div>
  );
}

function Result({ result, run, onExit, onRetry, region, equip }) {
  const pct = Math.round(result.ratio * 100);
  const wrong = result.answers.filter((a) => !a.correct);
  const [open, setOpen] = useState(wrong[0]?.id ?? null);
  const active = wrong.find((a) => a.id === open);
  const grade = pct === 100 ? 'Hoàn hảo!' : pct >= 80 ? 'Xuất sắc!' : pct >= 50 ? 'Khá tốt!' : 'Cố lên nhé!';
  const r = 52, c = 2 * Math.PI * r;
  return (
    <motion.section initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 22 }} className="relative overflow-hidden rounded-[2rem] bg-white p-5 shadow-lift sm:p-8">
      {pct >= 80 && <SuccessBurst />}
      <div className="grid items-center gap-6 md:grid-cols-[auto_1fr_auto]">
        <div className="relative mx-auto grid h-36 w-36 place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90"><circle cx="60" cy="60" r={r} fill="none" stroke="#EEF2F8" strokeWidth="12" /><motion.circle cx="60" cy="60" r={r} fill="none" stroke={pct >= 80 ? '#2FB67A' : pct >= 50 ? '#FFC83D' : '#F2674E'} strokeWidth="12" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - result.ratio) }} transition={{ duration: 1.1, ease: 'easeOut' }} /></svg>
          <div className="text-center"><p className="font-display text-4xl font-extrabold leading-none">{pct}%</p><p className="text-xs font-semibold text-ink-mute">{result.correct}/{result.total} câu</p></div>
        </div>
        <div className="text-center md:text-left">
          <p className="label">{run.topicLabel} · {run.seconds ? `${run.seconds}s/câu` : 'không giới hạn'}</p>
          <h2 className="mt-1 text-4xl font-extrabold">{grade}</h2>
          <div className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start">
            <span className="chip bg-sun-100 px-3 py-2 text-sm text-ink"><Sparkles size={15} className="text-sun-500" /> +{result.xp} XP{result.bonus ? ` (gồm thưởng ${result.bonus})` : ''}</span>
            <span className="chip bg-sky-50 px-3 py-2 text-sm text-sky-700"><Gauge size={15} /> {Math.round(result.durationMs / 1000)} giây</span>
            {result.mult > 1 && <span className="chip bg-mint-100 px-3 py-2 text-sm text-mint-600"><Zap size={15} /> Hệ số ×{result.mult}</span>}
          </div>
        </div>
        <div className="mx-auto w-28"><Mascot pose={pct >= 80 ? 'cheer' : pct >= 50 ? 'present' : 'think'} mood={pct >= 80 ? 'celebrate' : pct >= 50 ? 'happy' : 'encourage'} equip={equip} greet={false} /></div>
      </div>

      {wrong.length > 0 && (
        <div className="mt-6">
          <p className="label mb-2 flex items-center gap-1.5"><Eye size={14} /> Xem lại {wrong.length} câu chưa đúng</p>
          <div className="grid gap-3 md:grid-cols-[1fr_1.1fr]">
            <ul className="space-y-2">
              {wrong.map((a) => (
                <li key={a.id}>
                  <button onClick={() => setOpen(a.id)} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left ring-2 ${open === a.id ? 'bg-sky-50 ring-sky-400' : 'bg-lilac-50 ring-transparent'}`}>
                    <SignIcon signId={a.signId} size={36} /><span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold">{getSign(a.signId).word}</span><span className="text-[11px] text-ink-mute">Câu {a.id} · {a.skipped ? 'Đã bỏ qua' : a.timedOut ? 'Hết giờ' : 'Chọn chưa đúng'} · {TYPES.find((t) => t.id === a.type)?.label}</span></span>
                  </button>
                </li>
              ))}
            </ul>
            {active && <SignMedia key={open} signId={active.signId} region={region} compact />}
          </div>
        </div>
      )}
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <SpringButton className="btn-primary flex-1 py-3.5" onClick={onRetry}><RotateCcw size={18} /> Làm bài mới</SpringButton>
        <button className="btn-soft flex-1 py-3.5" onClick={onExit}><Settings2 size={18} /> Đổi cấu hình</button>
        <Link to="/dictionary" className="btn-ghost flex-1 py-3.5"><BookOpen size={18} /> Mở từ điển</Link>
      </div>
    </motion.section>
  );
}
