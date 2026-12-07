import { ArrowLeft, BookText, Crown, Gift, Lock, Play, RotateCcw, Sparkles, Star, Users,Zap } from 'lucide-react';
import { heroName } from '../lib/hero';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Person } from '../art/Person';
import { Scene } from '../art/Scene';
import { StatusChip, Stars } from '../components/ui';
import { SignIcon } from '../components/SignIcon';
import { CHARACTERS } from '../data/characters';
import { LEARNING_CONFIG } from '../data/config';
import { ITEM_BY_ID } from '../data/rewards';
import { STORY_BY_ID, storiesOfTheme } from '../data/stories';
import { THEME_BY_ID } from '../data/themes';
import { getSign } from '../data/vocabulary';
import { mastery, storyStatus } from '../lib/progress';
import { enterFullscreen } from '../lib/fullscreen';
import { useApp } from '../store/AppStore';

export default function StoryDetail() {
  const { storyId } = useParams();
  const story = STORY_BY_ID[storyId];
  const { profile, region } = useApp();
  const navigate = useNavigate();
  if (!story) return <Navigate to="/library" replace />;
  const theme = THEME_BY_ID[story.themeId];
  const st = storyStatus(profile, region, story);
  const rec = region.stories[story.id];
  const cast = [...new Set(story.scenes.flatMap((s) => s.cast ?? []))];
  const item = story.reward?.item ? ITEM_BY_ID[story.reward.item] : null;
  const owned = item && profile.owned.includes(item.id);
  const index = storiesOfTheme(story.themeId).findIndex((s) => s.id === story.id);
  const maxXP = LEARNING_CONFIG.rewards.microStoryXP + 3 * LEARNING_CONFIG.rewards.starXP + story.signs.length * LEARNING_CONFIG.rewards.signXP;
  const start = () => { if (profile.settings.autoFullscreen) enterFullscreen(); navigate(`/play/${story.id}`); };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to={`/theme/${theme.id}`} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> {theme.title}</Link>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative aspect-[16/11] overflow-hidden rounded-5xl ring-1 ring-ink/5">
          <Scene name={story.cover} className={`absolute inset-0 h-full w-full ${st.premium ? 'premium-art' : ''}`} />
          <div className={`absolute bottom-[4%] left-[6%] flex items-end gap-1 ${st.premium ? 'premium-art' : ''}`}>
            <div className="w-28 sm:w-40"><Mascot pose="present" mood="happy" equip={profile.equip} /></div>
            {cast.slice(0, 2).map((c) => <Person key={c} id={c} className="h-28 sm:h-44" />)}
          </div>
          {st.premium && <div className="premium-wash" />}
          <span className="chip absolute left-4 top-4 bg-white/95 text-ink">{st.premium && <Lock size={14} />} Chương {index + 1} · Micro Story</span>
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2"><span className="chip bg-white text-ink ring-1 ring-ink/10">{theme.title}</span><StatusChip status={st.status} stars={st.stars} />{story.aiSupported&&<span className="chip bg-mint-100 text-mint-600"><Zap size={14}/> AI local</span>}</div>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{story.title}</h1>
          <p className="mt-2 text-lg text-ink-soft">{story.description}</p>
          {story.aiSupported&&<p className="mt-3 rounded-2xl bg-white p-3 text-xs leading-relaxed text-ink-soft ring-1 ring-ink/10">MediaPipe 21 điểm bàn tay + bộ so khớp Pose/CNN A–F/0–9 chạy ngay trong từng cảnh. Có Demo khi không dùng được camera. Mẫu 3.3 là ký tự tĩnh, không phải mô hình dịch VSL tổng quát.</p>}

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-3xl bg-white p-3 ring-1 ring-ink/5"><p className="font-display text-2xl font-bold">{story.signs.length}</p><p className="text-xs text-ink-soft">ký hiệu mới</p></div>
            <div className="rounded-3xl bg-white p-3 ring-1 ring-ink/5"><p className="font-display text-2xl font-bold">{story.scenes.length}</p><p className="text-xs text-ink-soft">cảnh truyện</p></div>
            <div className="rounded-3xl bg-white p-3 ring-1 ring-ink/5"><p className="font-display text-2xl font-bold">~5′</p><p className="text-xs text-ink-soft">thời lượng</p></div>
          </div>

          <div className="mt-auto pt-6">
            {st.status === 'locked' ? (
              <div className={`rounded-4xl bg-white p-4 ring-1 ring-ink/10 ${st.premium ? 'premium-locked' : ''}`}>
                <p className="flex items-center gap-2 font-semibold"><Lock size={18} /> {st.reason}</p>
                {st.premium ? <Link to="/pricing" className="btn-sun mt-3 w-full"><Crown size={18} /> Xem gói Pro</Link> : <Link to={`/theme/${theme.id}`} className="btn-ghost mt-3 w-full">Về danh sách chương</Link>}
              </div>
            ) : (
              <button className="btn-primary w-full py-4 text-lg" onClick={start}>
                {st.status === 'done' ? <><RotateCcw size={20} /> Học lại câu chuyện</> : st.status === 'in-progress' ? <><Play size={20} className="fill-white" /> Tiếp tục ở cảnh {st.progress + 1}</> : <><Play size={20} className="fill-white" /> Bắt đầu câu chuyện</>}
              </button>
            )}
            <p className="mt-2 text-center text-xs text-ink-mute">Chế độ học toàn màn hình · Nhấn Esc hoặc nút Thoát để quay lại</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="card p-5 md:col-span-2">
          <h2 className="flex items-center gap-2 text-xl font-bold"><BookText size={20} className="text-sky-500" /> Từ vựng mục tiêu</h2>
          <ul className="mt-3 divide-y divide-ink/5">
            {story.signs.map((id) => {
              const s = getSign(id);
              const r = region.signs[id];
              const m = mastery(r);
              return (
                <li key={id} className="flex items-center gap-3 py-3">
                  <SignIcon signId={id} size={46} />
                  <div className="min-w-0 flex-1"><p className="font-semibold">{s.word}</p><p className="truncate text-sm text-ink-soft">{s.meaning}</p></div>
                  {r?.learned ? <span className={`chip ${m !== null && m < 0.75 ? 'bg-sun-100 text-ink' : 'bg-mint-100 text-mint-600'}`}>{m !== null && m < 0.75 ? 'Cần ôn' : 'Đã học'}</span> : <span className="chip bg-ink/5 text-ink-mute">Mới</span>}
                  <Link to={`/dictionary?sign=${id}`} className="btn-icon h-9 w-9" aria-label={`Mở ${s.word} trong từ điển`}><BookText size={16} /></Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-xl font-bold"><Gift size={20} className="text-coral-500" /> Phần thưởng</h2>
            <p className="mt-3 flex items-center gap-2 text-sm"><Sparkles size={16} className="text-sun-500" /> Tối đa <b>{maxXP} XP</b></p>
            <p className="mt-2 flex items-center gap-2 text-sm"><Star size={16} className="fill-sun-400 text-sun-500" /> 3 sao khi luyện đủ ký hiệu, đạt số lượt mục tiêu và hoàn tất phần ôn tập.</p>
            {item && <p className="mt-2 flex items-center gap-2 text-sm"><Gift size={16} className="text-lilac-500" /> Vật phẩm: <b>{item.name}</b> {owned && <span className="chip bg-mint-100 text-mint-600">Đã có</span>}</p>}
            {rec?.done && <div className="mt-3 rounded-2xl bg-lilac-50 p-3 text-sm">Kỷ lục: <Stars value={rec.bestStars} size={14} /> · {rec.plays} lần học</div>}
          </div>
          {cast.length > 0 && (
            <div className="card p-5">
              <h2 className="flex items-center gap-2 text-xl font-bold"><Users size={20} className="text-mint-500" /> Nhân vật</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                <div className="text-center"><div className="h-16 w-14"><Mascot animate={false} equip={profile.equip} framing="outfit" className="block h-full w-full" /></div><p className="max-w-[4.5rem] truncate text-xs font-semibold">{heroName()}</p></div>
                {cast.map((c) => <div key={c} className="text-center"><Person id={c} className="h-16 w-14" /><p className="text-xs font-semibold">{CHARACTERS[c].name}</p></div>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
