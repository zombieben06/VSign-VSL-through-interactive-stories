import { motion } from 'framer-motion';
import { Check, Crown, Eye, Gift, Lock, Pause, Play, Shirt, Sparkles, Star, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Mascot } from '../art/Mascot';
import { Scene } from '../art/Scene';
import { DEFAULT_EQUIP, ITEM_BY_ID, RARITY, SHOP_ITEMS, SLOT_LABELS } from '../data/rewards';
import { MICRO_STORIES } from '../data/stories';
import { heroName } from '../lib/hero';
import { playSfx } from '../lib/sound';
import { useApp } from '../store/AppStore';

const rewardSource = Object.fromEntries(MICRO_STORIES.filter((s) => s.reward?.item).map((s) => [s.reward.item, s.title]));
const ORDER = { legend: 0, epic: 1, rare: 2, common: 3 };
const POSE_PREVIEWS = [
  { pose: 'present', mood: 'happy', label: 'Giới thiệu' },
  { pose: 'welcome', mood: 'happy', label: 'Vẫy chào' },
  { pose: 'think', mood: 'thinking', label: 'Suy nghĩ' },
  { pose: 'cheer', mood: 'celebrate', label: 'Ăn mừng' },
  { pose: 'shrug', mood: 'encourage', label: 'Xòe tay' },
  { pose: 'sad', mood: 'sad', label: 'Buồn' },
  { pose: 'idle', mood: 'happy', label: 'Đứng yên' },
];

