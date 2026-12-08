import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Camera, Check, Film, Gift, Home, RotateCcw, SkipForward, Sparkles, Swords, Volume2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Person } from '../art/Person';
import { Scene } from '../art/Scene';
import { StoryProps } from '../art/StoryProps';
import { CameraPractice, SuccessBurst } from '../components/CameraPractice';
import { ImmersiveFrame, useTypewriter } from '../components/Immersive';
import { SignMedia } from '../components/SignMedia';
import { Stars, SpringButton } from '../components/ui';
import { LEARNING_CONFIG } from '../data/config';
import { challengeOfTheme, STORY_BY_ID, storiesOfTheme } from '../data/stories';
import { getSign } from '../data/vocabulary';
import { challengeStatus, storyStatus } from '../lib/progress';
import { hasVietnameseVoice, playSfx, speak, stopSpeaking } from '../lib/sound';
import { useApp } from '../store/AppStore';

export default function StoryPlayer() {
  const { storyId } = useParams();
  const story = STORY_BY_ID[storyId];
  const app = useApp();
  const { profile, region } = app;
  if (!story) return <Navigate to="/library" replace />;
  const st = storyStatus(profile, region, story);
  if (st.status === 'locked') return <Navigate to={`/story/${story.id}`} replace />;
  return <Player key={story.id} story={story} startAt={st.status === 'in-progress' ? st.progress : 0} />;
}

