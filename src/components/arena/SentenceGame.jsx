import { LayoutGroup, motion, useDragControls } from 'framer-motion';
import { ArrowRight, Check, Clapperboard, Film, Grip, ListOrdered, RotateCcw, Type, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getSign } from '../../data/vocabulary';
import { makeSentences } from '../../lib/arena';
import { playSfx } from '../../lib/sound';
import { useApp } from '../../store/AppStore';
import { ArenaVideo, GameHeader, spring, useArenaMotion } from './ArenaUI';
import { GameResult } from './GameResult';

export function SentenceGame({ words, region, manifest }) {
  const [deal, setDeal] = useState(() => ({ id: 0, puzzles: makeSentences(words, region) }));
  const restart = () => setDeal((previous) => ({ id: previous.id + 1, puzzles: makeSentences(words, region) }));
  return <SentenceRound key={deal.id} puzzles={deal.puzzles} region={region} manifest={manifest} restart={restart} />;
}

function SentenceRound({ puzzles, region, manifest, restart }) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState([]);
  const puzzle = puzzles[index];
  const done = puzzles.length > 0 && index >= puzzles.length;
  function next(correct) {
    setResults((current) => current.length === index ? [...current, correct] : current);
    setIndex(index + 1);
  }

  function modeResult(mode) {
    const turns = puzzles.filter((item) => item.mode === mode);
    const passed = puzzles.filter((item, i) => item.mode === mode && results[i]).length;
    return passed + '/' + turns.length;
  }
  return (
    <>
      <GameHeader icon={ListOrdered} title="Sắp xếp câu theo video" description="Xếp clip theo câu cho sẵn, rồi xem chuỗi ký hiệu và xếp lại các từ.">
        {puzzle && <div className="arena-hud"><span><Clapperboard size={17} /> Câu {index + 1}/{puzzles.length}</span></div>}
      </GameHeader>
      {done ? <GameResult title="Hoàn thành cuộn phim!" description="Xem lại kết quả xếp clip và xếp từ của lượt này." icon={Clapperboard}
        stats={[
          { label: 'Câu hoàn thành', value: results.filter(Boolean).length + '/' + puzzles.length, icon: Check, emphasis: true },
          { label: 'Xếp clip', value: modeResult('order-video'), icon: Film },
          { label: 'Xếp từ', value: modeResult('order-word'), icon: Type },
        ]} onReplay={restart} />
        : puzzle ? <SentencePuzzle key={puzzle.id} puzzle={puzzle} region={region} manifest={manifest} next={next} />
          : <p className="arena-panel p-5">Chưa có chuỗi video phù hợp cho miền học này.</p>}
    </>
  );
}

