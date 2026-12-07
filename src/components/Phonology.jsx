import { ExternalLink, Hand, MapPin, Move, RotateCw, Smile } from 'lucide-react';
import { CRITERIA, getSign } from '../data/vocabulary';
import { variantsFor } from '../data/sign-sources';

const ICONS = { handshape: Hand, location: MapPin, palm: RotateCw, movement: Move, expression: Smile };

/** Mô tả âm vị theo tài liệu nguồn (TT 17/2020, Từ điển NNKH). Không tự suy diễn động tác. */
export function Phonology({ signId, region, compact = false, all = false }) {
  const v = variantsFor(signId, region), sign = getSign(signId);
  if (sign?.kind !== 'vsl') return <p className="rounded-2xl bg-sky-50 p-3 text-sm text-ink-soft">Mẫu chữ/số tĩnh của Blue Family. Giữ một bàn tay rõ, đối chiếu ảnh mẫu.</p>;
  const notes = all ? v.notes : v.note ? [v.note] : [];
  if (!notes.length) return (
    <div className="space-y-2 rounded-3xl bg-white p-3 ring-1 ring-ink/10">
      {(sign.dictMeaning || sign.meaning) && <p className="text-sm leading-relaxed"><span className="font-semibold text-ink-mute">Nghĩa: </span>{sign.dictMeaning || sign.meaning}</p>}
      <p className="text-xs leading-relaxed text-ink-soft">Nguồn chính thức chỉ có video, chưa có mô tả bằng chữ. Xem video ở tốc độ 0,5× và để ý lần lượt:</p>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {[[Hand, 'Hình dạng tay', 'Ngón nào duỗi, ngón nào co'], [MapPin, 'Vị trí', 'Tay đặt ở đâu so với mặt, ngực'], [RotateCw, 'Hướng lòng bàn tay', 'Lòng tay quay về phía nào'], [Move, 'Chuyển động', 'Tay di chuyển theo hướng nào, mấy lần']].map(([I, t, d]) => (
          <li key={t} className="flex gap-2 rounded-2xl bg-lilac-50 p-2.5"><I size={14} className="mt-0.5 shrink-0 text-sky-600" /><span><span className="block text-xs font-semibold">{t}</span><span className="text-[11px] text-ink-soft">{d}</span></span></li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="space-y-2">
      {notes.map((note) => (
        <div key={note.url} className="rounded-3xl bg-white p-3 ring-1 ring-ink/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-sky-100 text-sky-700">{note.locale}</span>
            {note.region !== 'common' && note.region !== region && <span className="text-[11px] text-ink-mute">Tham khảo ngoài miền</span>}
          </div>
          {note.note && <p className="mt-2 text-xs text-ink-soft">{note.note}</p>}
          {sign.dictMeaning && !compact && <p className="mt-2 text-xs leading-relaxed text-ink-soft"><span className="font-semibold">Nghĩa: </span>{sign.dictMeaning}</p>}
          <dl className={`mt-2 ${compact ? 'space-y-1.5' : 'grid gap-2 sm:grid-cols-2'}`}>
            {CRITERIA.filter((f) => note[f.id] || f.id !== 'expression').map((f) => {
              const I = ICONS[f.id] ?? Hand;
              return (
                <div key={f.id} className={compact ? 'flex gap-2' : 'rounded-2xl bg-lilac-50 p-2.5'}>
                  <dt className={`${compact ? 'w-36 shrink-0' : 'mb-0.5'} flex items-center gap-1.5 text-xs font-semibold text-ink-mute`}><I size={13} className="text-sky-600" />{f.label}</dt>
                  <dd className="text-sm leading-relaxed">{note[f.id] || 'Nguồn chưa nêu rõ'}</dd>
                </div>
              );
            })}
          </dl>
          <a href={note.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline">{note.source} <ExternalLink size={12} /></a>
        </div>
      ))}
    </div>
  );
}
