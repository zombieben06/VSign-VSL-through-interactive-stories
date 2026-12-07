import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, Film, Flag, Medal, Timer, Trophy, UserRound, Users, X, Zap } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Avatar } from '../ui';
import { getSign } from '../../data/vocabulary';
import { regionLabel } from '../../data/config';
import { BOT_LEVELS, compareRacers, makeBot, makeRace, newRoom, normalizeRoom, RACE_LENGTH, RACE_SECONDS, raceTotals, roomRace, roomRegion } from '../../lib/arena';
import { playSfx } from '../../lib/sound';
import { useApp } from '../../store/AppStore';
import { ArenaVideo, GameHeader, spring, useArenaMotion } from './ArenaUI';
import { GameResult } from './GameResult';
import { useArenaRoom } from './useArenaRoom';

const LIMIT = RACE_SECONDS * 1000;
const STOP = '__timeout';
const SKIP = '__skip';
const EMPTY_SCORE = { correct: 0, elapsed: 0, answered: 0 };

export function RaceGame({ words, region, manifest }) {
  const { profile } = useApp();
  const [params, setParams] = useSearchParams();
  const [botRun, setBotRun] = useState(null);
  const [level, setLevel] = useState('medium');
  const [join, setJoin] = useState('');
  const [error, setError] = useState('');
  const rawRoom = params.get('phong');
  const code = normalizeRoom(rawRoom);

  function openRoom(value) {
    const normalized = normalizeRoom(value);
    if (!normalized) { setError('Nhập mã phòng gồm 6 ký tự.'); return; }
    setError('');
    setBotRun(null);
    setParams({ phong: normalized });
  }

  function startBot() {
    const questions = makeRace(words, region);
    if (questions.length !== RACE_LENGTH) { setError('Chưa đủ video phù hợp để mở trận đua.'); return; }
    setError('');
    setBotRun({ questions, moves: makeBot(level), name: 'Bot · ' + BOT_LEVELS[level].label });
  }

  function quitRoom() {
    setParams({});
    setError('');
  }

  return (
    <>
      <GameHeader icon={Flag} title="Đua ký hiệu" description="Mười câu có video. Mỗi câu đúng đưa bạn tiến thêm một đoạn trên đường đua." />
      {code ? <RoomGame key={code} code={code} manifest={manifest} profile={profile} onExit={quitRoom} />
        : botRun ? <RaceBattle questions={botRun.questions} bot={botRun.moves} opponent={{ name: botRun.name, robot: true }}
          manifest={manifest} region={region} onReplay={() => setBotRun(null)} />
        : <section className="arena-race-lobby" aria-label="Chọn đối thủ">
          <div className="arena-panel arena-race-setup">
            <RaceRobot /><h2>Đấu với Bot AI</h2>
            <p>Mỗi cấp độ có tốc độ và tỷ lệ trả lời đúng khác nhau.</p>
            <div className="arena-bot-levels">
              {Object.entries(BOT_LEVELS).map(([id, item]) => <button key={id} type="button" aria-pressed={level === id} onClick={() => setLevel(id)}>{item.label}</button>)}
            </div>
            <button type="button" onClick={startBot} className="btn-primary mt-4"><Zap size={17} /> Bắt đầu đua</button>
          </div>
          <div className="arena-panel arena-race-setup arena-friends">
            <Users size={28} aria-hidden="true" /><h2>Tạo phòng mời bạn bè</h2>
            <p>Phòng mô phỏng đồng bộ hai tab trong cùng một trình duyệt.</p>
            <button type="button" className="btn-primary mt-4" onClick={() => openRoom(newRoom(region))}><Users size={17} /> Tạo phòng</button>
            <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); openRoom(join); }}>
              <label className="min-w-[8rem] flex-1 text-sm font-bold">Mã phòng<input className="input mt-1 px-3 py-2 uppercase" value={join} placeholder="Nhập mã 6 ký tự" maxLength={6}
                onChange={(event) => { setJoin(event.target.value.toUpperCase()); setError(''); }} spellCheck={false} autoComplete="off" /></label>
              <button type="submit" className="btn-ghost px-4 py-2.5">Vào phòng</button>
            </form>
          </div>
          {(error || (rawRoom && !code)) && <p className="text-sm font-bold text-coral-600 sm:col-span-2" role="alert">{error || 'Link mời có mã phòng chưa hợp lệ.'}</p>}
        </section>}
    </>
  );
}

