import { Check, X } from 'lucide-react';
import { useRef } from 'react';
import { getSign } from '../data/vocabulary';
import { VideoTile } from './SignMedia';

export function VideoChoices({ options, region, answer, picked, enabled, paused, onChoose, onStatus, className = '' }) {
  const states = useRef(new Map());
  const done = picked != null;

  function report(id, state) {
    states.current.set(id, state);
    const all = options.map((value) => states.current.get(value));
    onStatus(all.includes('error') ? 'error' : all.every((value) => value === 'ready') ? 'ready' : 'loading');
  }

  return (
    <div className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${className}`} aria-label="Các video để chọn">
      {options.map((id, index) => {
        const correct = done && id === answer;
        const wrong = done && id === picked && !correct;
        return (
          <div key={id} className={`min-w-0 rounded-3xl p-1.5 ring-2 ${correct ? 'bg-mint-100 ring-mint-500' : wrong ? 'bg-coral-100 ring-coral-500' : 'bg-white ring-ink/10'}`}>
            <VideoTile signId={id} region={region} reveal={done} paused={paused} onStatus={(state) => report(id, state)} />
            <button type="button" disabled={!enabled || done} onClick={() => onChoose(id)}
              className={`mt-1 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-2xl px-1.5 py-2 text-center text-sm font-bold ${done ? 'text-ink' : 'bg-sky-50 text-sky-700 enabled:hover:bg-sky-100 disabled:text-slate-500'}`}>
              {correct && <Check size={16} aria-label="Đáp án đúng" />}{wrong && <X size={16} aria-label="Đã chọn sai" />}
              {done ? getSign(id).word : `Chọn video ${index + 1}`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
