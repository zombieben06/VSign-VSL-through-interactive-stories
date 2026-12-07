import { motion } from 'framer-motion';
import { ArrowRight, PartyPopper, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SpringButton } from '../ui';
import { spring, useArenaMotion } from './ArenaUI';
import { GameCelebration } from './GameCelebration';

export function GameResult({ title, description, stats, onReplay, icon: Emblem = Trophy, children }) {
  const animated = useArenaMotion();
  const section = useRef(null);
  const heading = useRef(null);
  const headingId = useId();
  const [celebration, setCelebration] = useState(1);
  const endCelebration = useCallback(() => setCelebration(0), []);

  useLayoutEffect(() => {
    const result = section.current;
    const { top } = result.getBoundingClientRect();
    if (top < 80 || top > window.innerHeight * 0.52) {
      result.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    heading.current.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={section} className="arena-result" aria-label="Kết quả trò chơi">
      <div className="arena-result-copy">
        <h2 id={headingId} ref={heading} tabIndex={-1}>{title}</h2>
        <p className="arena-result-description">{description}</p>
        <dl className="arena-result-stats" aria-labelledby={headingId}>
          {stats.map(({ label, value, icon: Icon, emphasis }) => (
            <div key={label} className={`arena-result-stat${emphasis ? ' is-emphasized' : ''}`}>
              <dt><Icon size={17} aria-hidden="true" /> <span>{label}</span></dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="arena-result-actions">
          {onReplay && <SpringButton className="arena-result-action arena-result-replay" onClick={onReplay}><RotateCcw size={17} /> Chơi lại</SpringButton>}
          <Link className="arena-result-action" to="/tro-choi">Về sân chơi <ArrowRight size={17} /></Link>
          {animated && <button type="button" className="arena-result-action" onClick={() => setCelebration((replay) => replay + 1)}><PartyPopper size={17} /> Xem lại pháo hoa</button>}
          {children}
        </div>
      </div>
      <div className="arena-result-stage" aria-hidden="true">
        <span className="arena-result-orbit" />
        {!animated && <span className="arena-result-salute" />}
        <motion.div className="arena-result-emblem" initial={animated ? { scale: 0.55, rotate: -19, y: 24 } : false}
          animate={{ scale: 1, rotate: -6, y: 0 }} transition={spring}>
          <Emblem strokeWidth={1.65} />
        </motion.div>
        <Sparkles className="arena-result-spark arena-result-spark-top" strokeWidth={1.6} />
        <Sparkles className="arena-result-spark arena-result-spark-bottom" strokeWidth={1.65} />
      </div>
      {animated && celebration > 0 && <GameCelebration key={celebration} result={section} onComplete={endCelebration} />}
    </section>
  );
}