function Player({ story, startAt }) {
  const app = useApp();
  const { profile, saveStoryPosition, completeMicroStory } = app;
  const navigate = useNavigate();
  const settings = profile.settings;
  const [index, setIndex] = useState(Math.min(startAt, story.scenes.length - 1));
  const [phase, setPhase] = useState(() => story.scenes[index].type === 'sign-review' ? 'sign-review' : 'narrate');
  const [paused, setPaused] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [results, setResults] = useState(() => (startAt > 0 ? profile.regions[profile.region]?.stories[story.id]?.partial ?? {} : {}));
  const [completion, setCompletion] = useState(null);
  const finished = useRef(false);
  const celebrationTimer=useRef(null);
  useEffect(()=>()=>{clearTimeout(celebrationTimer.current);stopSpeaking();},[]);
  const scene = story.scenes[index];
  const sign = scene.sign ? getSign(scene.sign) : null;
  const reduce = settings.reduceMotion;
  const tw = useTypewriter(scene.text ?? '', !reduce && scene.type !== 'sign-review');

  // Lưu vị trí để "Tiếp tục" sau này
  useEffect(() => { if (phase !== 'complete') saveStoryPosition(story.id, index, results); }, [index, results]); // eslint-disable-line react-hooks/exhaustive-deps

  // Đọc lời dẫn
  useEffect(() => {
    if (paused) return;
    if (phase === 'narrate' || phase === 'sign') {
      speak(phase === 'sign' ? scene.prompt : scene.text, { enabled: settings.narration, rate: settings.voiceRate });
    }
  }, [index, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = useCallback((i) => {
    clearTimeout(celebrationTimer.current);
    stopSpeaking();
    playSfx(settings.sfx, 'page');
    setIndex(i);
    setPhase(story.scenes[i].type === 'sign-review' ? 'sign-review' : 'narrate');
  }, [settings.sfx, story.scenes]);

  const next = useCallback(() => {
    if (paused || practiceOpen) return;
    if (phase === 'narrate') {
      if (!tw.complete) { tw.finish(); return; }
      if (sign && !results[sign.id]?.completed && !results[sign.id]?.skipped) { stopSpeaking(); setPhase('sign'); return; }
      if (index < story.scenes.length - 1) goTo(index + 1);
    }
  }, [paused, practiceOpen, phase, tw, sign, results, index, story.scenes.length, goTo]);

  const back = () => { if (index > 0 && phase !== 'complete') goTo(index - 1); };

  useEffect(() => {
    const onKey = (e) => {
      if (paused || practiceOpen) return;
      if(e.target?.closest?.('button,input,textarea,a,select,[role=dialog]'))return;
      if (['ArrowRight', 'Enter', ' '].includes(e.key) && phase === 'narrate') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft' && phase === 'narrate') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onPracticeComplete = ({ attempts, passes,mode }) => {
    setPracticeOpen(false);
    setResults((r) => ({ ...r, [sign.id]: { completed: true, attempts, passes,mode } }));
    setPhase('celebrate');
    celebrationTimer.current=setTimeout(() => { if (index < story.scenes.length - 1) goTo(index + 1); }, 1450);
  };
  const skip = () => {
    setResults((r) => ({ ...r, [sign.id]: { skipped: true, attempts: 0 } }));
    if (index < story.scenes.length - 1) goTo(index + 1);
  };

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const signResults = story.signs.map((id) => ({ id, ...(results[id] ?? { skipped: true, attempts: 0 }) }));
    const allDone = signResults.every((r) => r.completed);
    const quality = allDone && signResults.every((r) => r.attempts <= LEARNING_CONFIG.stars.maxAttemptsForQuality);
    const stars = 1 + Number(allDone) + Number(quality);
    const reward = completeMicroStory(story, { stars, results: signResults });
    playSfx(settings.sfx, 'success');
    speak(stars === 3 ? 'Tuyệt vời! Bạn đạt ba sao!' : 'Chúc mừng bạn đã hoàn thành câu chuyện!', { enabled: settings.narration, rate: settings.voiceRate });
    setCompletion({ stars, signResults, allDone, quality, ...reward });
    setPhase('complete');
  };

  const restart = () => { finished.current = false; setResults({}); setCompletion(null); goTo(0); };
  const progress = story.scenes.map((_, i) => (phase === 'complete' || i < index ? 'done' : i === index ? 'current' : 'todo'));
  const mascotState = phase === 'celebrate' ? { pose: 'cheer', mood: 'celebrate' } : phase === 'sign' ? { pose: 'think', mood: 'thinking' } : scene.mascot ?? { pose: 'idle', mood: 'happy' };

  return (
    <ImmersiveFrame title={story.title} progress={progress} paused={paused} setPaused={setPaused} onExit={() => navigate(`/story/${story.id}`)} onRestart={restart}>
      {/* Bối cảnh */}
      <div className={`absolute inset-0 overflow-hidden transition duration-500 ${practiceOpen ? 'scale-[1.02] blur-[2px] brightness-90' : ''}`} style={{perspective:1400}}>
        <AnimatePresence mode="sync">
          <motion.div key={index} className="scene-page absolute inset-0" initial={{ opacity:0,rotateY:reduce?0:-14,x:reduce?0:28,scale:reduce?1:1.02 }} animate={{ opacity:1,rotateY:0,x:0,scale:1 }} exit={{ opacity:0,rotateY:reduce?0:18,x:reduce?0:-30 }} transition={{ duration:reduce ? .15 : .6,ease:[.25,.72,.3,1] }}>
            <Scene name={scene.bg} time={scene.time} className="h-full w-full" interactive={!reduce} />
            {!reduce&&<motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#192C4D]/25 via-white/10 to-transparent" initial={{opacity:.9}} animate={{opacity:0}} transition={{duration:.65}}/>}
          </motion.div>
        </AnimatePresence>
        <StoryProps story={story} index={index} phase={phase} signId={scene.sign}/>

        {/* Nhân vật */}
        <div className="absolute inset-x-0 bottom-[22%] flex items-end justify-center gap-[2vw] px-4 sm:bottom-[16%] md:justify-start md:pl-[8%]">
          <motion.div initial={{ x: reduce ? 0 : -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', damping: 18 }} className="aspect-square h-[29vh] max-w-[43vw] shrink-0 sm:h-[42vh]">
            <Mascot pose={mascotState.pose} mood={mascotState.mood} equip={profile.equip} greet={index === 0 && phase === 'narrate'} animate={!paused && !reduce} className="block h-full w-full" />
          </motion.div>
          <AnimatePresence>
            {(scene.cast ?? []).map((c, i) => (
              <motion.div key={`${index}-${c}`} initial={{ x: reduce ? 0 : 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 + i * 0.1, type: 'spring', damping: 18 }} className="bob" style={{ animationDelay: `${i * 0.7}s` }}>
                <Person id={c} mood={phase === 'celebrate' ? 'happy' : scene.castMoods?.[c]} className="h-[23vh] max-h-[300px] w-auto max-w-[23vw] sm:h-[34vh]" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Lời dẫn */}
      <AnimatePresence mode="wait">
        {phase === 'narrate' && (
          <motion.div key={`n-${index}`} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="story-caption absolute inset-x-0 bottom-0 z-20">
            <div className="mx-auto flex max-w-4xl items-center gap-2 rounded-4xl bg-white/95 p-2.5 shadow-lift sm:gap-3 sm:p-4 lg:backdrop-blur">
              <button className="btn-icon h-12 w-12 shrink-0" onClick={back} disabled={index === 0} aria-label="Cảnh trước"><ArrowLeft size={20} /></button>
              <button className="story-caption-text flex min-h-[64px] min-w-0 flex-1 items-center gap-3 text-left" onClick={next} aria-live="polite">
                {hasVietnameseVoice() && <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-600 sm:flex" onClick={(e) => { e.stopPropagation(); speak(scene.text, { enabled: true, rate: settings.voiceRate }); }} role="button" aria-label="Đọc lại"><Volume2 size={18} /></span>}
                <span className="font-display text-base font-semibold leading-snug sm:text-2xl">{tw.shown}<span className={tw.complete ? 'hidden' : 'animate-pulse'}>▍</span></span>
              </button>
              <SpringButton className="btn-primary h-14 w-14 shrink-0 rounded-full p-0" onClick={next} aria-label={sign && !results[sign.id] ? 'Đến tình huống' : 'Cảnh tiếp theo'}><ArrowRight size={24} /></SpringButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tình huống ký hiệu */}
      <AnimatePresence>
        {phase === 'sign' && sign && !practiceOpen && (
          <motion.div className="story-sign-layer absolute inset-0 z-20 flex items-end justify-end bg-ink/20 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.section initial={{ x: reduce ? 0 : 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ type: 'spring', damping: 24 }}
              className="story-sign-card max-h-full w-full max-w-md overflow-y-auto overscroll-contain rounded-5xl bg-white p-4 shadow-lift sm:mr-[2vw] sm:p-6" aria-label={`Học ký hiệu ${sign.word}`}>
              <p className="flex items-center gap-2 text-sm font-semibold text-sky-600"><Sparkles size={16} /> {sign.kind==='vsl'?'Tình huống giao tiếp':'Nhiệm vụ AI trong truyện'}</p>
              <p className="mt-1 text-ink-soft">{scene.prompt}</p>
              <h2 className="mt-3 text-4xl font-extrabold text-ink">{sign.word}</h2>
              <p className="text-ink-soft">{sign.meaning}</p>
              {sign.kind==='sequence'&&<div className="mt-2 flex flex-wrap gap-1.5">{sign.sequence.map((token,i)=><span key={i} className="grid h-9 w-9 place-items-center rounded-xl bg-sky-100 font-display text-xl font-bold text-sky-700">{token}</span>)}</div>}
              <SignMedia signId={sign.id} region={profile.region} className="mt-4" compact />
              <p className="mt-3 text-xs text-ink-mute">Xem video mẫu, sau đó bật camera: AI trên máy so khớp động tác của bạn với video mẫu và chấm độ chính xác theo thời gian thực. Đạt từ {Math.round(LEARNING_CONFIG.practice.accuracyThreshold * 100)}% và giữ ổn định {(LEARNING_CONFIG.practice.holdMs / 1000).toFixed(1).replace('.', ',')} giây là qua.</p>
              <div className="mt-4 flex flex-col gap-2">
                <SpringButton className="btn-primary py-4 text-lg" onClick={() => setPracticeOpen(true)}><Camera size={20} /> Thực hành cùng AI</SpringButton>
                <button className="btn px-3 py-2 text-sm text-ink-soft hover:bg-ink/5" onClick={skip}><SkipForward size={16} /> Bỏ qua ký hiệu này (không nhận sao)</button>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'celebrate' && (
          <motion.div className="pointer-events-none absolute inset-x-0 top-[18%] z-20 flex justify-center" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
            <span className="rounded-full bg-white px-6 py-3 font-display text-2xl font-bold text-mint-600 shadow-lift">Tuyệt lắm! Câu chuyện tiếp tục…</span>
            {!reduce&&<SuccessBurst className="-inset-y-24"/>}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'sign-review' && <StorySignReview signs={story.signs} region={profile.region} paused={paused} onFinish={finish} />}
      </AnimatePresence>

      <AnimatePresence>{phase === 'complete' && completion && <Completion story={story} data={completion} onRestart={restart} />}</AnimatePresence>

      <CameraPractice open={practiceOpen} signId={sign?.id} onClose={() => setPracticeOpen(false)} onComplete={onPracticeComplete} title={`${story.title} · Thực hành`} />
    </ImmersiveFrame>
  );
}

function StorySignReview({ signs, region, paused, onFinish }) {
  return (
    <motion.div className="immersive-content absolute inset-x-0 bottom-0 z-20 flex overflow-y-auto overscroll-contain"
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <section aria-labelledby="story-sign-review" className="mx-auto my-auto w-full max-w-5xl rounded-5xl bg-gradient-to-br from-white via-[#F7F9FF] to-[#EDF5FC] p-4 shadow-lift ring-1 ring-white sm:p-7">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sky-100 text-sky-700 sm:h-14 sm:w-14"><Film size={24} aria-hidden="true" /></span>
          <div>
            <h2 id="story-sign-review" className="text-2xl font-extrabold sm:text-4xl">Ôn lại {signs.length} ký hiệu</h2>
            <p className="mt-0.5 text-sm text-ink-soft">Xem lại các động tác và thử làm theo video mẫu.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:mt-6 sm:grid-cols-3 sm:gap-4">
          {signs.map((id) => <SignMedia key={id} signId={id} region={region} autoPlay={!paused} review />)}
        </div>
        <div className="mt-4 flex justify-end sm:mt-6">
          <SpringButton className="btn-primary w-full px-6 py-3 sm:w-auto" onClick={onFinish}>Hoàn thành bài học <ArrowRight size={18} /></SpringButton>
        </div>
      </section>
    </motion.div>
  );
}

function Completion({ story, data, onRestart }) {
  const { profile, region } = useApp();
  const navigate = useNavigate();
  const list = storiesOfTheme(story.themeId);
  const nextStory = list[list.findIndex((s) => s.id === story.id) + 1];
  const challenge = challengeOfTheme(story.themeId);
  const chOpen = challengeStatus(profile, region, challenge).status === 'unlocked';
  const criteria = [
    ['Hoàn thành đủ các ký hiệu', data.allDone],
    ['Hoàn thành nhiệm vụ trong số lượt mục tiêu', data.quality],
    ['Hoàn tất phần ôn ký hiệu', true],
  ];
  return (
    <motion.div className="immersive-results absolute inset-0 z-30 flex justify-center overflow-y-auto overscroll-contain bg-ink/45 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.section initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', damping: 20 }} className="relative my-auto w-full max-w-3xl overflow-hidden rounded-5xl bg-white" aria-label="Hoàn thành câu chuyện">
        <div className="relative h-40 overflow-hidden sm:h-48">
          <Scene name={story.cover} className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-white to-white/0" />
          <div className="absolute bottom-0 left-1/2 w-32 -translate-x-1/2 translate-y-6 sm:w-40"><Mascot pose="cheer" mood="celebrate" equip={profile.equip} /></div>
        </div>
        <div className="p-6 pt-8 text-center sm:p-8">
          <p className="label">Hoàn thành Micro Story</p>
          <h2 className="mt-1 text-4xl font-extrabold">{data.stars === 3 ? 'Xuất sắc!' : data.stars >= 1 ? 'Chúc mừng bạn!' : 'Bạn đã đi hết câu chuyện!'}</h2>
          <p className="text-ink-soft">“{story.title}”</p>
          <div className="mt-4 flex justify-center gap-2">
            {[0, 1, 2].map((i) => (
              <motion.span key={i} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3 + i * 0.25, type: 'spring' }}>
                <Stars value={i < data.stars ? 1 : 0} max={1} size={52} />
              </motion.span>
            ))}
          </div>
          <div className="mx-auto mt-4 grid grid-cols-1 max-w-xl gap-2 text-left sm:grid-cols-3">
            {criteria.map(([l, ok]) => <p key={l} className={`flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium ${ok ? 'bg-mint-100 text-mint-600' : 'bg-ink/5 text-ink-soft'}`}>{ok ? <Check size={16} /> : <X size={16} />}{l}</p>)}
          </div>
          <div className="mx-auto mt-5 max-w-xl rounded-4xl bg-lilac-50 p-4 text-left">
            <p className="font-semibold">Ký hiệu đã học</p>
            <ul className="mt-2 space-y-1.5">
              {data.signResults.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{getSign(r.id).word}</span>
                  <span className={`chip ${r.completed ? 'bg-mint-100 text-mint-600' : 'bg-sun-100 text-ink'}`}>{r.completed ? `${r.mode==='ai'?'AI local':r.mode==='demo'?'Demo':r.mode==='self'?'Tự luyện':'Đã luyện'} · ${r.attempts} lượt` : 'Đã bỏ qua – hãy luyện lại sau'}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="chip bg-sun-100 px-4 py-2 text-base text-ink"><Sparkles size={16} className="text-sun-500" /> +{data.xp} XP</span>
            {data.item && <span className="chip bg-lilac-100 px-4 py-2 text-base text-lilac-500"><Gift size={16} /> {data.item.name}</span>}
          </div>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            {nextStory ? (
              <button className="btn-primary px-6 py-3.5" onClick={() => navigate(`/play/${nextStory.id}`, { replace: true })}><BookOpen size={18} /> Câu chuyện tiếp theo</button>
            ) : chOpen ? (
              <button className="btn bg-coral-500 px-6 py-3.5 text-white hover:bg-coral-500/90" onClick={() => navigate(`/challenge/${challenge.id}`, { replace: true })}><Swords size={18} /> Vào Story Challenge</button>
            ) : null}
            <button className="btn-ghost px-6 py-3.5" onClick={onRestart}><RotateCcw size={18} /> Học lại</button>
            <button className="btn-ghost px-6 py-3.5" onClick={() => navigate(`/theme/${story.themeId}`)}><Home size={18} /> Về thư viện</button>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}
