import { AnimatePresence, motion } from 'framer-motion';
import { Clock3, Flame, Layers3, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LEARNING_CONFIG } from '../../data/config';
import { getSign } from '../../data/vocabulary';
import { MATCH_PAIRS, makeMatch } from '../../lib/arena';
import { playSfx } from '../../lib/sound';
import { useApp } from '../../store/AppStore';
import { ArenaVideo, GameHeader, spring, timerText, useArenaMotion } from './ArenaUI';
import { GameResult } from './GameResult';

const XP = LEARNING_CONFIG.rewards.gameMatchXP;

export function MatchGame({ words, studied, region, manifest }) {
  const [deal, setDeal] = useState(() => ({ round: 0, cards: makeMatch(words, region, studied) }));
  const restart = () => setDeal((current) => ({ round: current.round + 1, cards: makeMatch(words, region, studied) }));
  return <MatchRound key={deal.round} cards={deal.cards} region={region} manifest={manifest} restart={restart} />;
}

function MatchRound({ cards, region, manifest, restart }) {
  const { profile, rewardGameMatch } = useApp();
  const animated = useArenaMotion();
  const [videoStatus, setVideoStatus] = useState({});
  const [picked, setPicked] = useState(null);
  const [matched, setMatched] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [message, setMessage] = useState('');
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const board = useRef(null);
  const start = useRef(Date.now());
  const delay = useRef(null);
  const locked = useRef(false);

  useEffect(() => {
    if (finished || !cards.length) return;
    const timer = setInterval(() => setElapsed(Date.now() - start.current), 250);
    return () => clearInterval(timer);
  }, [finished, cards.length]);
  useEffect(() => () => clearTimeout(delay.current), []);

  function center(index) {
    const outer = board.current.getBoundingClientRect();
    const tile = board.current.querySelector('[data-arena-slot="' + index + '"]').getBoundingClientRect();
    return { x: tile.left - outer.left + tile.width / 2, y: tile.top - outer.top + tile.height / 2 };
  }

  function select(card, index) {
    if (locked.current || matched.includes(card.signId)) return;
    if (picked?.card.id === card.id) { setPicked(null); return; }
    if (!picked || picked.card.kind === card.kind) { setPicked({ card, index }); return; }
    const videoId = card.kind === 'video' ? card.id : picked.card.id;
    if (videoStatus[videoId] !== 'ready') { setMessage('Hãy chờ video sẵn sàng rồi ghép cặp.'); return; }

    locked.current = true;
    const correct = picked.card.signId === card.signId;
    const a = center(picked.index);
    const b = center(index);
    setFeedback({ correct, ids: [picked.card.id, card.id], a, b });
    playSfx(profile.settings.sfx, correct ? 'correct' : 'wrong');
    setMessage(correct ? 'Ghép đúng. Cộng ' + XP + ' XP.' : 'Hai thẻ chưa khớp. Xem lại video rồi thử tiếp.');
    if (correct) {
      const streak = combo + 1;
      setCombo(streak);
      setBest(Math.max(streak, best));
      rewardGameMatch();
    } else {
      setCombo(0);
    }
    delay.current = setTimeout(() => {
      if (correct) {
        setMatched([...matched, card.signId]);
        if (matched.length + 1 === MATCH_PAIRS) {
          setElapsed(Date.now() - start.current);
          setFinished(true);
          playSfx(profile.settings.sfx, 'success');
        }
      }
      setPicked(null);
      setFeedback(null);
      locked.current = false;
    }, correct ? 590 : 500);
  }

  const header = <GameHeader icon={Layers3} title="Nối thẻ đồng nghĩa" description="Xem ký hiệu đang chạy và ghép với thẻ từ cùng nghĩa. Chạm vào khung hình để xem gần.">
    {!finished && <div className="arena-hud">
      <span><Clock3 size={16} /> {timerText(elapsed)}</span>
      <span><Layers3 size={16} /> {matched.length}/{MATCH_PAIRS} cặp</span>
      <span><Flame size={16} /> Combo {combo}</span>
    </div>}
  </GameHeader>;

  if (finished) return <>{header}<GameResult title="Ghép đủ 8 cặp!" description="Bạn đã nối đúng cả từ lẫn động tác."
    stats={[
      { label: 'Thời gian', value: timerText(elapsed), icon: Clock3 },
      { label: 'Combo cao nhất', value: best, icon: Flame },
      { label: 'XP đã nhận', value: '+' + MATCH_PAIRS * XP, icon: Zap, emphasis: true },
    ]} onReplay={restart} /></>;
  if (!cards.length) return <>{header}<p className="arena-panel p-5">Chưa đủ tám ký hiệu khác nhau có video cho lượt này.</p></>;

  const curve = feedback?.correct ? 'M ' + feedback.a.x + ' ' + feedback.a.y + ' Q ' + (feedback.a.x + feedback.b.x) / 2 + ' ' + ((feedback.a.y + feedback.b.y) / 2 - 32) + ' ' + feedback.b.x + ' ' + feedback.b.y : '';
  return (
    <>
      {header}
      <section className="arena-panel arena-match-panel" aria-label="Ma trận nối thẻ 4 nhân 4">
        <div className="arena-match-top">
          <p><Sparkles size={16} /> Ghép đúng một cặp nhận <b>+{XP} XP</b></p>
          <button type="button" className="arena-light-button" onClick={restart}><RotateCcw size={15} /> Ván mới</button>
        </div>
        <div ref={board} className="arena-match-grid">
          {cards.map((card, index) => {
            const cleared = matched.includes(card.signId);
            const active = picked?.card.id === card.id;
            const reaction = feedback?.ids.includes(card.id) ? (feedback.correct ? 'correct' : 'wrong') : '';
            return (
              <div key={card.id} data-arena-slot={index} className="arena-match-slot">
                <AnimatePresence initial={false}>
                  {!cleared && (
                    <motion.div className={`arena-match-card arena-match-${card.kind} ${active ? 'is-selected' : ''} ${reaction ? 'is-' + reaction : ''}`}
                      animate={{ x: animated && reaction === 'wrong' ? [-5, 6, -4, 4, 0] : 0, scale: animated && reaction === 'correct' ? 1.045 : 1 }}
                      transition={reaction === 'wrong' ? { duration: 0.38 } : spring} exit={{ opacity: 0, scale: animated ? 0.64 : 1 }}>
                      {card.kind === 'word'
                        ? <button type="button" disabled={!!feedback} aria-pressed={active} className="arena-match-word-button" onClick={() => select(card, index)}>{getSign(card.signId).word}</button>
                        : <ArenaVideo signId={card.signId} region={region} manifest={manifest} dense tapToZoom label={'Video thẻ ' + (index + 1)}
                              onStatus={(status) => setVideoStatus((current) => current[card.id] === status ? current : { ...current, [card.id]: status })}>
                            <button type="button" disabled={!!feedback || videoStatus[card.id] !== 'ready'} aria-pressed={active}
                              aria-label={'Chọn video thẻ ' + (index + 1)} className="arena-match-select" onClick={() => select(card, index)}>{active ? 'Đã chọn' : 'Chọn'}</button>
                          </ArenaVideo>}
                    </motion.div>
                  )}
                </AnimatePresence>
                {cleared && <span className="arena-matched-slot" aria-hidden="true"><Sparkles size={18} /></span>}
              </div>
            );
          })}
          {curve && <svg className="arena-match-beam" aria-hidden="true"><motion.path d={curve} fill="none" stroke="#adffe2" strokeWidth={5} strokeLinecap="round" initial={{ pathLength: animated ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ duration: animated ? .28 : 0 }} /></svg>}
          {feedback?.correct && <motion.span className="arena-xp-pop" aria-hidden="true" style={{ left: (feedback.a.x + feedback.b.x) / 2, top: Math.min(feedback.a.y, feedback.b.y) }} initial={{ y: 0, opacity: 0 }} animate={{ y: animated ? -40 : 0, opacity: [0, 1, 1] }}>+{XP} XP</motion.span>}
        </div>
        <p className="mt-3 min-h-5 text-center text-sm font-semibold text-ink-soft" role="status">{message || 'Dùng nút Chọn dưới video, rồi bấm vào từ tương ứng.'}</p>
      </section>
    </>
  );
}