function RoomGame({ code, manifest, profile, onExit }) {
  const room = useArenaRoom(code, profile.name, profile.avatar);
  const [copyState, setCopyState] = useState('');
  const invite = useRef(null);
  const region = roomRegion(code);
  const questions = useMemo(() => roomRace(code, room.raceId), [code, room.raceId]);
  const link = new URL(window.location.href);
  link.hash = '/tro-choi/dua-ky-hieu?phong=' + code;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link.href);
      setCopyState('Đã sao chép link mời.');
    } catch {
      invite.current?.select();
      setCopyState('Bạn có thể sao chép link trong ô bên dưới.');
    }
  }

  return (
    <>
      <section className="arena-panel arena-room" aria-label="Phòng đua mô phỏng">
        <div>
          <p className="text-xs font-bold text-ink-soft">Phòng mô phỏng · {regionLabel(region)}</p>
          <h2 className="mt-1 text-2xl font-black">Mã phòng <span className="arena-room-code">{code}</span></h2>
          <p className="mt-1 text-sm text-ink-soft" role="status">{!room.supported ? 'Trình duyệt này chưa hỗ trợ đồng bộ hai tab.' : room.peer ? 'Đã ghép với ' + room.peer.name : 'Mở link ở tab thứ hai để vào phòng.'}</p>
        </div>
        <div className="arena-room-invite">
          <input ref={invite} aria-label="Link mời vào phòng" value={link.href} readOnly className="input min-w-0 px-3 py-2 text-sm" />
          <button type="button" className="btn-soft whitespace-nowrap px-3 py-2" onClick={copy}><Copy size={16} /> Sao chép</button>
          {copyState && <p className="basis-full text-xs text-ink-soft" role="status">{copyState}</p>}
        </div>
        {!room.raceId && <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={room.start} disabled={!room.host} className="btn-primary px-4 py-2.5"><Flag size={16} /> Bắt đầu trận</button>
          <button type="button" className="arena-light-button" onClick={onExit}>Rời phòng</button>
          {room.peer && !room.host && <p className="text-xs text-ink-soft">Đang chờ chủ lượt bấm bắt đầu.</p>}
        </div>}
      </section>
      {room.raceId && <RaceBattle key={room.raceId} questions={questions} manifest={manifest} region={region}
        opponent={room.peer ?? { name: 'Bạn chơi', avatar: 1 }} remoteScore={room.opponent} disconnected={room.disconnected}
        onProgress={room.publish} onReplay={room.host ? room.start : undefined} onExit={onExit} />}
    </>
  );
}

function RaceBattle({ questions, region, manifest, bot, opponent, remoteScore, disconnected, onProgress, onReplay, onExit }) {
  const { profile } = useApp();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [botAnswers, setBotAnswers] = useState([]);
  const player = useMemo(() => raceTotals(answers), [answers]);
  const programmed = useMemo(() => raceTotals(botAnswers), [botAnswers]);
  const rival = bot ? programmed : remoteScore ?? EMPTY_SCORE;
  useEffect(() => { onProgress?.(player); }, [player, onProgress]);
  const complete = index >= questions.length;
  const otherDone = rival.answered >= RACE_LENGTH;
  const winner = complete && otherDone ? compareRacers(player, rival) : 0;
  const fast = answers.at(-1)?.correct && answers.at(-1)?.elapsed <= 2450 && answers.length > index;
  const title = !otherDone ? 'Bạn đã hoàn thành!' : winner > 0 ? 'Bạn giành cúp VSign!' : winner < 0 ? opponent.name + ' dẫn đầu' : 'Hai bên về đích ngang nhau!';

  return (
    <>
      <RaceTrack name={profile.name} avatar={profile.avatar} equip={profile.equip} player={player} opponent={opponent} rival={rival} fast={fast} />
      {complete ? <GameResult title={title} icon={otherDone && winner > 0 ? Trophy : Medal}
        description={otherDone ? 'Thứ hạng dựa vào số câu đúng, rồi đến tổng thời gian trả lời.' : disconnected ? 'Bạn chơi đã rời phòng.' : 'Đang chờ bên kia hoàn thành để xếp hạng.'}
        stats={[
          { label: 'Bạn', value: player.correct + '/' + RACE_LENGTH, icon: UserRound, emphasis: true },
          { label: 'Đối thủ', value: rival.correct + '/' + RACE_LENGTH, icon: Flag },
          { label: 'Thời gian trả lời', value: (player.elapsed / 1000).toFixed(1) + ' giây', icon: Timer },
        ]} onReplay={bot || otherDone ? onReplay : undefined}>
        {onExit && <button type="button" className="arena-result-action" onClick={onExit}>Rời phòng</button>}
      </GameResult> : <RaceTurn key={questions[index].id} question={questions[index]} index={index} region={region} manifest={manifest} botMove={bot?.[index]}
        onAnswer={(answer) => setAnswers((current) => current.length === index ? [...current, answer] : current)}
        onBot={(answer) => setBotAnswers((current) => current.length === index ? [...current, answer] : current)}
        onAdvance={() => setIndex((current) => current === index ? current + 1 : current)} />}
    </>
  );
}