export default function Shop() {
  const { profile, xpAvailable, buyItem, equip, toast } = useApp();
  const [slot, setSlot] = useState('outfit');
  const [preview, setPreview] = useState(null);
  const [poseIndex, setPoseIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { pose, mood } = POSE_PREVIEWS[poseIndex];
  const stage = useRef(null);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => setPoseIndex((i) => (i + 1) % POSE_PREVIEWS.length), 1600);
    return () => window.clearInterval(timer);
  }, [playing]);
  const tryOn = (id) => {
    const nextId = preview === id ? null : id;
    setPreview(nextId);
    if (nextId && window.innerWidth < 1024) stage.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const items = useMemo(() => SHOP_ITEMS.filter((i) => i.slot === slot).sort((a, b) => Number(!profile.owned.includes(a.id)) - Number(!profile.owned.includes(b.id)) || ORDER[b.rarity] - ORDER[a.rarity] || a.price - b.price), [slot, profile.owned]);
  const previewEquip = preview ? { ...profile.equip, [ITEM_BY_ID[preview].slot]: preview } : profile.equip;
  const backdrop = ITEM_BY_ID[previewEquip.backdrop] ?? ITEM_BY_ID[DEFAULT_EQUIP.backdrop];
  const pv = preview ? ITEM_BY_ID[preview] : null;
  const wearing = Object.entries(profile.equip).filter(([k, v]) => v && k !== 'backdrop' && k !== 'outfit').map(([, v]) => ITEM_BY_ID[v]).filter(Boolean);
  const ownedCount = SHOP_ITEMS.filter((i) => profile.owned.includes(i.id)).length;

  const act = (item) => {
    const owned = profile.owned.includes(item.id);
    if (owned) { equip(item.id); playSfx(profile.settings.sfx, 'tap'); setPreview(null); return; }
    const res = buyItem(item.id);
    if (res.ok) { playSfx(profile.settings.sfx, 'success'); toast({ title: `Đã đổi ${item.name}`, body: `-${item.price} XP · ${RARITY[item.rarity].label}` }); setPreview(null); }
    else toast({ kind: 'error', title: 'Chưa đổi được', body: res.error });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="shop-layout grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        {/* Sân khấu thử đồ */}
        <div ref={stage} className="shop-preview min-w-0 scroll-mt-20 lg:sticky lg:top-24 lg:self-start">
          <div className="shop-stage relative aspect-[4/5] overflow-hidden rounded-5xl shadow-lift ring-1 ring-ink/5">
            <Scene name={backdrop.scene} time={backdrop.time ?? 'day'} className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#13263F]/35 to-transparent" />
            <div className="absolute bottom-[7%] left-1/2 h-[7%] w-[62%] -translate-x-1/2 rounded-[50%] bg-white/35 blur-[2px]" />
            <div className="absolute bottom-[6%] left-1/2 h-[5%] w-[52%] -translate-x-1/2 rounded-[50%] border-2 border-white/70 bg-gradient-to-b from-white/60 to-white/10" />
            <div className="absolute inset-x-0 bottom-[7%] flex justify-center">
              <motion.div initial={{ scale: 0.94, y: 8 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', damping: 18 }} className="shop-mascot w-[96%]">
                <Mascot pose={pose} mood={mood} equip={previewEquip} greet={false} className="block w-full" />
              </motion.div>
            </div>
            {pv && (
              <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-soft">
                <span className="min-w-0"><span className="block truncate text-sm font-bold">{pv.name}</span><span className="text-[11px] font-semibold" style={{ color: RARITY[pv.rarity].text }}>{RARITY[pv.rarity].label} · đang xem thử</span></span>
                <button className="btn-icon h-8 w-8" onClick={() => setPreview(null)} aria-label="Bỏ xem thử"><X size={15} /></button>
              </div>
            )}
            {pv && ['epic', 'legend'].includes(pv.rarity) && [[14, 34], [80, 26], [22, 70], [84, 62]].map(([x, y], i) => <Star key={i} className="twinkle absolute fill-sun-300 text-sun-400" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.6}s` }} size={16 + (i % 2) * 6} />)}
          </div>
          <div className="card mt-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <label className="flex min-w-0 items-center gap-2 text-sm font-semibold">
              Tư thế
              <select className="min-w-0 rounded-xl bg-sky-50 px-2 py-1.5 text-sm text-ink" value={poseIndex}
                onChange={(e) => { setPlaying(false); setPoseIndex(Number(e.target.value)); }}>
                {POSE_PREVIEWS.map((frame, i) => <option key={frame.pose} value={i}>{frame.label}</option>)}
              </select>
            </label>
            <button type="button" className="btn-soft rounded-xl px-2.5 py-1.5 text-xs" onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>
              {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? 'Dừng' : 'Xem chuyển động'}
            </button>
          </div>
          <div className="card mt-4 p-4">
            <div className="flex items-center justify-between">
              <div><p className="label">XP có thể đổi</p><p className="font-display text-3xl font-bold">{xpAvailable} XP</p></div>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun-100 text-sun-500"><Sparkles size={24} /></span>
            </div>
            <p className="mt-2 text-xs text-ink-soft">Bộ sưu tập: <b>{ownedCount}/{SHOP_ITEMS.length}</b> món</p>
            {wearing.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{wearing.map((w) => <span key={w.id} className="chip bg-lilac-50 text-ink-soft"><span className="h-2 w-2 rounded-full" style={{ background: RARITY[w.rarity].ring }} />{w.name}</span>)}</div>}
          </div>
          <p className="mt-2 text-xs text-ink-mute">Đổi vật phẩm không làm giảm cấp độ. Một số món nhận miễn phí khi hoàn thành câu chuyện.</p>
        </div>

        {/* Danh mục */}
        <div className="min-w-0">
          <p className="label">Tủ đồ của {heroName()}</p>
          <h1 className="text-4xl font-extrabold">Trang phục & phụ kiện</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
            {Object.entries(RARITY).map(([k, v]) => <span key={k} className="chip ring-1" style={{ background: v.from, color: v.text, '--tw-ring-color': v.ring }}><Crown size={11} /> {v.label}</span>)}
          </div>
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {Object.entries(SLOT_LABELS).map(([k, l]) => {
              const n = SHOP_ITEMS.filter((i) => i.slot === k).length, own = SHOP_ITEMS.filter((i) => i.slot === k && profile.owned.includes(i.id)).length;
              return <button key={k} onClick={() => { setSlot(k); setPreview(null); }} aria-pressed={slot === k} className={`chip shrink-0 px-4 py-2 text-sm ring-1 ${slot === k ? 'bg-sky-500 text-white ring-sky-500' : 'bg-white ring-ink/10'}`}>{l}<span className={`rounded-full px-1.5 text-[10px] ${slot === k ? 'bg-white/25' : 'bg-lilac-100 text-ink-mute'}`}>{own}/{n}</span></button>;
            })}
          </div>
            <motion.div key={slot} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16 }} className="shop-items mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => {
                const R = RARITY[item.rarity];
                const owned = profile.owned.includes(item.id);
                const equipped = profile.equip[item.slot] === item.id;
                const afford = xpAvailable >= item.price;
                const e = { ...DEFAULT_EQUIP, outfit: item.slot === 'outfit' ? item.id : profile.equip.outfit, [item.slot]: item.id };
                const fancy = item.rarity === 'epic' || item.rarity === 'legend';
                return (
                  <motion.div key={item.id} whileHover={{ y: -4 }} className={`card flex flex-col overflow-hidden ${preview === item.id ? 'ring-2 ring-sky-400' : ''}`} style={{ boxShadow: fancy ? `0 10px 30px -14px ${R.ring}` : undefined }}>
                    <button className={`relative aspect-square overflow-hidden ${fancy ? 'shine-sweep' : ''}`} style={{ background: `radial-gradient(circle at 50% 38%, #fff 0%, ${R.from} 45%, ${R.to} 100%)` }} onClick={() => tryOn(item.id)} aria-label={`Xem thử ${item.name}`}>
                      <span className="absolute inset-2 rounded-[1.4rem] border-2 border-white/70" />
                      {item.slot === 'backdrop'
                        ? <Scene name={item.scene} time={item.time ?? 'day'} className="absolute inset-0 h-full w-full" />
                        : <Mascot animate={false} greet={false} equip={e} framing={item.slot} title="" className="absolute inset-0 h-full w-full" />}
                      <span className="chip absolute right-2 top-2 text-[10px]" style={{ background: R.from, color: R.text, boxShadow: `inset 0 0 0 1.5px ${R.ring}` }}>{item.rarity === 'legend' && <Crown size={10} />}{R.label}</span>
                      {equipped && <span className="chip absolute left-2 top-2 bg-mint-500 text-white"><Check size={12} /> Đang dùng</span>}
                      {!owned && !equipped && <span className="chip absolute bottom-2 left-2 bg-white/90 text-ink-soft"><Eye size={11} /> Thử</span>}
                    </button>
                    <div className="flex flex-1 flex-col p-3">
                      <p className="font-semibold leading-tight">{item.name}</p>
                      {!owned && rewardSource[item.id] && <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-mute"><Gift size={12} /> Thưởng từ “{rewardSource[item.id]}”</p>}
                      <div className="mt-auto pt-3" />
                      <button className={`${owned ? (equipped && ['outfit', 'backdrop'].includes(item.slot) ? 'btn-ghost' : 'btn-soft') : afford ? 'btn-sun' : 'btn-ghost'} w-full px-3 py-2 text-sm`} onClick={() => act(item)} disabled={equipped && ['outfit', 'backdrop'].includes(item.slot)}
                        aria-label={owned ? undefined : `Đổi ${item.name}, ${item.price} XP`}>
                        {owned ? (equipped ? (['outfit', 'backdrop'].includes(item.slot) ? 'Đang dùng' : 'Tháo ra') : <><Shirt size={14} /> Mặc vào</>) : afford ? `Đổi ${item.price} XP` : <><Lock size={14} /> {item.price} XP</>}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
        </div>
      </div>
    </div>
  );
}