function SentencePuzzle({ puzzle, region, manifest, next }) {
  const { profile } = useApp();
  const animated = useArenaMotion();
  const [order, setOrder] = useState([]);
  const [media, setMedia] = useState({});
  const [highlight, setHighlight] = useState(null);
  const [verdict, setVerdict] = useState(null);
  const [checked, setChecked] = useState(0);
  const slots = useRef(null);
  const tray = useRef(null);
  const clipBoard = useRef(null);
  const clipTrayHeading = useRef(null);
  const ticker = useRef(null);
  const busy = useRef(false);
  const lastDrag = useRef(0);
  const ready = puzzle.signs.every((id) => media[id] === 'ready');
  const orderClips = puzzle.mode === 'order-video';
  const failed = puzzle.signs.some((id) => media[id] === 'error');
  const checking = highlight !== null && !verdict;
  const locked = checking || verdict === 'correct';
  useEffect(() => () => clearTimeout(ticker.current), []);

  function update(nextOrder) {
    if (busy.current || verdict === 'correct') return;
    setOrder(nextOrder);
    setVerdict(null);
    setHighlight(null);
    setChecked(0);
  }

  function move(id, toIndex = order.length) {
    const without = order.filter((item) => item !== id);
    without.splice(Math.min(toIndex, without.length), 0, id);
    update(without);
  }

  function onDrop(id, event, info, placed) {
    lastDrag.current = Date.now();
    const x = event.clientX ?? info.point.x - window.scrollX;
    const y = event.clientY ?? info.point.y - window.scrollY;
    const inside = (rect) => rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    const slotElements = Array.from((orderClips ? clipBoard : slots).current.querySelectorAll('[data-sequence-slot]'));
    const destination = slotElements.findIndex((node) => inside(node.getBoundingClientRect()));
    if (destination >= 0) move(id, destination);
    else if (!orderClips && inside(slots.current.getBoundingClientRect())) move(id);
    else if (placed && (orderClips
      ? inside(clipBoard.current.getBoundingClientRect()) && y >= clipTrayHeading.current.getBoundingClientRect().top
      : inside(tray.current.getBoundingClientRect()))) {
      update(order.filter((value) => value !== id));
    }
  }

  function check() {
    if (busy.current || !ready || order.length !== puzzle.signs.length || verdict === 'correct') return;
    busy.current = true;
    setVerdict(null);
    setChecked(0);
    setHighlight(0);
    const correct = order.every((id, index) => id === puzzle.signs[index]);
    let position = 0;
    function showNext() {
      setChecked(position + 1);
      if (position + 1 < puzzle.signs.length) {
        position++;
        setHighlight(position);
        ticker.current = setTimeout(showNext, animated ? 475 : 180);
      } else {
        setVerdict(correct ? 'correct' : 'wrong');
        setHighlight(null);
        busy.current = false;
        playSfx(profile.settings.sfx, correct ? 'correct' : 'wrong');
      }
    }
    ticker.current = setTimeout(showNext, animated ? 475 : 180);
  }

  function positionState(index) {
    return {
      watching: highlight === index,
      grade: index >= 0 && index < checked ? (order[index] === puzzle.signs[index] ? 'correct' : 'wrong') : '',
    };
  }

  function pieceActions(id, placed) {
    return {
      drag: !locked,
      dragMomentum: false,
      dragElastic: animated ? 0.32 : 0,
      dragSnapToOrigin: true,
      whileDrag: { scale: animated ? 1.035 : 1, zIndex: 25 },
      transition: spring,
      onDragEnd: (event, info) => onDrop(id, event, info, placed),
      onClick: () => {
        if (Date.now() - lastDrag.current < 220) return;
        if (placed) update(order.filter((value) => value !== id));
        else move(id);
      },
    };
  }

  function video(id, label, tapToZoom = false) {
    return <ArenaVideo signId={id} region={region} manifest={manifest} dense tapToZoom={tapToZoom} label={label} masked={verdict !== 'correct'}
      onStatus={(status) => setMedia((current) => current[id] === status ? current : { ...current, [id]: status })} />;
  }

  function block(id, placed) {
    const position = puzzle.pieces.indexOf(id);
    const word = getSign(id).word;
    return <motion.button key={id} layoutId={'piece-' + id} type="button" {...pieceActions(id, placed)} disabled={locked}
      aria-label={(placed ? 'Gỡ từ ' : 'Thêm từ ') + word} className={`arena-word-block arena-word-color-${position % 4}`}>
      <Grip size={16} aria-hidden="true" /> {word}
    </motion.button>;
  }

  return (
    <section className="arena-panel arena-sentence-panel" aria-label="Bàn sắp xếp câu">
      <div className="arena-sentence-clue">
        <span><Clapperboard size={15} aria-hidden="true" /> {orderClips ? 'Nghĩa → Video' : 'Video → Từ'}</span>
        <h2>{orderClips || verdict === 'correct' ? puzzle.text : 'Xem chuỗi clip, xếp lại các từ'}</h2>
        <p>{orderClips ? 'Bấm hoặc kéo nút trên thẻ để đưa clip vào vị trí theo câu.' : 'Xem lần lượt từ clip số 1 rồi bấm hoặc kéo từ vào đúng vị trí.'}</p>
      </div>

      {orderClips ? <div ref={clipBoard} className="arena-clip-board" style={{ '--arena-reel-size': puzzle.signs.length }}>
        <div className="arena-clip-heading"><h3>Thứ tự của bạn</h3><span>{order.length}/{puzzle.signs.length} clip</span></div>
        {puzzle.signs.map((id, index) => (
          <div key={id} data-sequence-slot={index} className="arena-clip-placeholder" style={clipPosition(index, false)} aria-label={'Vị trí ' + (index + 1)}>
            <span>{index + 1}</span>
          </div>
        ))}
        <div ref={clipTrayHeading} className="arena-clip-heading arena-clip-tray-heading"><h3>Khay clip</h3>{order.length === puzzle.signs.length && <span>Đã xếp hết</span>}</div>
        {puzzle.pieces.map((id, index) => {
          const slot = order.indexOf(id);
          const placed = slot >= 0;
          const label = 'Clip ' + String.fromCharCode(65 + index);
          const { grade, watching } = positionState(slot);
          return <ClipPiece key={id} label={label} position={placed ? slot : index} placed={placed} locked={locked}
            grade={placed ? grade : ''} watching={placed && watching} solvedWord={verdict === 'correct' ? getSign(id).word : ''}
            animated={animated} actions={pieceActions(id, placed)}>{video(id, label, true)}</ClipPiece>;
        })}
      </div> : (
        <>
          <div className="arena-reel" style={{ '--arena-reel-size': puzzle.signs.length }} aria-label="Chuỗi clip gợi ý">
            {puzzle.signs.map((id, index) => (
              <div key={id} className={`arena-reel-cell ${highlight === index ? 'is-watching' : ''}`}>
                <p><Clapperboard size={14} /> Clip {index + 1}</p>
                {video(id, 'Clip ' + (index + 1))}
              </div>
            ))}
          </div>

          <LayoutGroup>
            <div className="mt-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-extrabold">Thứ tự của bạn</h3><span className="text-xs text-ink-soft">{order.length}/{puzzle.signs.length} thẻ</span></div>
              <div ref={slots} className="arena-answer-slots" aria-label="Vị trí xếp từ">
                {puzzle.signs.map((id, index) => {
                  const { grade, watching } = positionState(index);
                  const correct = grade === 'correct';
                  return <div key={id} data-sequence-slot={index} className={`arena-word-slot ${watching ? 'is-watching' : ''} ${grade ? 'is-' + grade : ''}`}>
                    {order[index] ? block(order[index], true) : <span aria-hidden="true">{index + 1}</span>}
                    {grade && <span className="arena-word-check" aria-label={correct ? 'Đúng vị trí' : 'Sai vị trí'}>{correct ? <Check size={13} /> : <X size={13} />}</span>}
                  </div>;
                })}
              </div>
            </div>
            <div ref={tray} className="arena-word-tray" aria-label="Khay thẻ từ">{puzzle.pieces.filter((id) => !order.includes(id)).map((id) => block(id, false))}</div>
          </LayoutGroup>
        </>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="min-w-0 text-sm font-semibold text-ink-soft">
          {checking ? 'Đang đối chiếu từng clip…' : verdict === 'correct' ? 'Đúng thứ tự rồi!' : verdict === 'wrong' ? 'Xem lại các vị trí viền đỏ rồi xếp lại.' : failed ? 'Bạn có thể tải lại clip hoặc chuyển câu.' : ''}
        </p>
        <div className="ml-auto flex flex-wrap gap-2">
          {verdict !== 'correct' && order.length > 0 && <button type="button" disabled={locked} onClick={() => update([])} className="arena-light-button"><RotateCcw size={16} /> Xếp lại</button>}
          {failed && verdict !== 'correct' && <button type="button" className="btn-ghost" onClick={() => next(false)}>Chuyển câu <ArrowRight size={16} /></button>}
          {verdict === 'correct'
            ? <button type="button" className="btn-primary" onClick={() => next(true)}>Tiếp tục <ArrowRight size={16} /></button>
            : <button type="button" className="btn-primary" disabled={!ready || order.length !== puzzle.signs.length || checking} onClick={check}><Check size={17} /> Kiểm tra</button>}
        </div>
      </div>
    </section>
  );
}

function clipPosition(index, inTray) {
  return {
    '--clip-column': index + 1,
    '--clip-row': inTray ? 4 : 2,
    '--clip-mobile-column': index % 2 + 1,
    '--clip-mobile-row': (inTray ? 5 : 2) + Math.floor(index / 2),
  };
}

function ClipPiece({ label, position, placed, locked, grade, watching, solvedWord, animated, actions, children }) {
  const controls = useDragControls();
  const { onClick, ...drag } = actions;
  return <motion.div layout={animated ? 'position' : false} {...drag} dragControls={controls} dragListener={false}
    className={`arena-reel-cell arena-clip-piece ${watching ? 'is-watching' : ''} ${grade ? 'is-' + grade : ''}`}
    style={clipPosition(position, !placed)}>
    <button type="button" className="arena-clip-handle" disabled={locked} onPointerDown={(event) => { if (event.button === 0) controls.start(event); }}
      onClick={onClick} aria-label={(placed ? 'Gỡ ' : 'Thêm ') + label.toLowerCase()}>
      <Grip size={15} aria-hidden="true" />
      <span>{placed ? (position + 1) + ' · ' : ''}{solvedWord || label}</span>
      {grade ? <span className="arena-clip-grade" aria-label={grade === 'correct' ? 'Đúng vị trí' : 'Sai vị trí'}>{grade === 'correct' ? <Check size={15} /> : <X size={15} />}</span>
        : <span className="arena-clip-action">{placed ? 'Gỡ' : 'Thêm'}</span>}
    </button>
    {children}
  </motion.div>;
}