function RaceTrack({ name, avatar, equip, player, opponent, rival, fast }) {
  const animated = useArenaMotion();
  const racers = [
    { name, avatar, equip, score: player, player: true },
    { ...opponent, score: rival },
  ];
  return (
    <section className={`arena-track ${fast && animated ? 'is-fast' : ''}`} aria-label="Đường đua">
      <div className="arena-track-banner">
        <h2><Flag size={17} aria-hidden="true" /> Đường đua ký hiệu</h2>
      </div>
      <div className="arena-track-course">
        <div className="arena-track-markers" aria-hidden="true"><span>Xuất phát</span><span>Về đích</span></div>
        {racers.map((racer, i) => (
          <div key={i} className={`arena-lane ${racer.player ? 'arena-lane-player' : 'arena-lane-rival'}`}>
            <span className="arena-lane-label"><b title={racer.name}>{racer.name}</b><span>{racer.score.correct} / {RACE_LENGTH} đúng</span></span>
            <div className="arena-lane-road">
              <div className="arena-lane-track" role="progressbar" aria-label={racer.name} aria-valuemin={0} aria-valuemax={RACE_LENGTH} aria-valuenow={racer.score.correct}>
                <motion.div className="arena-lane-fill" initial={false} animate={{ width: (racer.score.correct / RACE_LENGTH * 100) + '%' }} transition={animated ? spring : { duration: 0 }} />
                <motion.div className="arena-racer" initial={false} animate={{ left: (racer.score.correct / RACE_LENGTH * 100) + '%' }} transition={animated ? spring : { duration: 0 }}>
                  {racer.robot ? <RaceRobot /> : <Avatar index={racer.avatar} equip={racer.equip} size={34} />}
                </motion.div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function RaceRobot() {
  return <span className="arena-robot" aria-hidden="true">
    <span className="arena-robot-antenna" /><span className="arena-robot-helmet"><span className="arena-robot-visor" /></span>
  </span>;
}

function RaceTurn({ question, index, region, manifest, botMove, onAnswer, onBot, onAdvance }) {
  const { profile } = useApp();
  const [media, setMedia] = useState({});
  const [choice, setChoice] = useState(null);
  const [left, setLeft] = useState(LIMIT);
  const [waiting, setWaiting] = useState(false);
  const [botSettled, setBotSettled] = useState(!botMove);
  const answered = useRef(false);
  const rivalDone = useRef(false);
  const clock = useRef({ elapsed: 0, began: null });
  const callbacks = useRef(null);
  callbacks.current = { onAnswer, onBot, onAdvance };
  const clipIds = question.type === 'recognize' ? [question.signId] : question.options;
  const ready = clipIds.every((id) => media[id] === 'ready');
  const failed = clipIds.some((id) => media[id] === 'error');
  const sign = getSign(question.signId);

  const finishBot = useCallback((answer) => {
    if (rivalDone.current || !botMove) return;
    rivalDone.current = true;
    setBotSettled(true);
    callbacks.current.onBot(answer);
  }, [botMove]);

  const finish = useCallback((id) => {
    if (answered.current || (id !== SKIP && !ready)) return;
    answered.current = true;
    const timer = clock.current;
    const elapsed = id === SKIP || id === STOP ? LIMIT : Math.min(LIMIT, timer.elapsed + (timer.began === null ? 0 : performance.now() - timer.began));
    const correct = id === question.signId;
    if (id === SKIP) finishBot({ correct: false, elapsed: LIMIT });
    setChoice(id);
    setLeft(LIMIT - elapsed);
    callbacks.current.onAnswer({ correct, elapsed: Math.round(elapsed) });
    playSfx(profile.settings.sfx, correct ? 'correct' : 'wrong');
  }, [ready, question.signId, profile.settings.sfx, finishBot]);

  useEffect(() => {
    if (ready || choice !== null) return;
    const timer = setTimeout(() => setWaiting(true), 7000);
    return () => clearTimeout(timer);
  }, [ready, choice]);

  useEffect(() => {
    if (!ready || choice !== null) return;
    const timer = clock.current;
    timer.began = performance.now();
    const tick = setInterval(() => {
      const remaining = Math.max(0, LIMIT - timer.elapsed - (performance.now() - timer.began));
      setLeft(remaining);
      if (remaining === 0) finish(STOP);
    }, 100);
    return () => {
      clearInterval(tick);
      timer.elapsed += performance.now() - timer.began;
      timer.began = null;
    };
  }, [ready, choice, finish]);

  useEffect(() => {
    if (!ready || !botMove || rivalDone.current) return;
    const timer = setTimeout(() => finishBot(botMove), botMove.elapsed);
    return () => clearTimeout(timer);
  }, [ready, botMove, finishBot]);

  useEffect(() => {
    if (choice === null || !botSettled) return;
    const timer = setTimeout(() => callbacks.current.onAdvance(), 1000);
    return () => clearTimeout(timer);
  }, [choice, botSettled]);

  function report(id, status) {
    setMedia((current) => current[id] === status ? current : { ...current, [id]: status });
  }

  const option = (id, position, video) => {
    const graded = choice !== null;
    const right = graded && id === question.signId;
    const wrong = graded && id === choice && !right;
    return (
      <div key={id} className={`arena-race-option ${right ? 'is-correct' : ''} ${wrong ? 'is-wrong' : ''}`}>
        {video && <ArenaVideo signId={id} region={region} manifest={manifest} dense masked={!graded} label={'Video đáp án ' + (position + 1)} onStatus={(status) => report(id, status)} />}
        <button type="button" disabled={!ready || graded} onClick={() => finish(id)}>
          {right && <Check size={17} />}{wrong && <X size={17} />}
          {video && !graded ? 'Chọn video ' + (position + 1) : getSign(id).word}
        </button>
      </div>
    );
  };

  return (
    <motion.section className="arena-panel arena-race-question" initial={{ opacity: 0 }} animate={{ opacity: 1 }} aria-label={'Câu đua ' + (index + 1)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-ink-soft">Câu {index + 1}/{RACE_LENGTH}</p>
        <p className="arena-race-time" aria-label={'Còn ' + Math.ceil(left / 1000) + ' giây'}><Timer size={16} />{Math.ceil(left / 1000)} giây</p>
      </div>
      <div className={`arena-race-clock ${left <= 3500 && choice === null ? 'is-urgent' : ''}`}><div style={{ width: (left / LIMIT * 100) + '%' }} /></div>
      <h2 className="mt-4 text-2xl font-black sm:text-3xl">{question.type === 'recognize' ? 'Video thể hiện ký hiệu nào?' : 'Chọn ký hiệu cho tình huống'}</h2>
      {question.type === 'video' && <p className="arena-race-situation">{sign.situation || sign.meaning}</p>}
      {question.type === 'recognize'
        ? <div className="arena-race-recognize">
            <ArenaVideo signId={sign.id} region={region} manifest={manifest} label="Video câu hỏi" masked={choice === null} onStatus={(status) => report(sign.id, status)} />
            <div className="grid content-start gap-2">{question.options.map((id, i) => option(id, i, false))}</div>
          </div>
        : <div className="arena-race-videos">{question.options.map((id, i) => option(id, i, true))}</div>}
      {choice === null && !ready && (failed || waiting) && <div className="arena-race-feedback"><p role="status">Đồng hồ đang chờ video.</p><button type="button" onClick={() => finish(SKIP)} className="btn-ghost px-4 py-2">Bỏ qua câu</button></div>}
      {choice !== null && <div className="arena-race-feedback" role="status">
        <p>{choice === SKIP ? 'Đã bỏ qua.' : choice === STOP ? 'Hết giờ. Đáp án là “' + sign.word + '”.' : choice === sign.id ? 'Chính xác! Tiến lên một đoạn.' : 'Đáp án là “' + sign.word + '”.'}</p>
        <span>{botSettled ? 'Sắp chuyển câu…' : 'Bot đang trả lời…'}</span>
      </div>}
    </motion.section>
  );
}
