import { Camera, Check, Crown, Download, FlaskConical, Loader2, MapPin, Pencil, RefreshCw, ShieldCheck, Trash2, Upload, Volume2, Wifi, Zap } from 'lucide-react';
import { heroName } from '../lib/hero';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Avatar, AVATARS, Confirm, ProgressBar } from '../components/ui';
import { REGIONS, regionLabel } from '../data/config';
import { PLANS } from '../data/rewards';
import { listCameras, useCamera } from '../hooks/useCamera';
import { playSfx, speak, ttsSupported, vietnameseVoice } from '../lib/sound';
import { useApp } from '../store/AppStore';
import { StatGrid, WeakSigns } from './Progress';

export default function Profile() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'settings' ? 'settings' : 'profile';
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-ink/10" role="tablist">
        {[['profile', 'Hồ sơ'], ['settings', 'Cài đặt']].map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setParams(k === 'settings' ? { tab: k } : {})} className={`rounded-full px-6 py-2.5 font-semibold ${tab === k ? 'bg-sky-500 text-white' : 'text-ink-soft'}`}>{l}</button>
        ))}
      </div>
      <div className="mt-6">{tab === 'profile' ? <ProfileTab /> : <SettingsTab />}</div>
    </div>
  );
}

function ProfileTab() {
  const { profile, session, updateProfile, level, toast } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const plan = PLANS.find((p) => p.id === profile.plan);
  const save = () => { if (name.trim().length >= 2) { updateProfile({ name: name.trim() }); setEditing(false); toast({ title: 'Đã lưu tên hiển thị' }); } };
  return (
    <div className="space-y-6">
      <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar index={profile.avatar} size={112} />
        <div className="min-w-0 flex-1">
          {editing ? (
            <div className="flex max-w-sm gap-2"><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoFocus onKeyDown={(e) => e.key === 'Enter' && save()} /><button className="btn-primary px-4" onClick={save} aria-label="Lưu"><Check size={18} /></button></div>
          ) : (
            <><h1 className="flex items-center gap-2 text-4xl font-extrabold">{profile.name}<button className="btn-icon h-9 w-9" onClick={() => setEditing(true)} aria-label="Đổi tên"><Pencil size={16} /></button></h1>
            <p className="mt-1 text-sm text-ink-soft">Nhân vật trong truyện: <span className="font-semibold text-sky-700">{heroName()}</span>{heroName() !== profile.name && ' (tên gọi rút gọn)'}</p></>
          )}
          <p className="text-ink-soft">{session.guest ? 'Tài khoản trải nghiệm (lưu trên trình duyệt này)' : profile.email}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip bg-sky-100 text-sky-700"><MapPin size={12} /> {regionLabel(profile.region)}</span>
            <span className={`chip ${profile.plan === 'free' ? 'bg-ink/5 text-ink-soft' : 'bg-sun-400 text-ink'}`}><Crown size={12} /> Gói {plan.name}</span>
            <span className="chip bg-lilac-100 text-lilac-500">Cấp {level.level}</span>
          </div>
          <div className="mt-3 flex max-w-sm items-center gap-2"><ProgressBar value={level.pct} className="flex-1" color="bg-sun-400" /><span className="text-xs font-semibold text-ink-soft">{level.into}/{level.need} XP</span></div>
        </div>
        <div className="flex flex-col gap-2">
          <Link to="/shop" className="btn-soft">Thay đồ cho {heroName()}</Link>
          {profile.plan === 'free' && <Link to="/pricing" className="btn-sun"><Crown size={16} /> Nâng cấp</Link>}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Ảnh đại diện</p>
        <div className="flex flex-wrap gap-3">{AVATARS.map((_, i) => <button key={i} onClick={() => updateProfile({ avatar: i })} aria-pressed={profile.avatar === i} className={`rounded-full p-1 ${profile.avatar === i ? 'bg-sky-500' : 'hover:bg-sky-100'}`}><Avatar index={i} size={56} /></button>)}</div>
      </div>
      <StatGrid />
      <WeakSigns />
    </div>
  );
}

function Section({ icon: I, title, children, desc }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-xl font-bold"><I size={20} className="text-sky-500" /> {title}</h2>
      {desc && <p className="mt-1 text-sm text-ink-soft">{desc}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Toggle({ label, desc, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span><span className="block font-semibold">{label}</span>{desc && <span className="block text-sm text-ink-soft">{desc}</span>}</span>
      <button type="button" role="switch" aria-label={label} aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-8 w-14 shrink-0 rounded-full transition ${checked ? 'bg-sky-500' : 'bg-ink/15'}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? 'left-7' : 'left-1'}`} />
      </button>
    </label>
  );
}

function CameraTest() {
  const { profile, updateSettings } = useApp();
  const cam = useCamera({ deviceId: profile.settings.cameraId || undefined });
  const [cams, setCams] = useState([]);
  useEffect(() => { if (cam.state === 'live') listCameras().then(setCams); }, [cam.state]);
  const b = cam.env?.brightness;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="relative aspect-video overflow-hidden rounded-3xl bg-ink">
        <video ref={cam.videoRef} className="h-full w-full -scale-x-100 object-cover" muted playsInline autoPlay />
        {cam.state !== 'live' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
            {cam.state === 'requesting' ? <Loader2 className="animate-spin" /> : <Camera />}
            <p className="text-sm">{cam.error || 'Camera đang tắt. Bật để kiểm tra hình ảnh và ánh sáng.'}</p>
          </div>
        )}
        {cam.state === 'live' && <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-ink/60 px-3 py-1 text-xs font-semibold text-white"><span className="pulse-dot h-2 w-2 rounded-full bg-coral-500" /> Đang bật · không ghi hình</span>}
      </div>
      <div className="space-y-3">
        {cam.state === 'live' ? <button className="btn-ghost w-full" onClick={cam.stop}>Tắt camera</button> : <button className="btn-primary w-full" onClick={cam.start}><Camera size={18} /> Kiểm tra camera</button>}
        <div>
          <div className="mb-1 flex justify-between text-sm font-semibold"><span>Độ sáng</span><span className={cam.env?.dark ? 'text-coral-500' : 'text-mint-600'}>{b == null ? '—' : cam.env.dark ? 'Hơi tối' : cam.env.backlight ? 'Ngược sáng' : 'Tốt'}</span></div>
          <ProgressBar value={b == null ? 0 : (b / 255) * 100} color={cam.env?.dark ? 'bg-coral-500' : 'bg-mint-500'} />
        </div>
        {cams.length > 1 && (
          <label className="block"><span className="mb-1 block text-sm font-semibold">Chọn camera</span>
            <select className="input" value={profile.settings.cameraId} onChange={(e) => { updateSettings({ cameraId: e.target.value }); cam.stop(); }}>
              <option value="">Mặc định</option>{cams.map((c, i) => <option key={c.deviceId} value={c.deviceId}>{c.label || `Camera ${i + 1}`}</option>)}
            </select></label>
        )}
        <Toggle label="Đã đồng ý dùng camera" desc="Tắt để VSign hỏi lại trước mỗi lần luyện." checked={!!profile.settings.cameraConsent} onChange={(v) => updateSettings({ cameraConsent: v })} />
      </div>
    </div>
  );
}

function AiSettings() {
  const { profile, updateSettings } = useApp();
  const mode = profile.settings.aiMode;
  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {[['local', 'AI trên thiết bị', 'MediaPipe 21 điểm/tay, Pose + CNN A–F và 0–9. Tự mở khi bật camera trong truyện.', Zap], ['demo', 'Chế độ Demo Mô phỏng', 'Dùng nút mô phỏng để thử luồng. Kết quả luôn gắn nhãn minh họa.', FlaskConical]].map(([k, l, d, I]) => (
          <button key={k} onClick={() => updateSettings({ aiMode: k })} aria-pressed={mode === k} className={`rounded-3xl p-4 text-left ring-2 transition ${mode === k ? 'bg-sky-50 ring-sky-500' : 'bg-white ring-ink/10'}`}>
            <p className="flex items-center gap-2 font-semibold"><I size={18} /> {l}</p><p className="mt-1 text-sm text-ink-soft">{d}</p>
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-mint-100/60 p-3 text-sm text-ink-soft"><p className="font-semibold text-ink">Không cần máy chủ AI.</p><p className="mt-1">Đọc từng chữ số/chữ cái trong truyện “Hộp quà bí mật” hoặc “Mật mã bảng chữ”. Các từ VSL khác hiện hỗ trợ theo dõi tay và tự đối chiếu; chưa chấm được nghĩa và động tác động.</p></div>
    </>
  );
}

function SettingsTab() {
  const app = useApp();
  const { profile, updateSettings, setRegion, exportData, importData, resetProgress, deleteLocalData, toast, session } = app;
  const s = profile.settings;
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [confirm, setConfirm] = useState(null);
  const multi = profile.plan === 'promax';
  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vsign-tien-do-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const upload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { importData(await f.text()); toast({ title: 'Đã nhập bản sao lưu' }); } catch (err) { toast({ kind: 'error', title: 'Không nhập được', body: err.message }); }
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Section icon={Camera} title="Camera" desc="Camera chỉ bật khi bạn luyện tập hoặc kiểm tra tại đây. VSign không ghi hình hay lưu video."><CameraTest /></Section>
        <Section icon={Zap} title="Nhận diện ký hiệu"><AiSettings /></Section>
        <Section icon={ShieldCheck} title="Quyền riêng tư">
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
            <li>Camera chỉ kích hoạt khi bạn bắt đầu luyện tập, có chỉ báo khi đang bật.</li>
            <li>Không ghi hình, không lưu video. Ánh sáng được phân tích ngay trên thiết bị.</li>
            <li>Ảnh camera và AI đều xử lý trên thiết bị này; không gửi ảnh tới máy chủ. Video mẫu từ nguồn ngoài cần kết nối mạng.</li>
            <li>Tiến độ học được lưu trong trình duyệt này (localStorage).</li>
          </ul>
        </Section>
      </div>
      <div className="space-y-6">
        <Section icon={Volume2} title="Âm thanh">
          <VoiceSettings s={s} updateSettings={updateSettings} />
        </Section>
        <Section icon={MapPin} title="Vùng miền" desc={multi ? 'Pro Max: chuyển miền bất cứ lúc nào, tiến độ lưu riêng từng miền.' : 'Gói Free/Pro học 1 miền. Đổi miền chính sẽ giữ tiến độ của miền cũ (để dùng lại khi chuyển về).'}>
          <div className="grid grid-cols-3 gap-2">
            {REGIONS.map((r) => (
              <button key={r.id} onClick={() => { if (r.id === profile.region) return; if (multi) { setRegion(r.id); toast({ title: `Đang học ${r.label}` }); } else setConfirm({ type: 'region', region: r }); }}
                aria-pressed={profile.region === r.id} className={`rounded-3xl py-3 font-display text-lg font-bold ring-2 ${profile.region === r.id ? 'bg-sky-50 text-sky-700 ring-sky-500' : 'bg-white ring-ink/10'}`}>{r.label}</button>
            ))}
          </div>
        </Section>
        <Section icon={RefreshCw} title="Trải nghiệm học">
          <Toggle label="Tự bật toàn màn hình trình duyệt" desc="Khi bắt đầu câu chuyện hoặc thử thách." checked={s.autoFullscreen} onChange={(v) => updateSettings({ autoFullscreen: v })} />
          <Toggle label="Giảm chuyển động" desc="Tắt hiệu ứng chữ chạy và chuyển cảnh mạnh." checked={s.reduceMotion} onChange={(v) => updateSettings({ reduceMotion: v })} />
          <Toggle label="Mở khóa tất cả (chế độ thử nghiệm)" desc="Mở truyện, từ vựng, mọi chủ đề và số câu kiểm tra, cùng tất cả trò chơi để trải nghiệm." checked={s.devUnlockAll} onChange={(v) => updateSettings({ devUnlockAll: v })} />
        </Section>
        <Section icon={Download} title="Dữ liệu">
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={download}><Download size={18} /> Xuất tiến độ</button>
            <button className="btn-ghost" onClick={() => fileRef.current?.click()}><Upload size={18} /> Nhập bản sao lưu</button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={upload} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost text-coral-500" onClick={() => setConfirm({ type: 'reset' })}><RefreshCw size={18} /> Học lại từ đầu</button>
            <button className="btn-ghost text-coral-500" onClick={() => setConfirm({ type: 'delete' })}><Trash2 size={18} /> {session.guest ? 'Xóa dữ liệu trải nghiệm' : 'Xóa tài khoản'}</button>
          </div>
        </Section>
      </div>
      <Confirm open={!!confirm} danger={confirm?.type !== 'region'}
        title={confirm?.type === 'region' ? `Đổi miền học chính sang ${confirm.region.label}?` : confirm?.type === 'reset' ? 'Xóa toàn bộ tiến độ?' : 'Xóa tài khoản và dữ liệu?'}
        body={confirm?.type === 'region' ? 'Tiến độ của miền hiện tại vẫn được giữ lại. Gói Pro Max cho phép học song song nhiều miền.' : confirm?.type === 'reset' ? 'XP, sao, vật phẩm và tiến độ của miền hiện tại sẽ bị xóa. Không thể hoàn tác.' : 'Mọi dữ liệu trên trình duyệt này sẽ bị xóa. Không thể hoàn tác.'}
        confirmLabel={confirm?.type === 'region' ? 'Đổi miền' : 'Xóa'} onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm.type === 'region') { setRegion(confirm.region.id); toast({ title: `Đã chuyển sang ${confirm.region.label}` }); }
          if (confirm.type === 'reset') { resetProgress(); toast({ title: 'Đã đặt lại tiến độ' }); }
          if (confirm.type === 'delete') { deleteLocalData(); navigate('/'); }
          setConfirm(null);
        }} />
    </div>
  );
}

function VoiceSettings({ s, updateSettings }) {
  const [voice, setVoice] = useState(() => vietnameseVoice());
  useEffect(() => {
    const on = () => setVoice(vietnameseVoice());
    window.speechSynthesis?.addEventListener?.('voiceschanged', on);
    const t = setTimeout(on, 600);
    return () => { window.speechSynthesis?.removeEventListener?.('voiceschanged', on); clearTimeout(t); };
  }, []);
  return (
    <>
      <Toggle label="Giọng đọc lời dẫn (tiếng Việt)" desc={!ttsSupported() ? 'Trình duyệt không hỗ trợ đọc văn bản.' : voice ? `Đang dùng: ${voice.name}` : 'Thiết bị chưa có giọng tiếng Việt nên VSign không đọc (để tránh giọng nước ngoài).'} checked={s.narration && !!voice} onChange={(v) => updateSettings({ narration: v })} />
      {ttsSupported() && !voice && (
        <div className="rounded-2xl bg-sun-100/70 p-3 text-xs leading-relaxed text-ink">
          <p className="font-semibold">Cách bật giọng đọc tiếng Việt chuẩn</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-soft">
            <li>Dùng <b>Microsoft Edge</b>: có sẵn giọng tự nhiên “HoaiMy” và “NamMinh”.</li>
            <li>Windows: Cài đặt → Thời gian & ngôn ngữ → Giọng nói → Thêm giọng → Tiếng Việt, sau đó mở lại trình duyệt.</li>
            <li>iPhone/iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt (Linh).</li>
          </ul>
        </div>
      )}
      <Toggle label="Hiệu ứng âm thanh" checked={s.sfx} onChange={(v) => updateSettings({ sfx: v })} />
      <label className="block"><span className="flex justify-between text-sm font-semibold"><span>Tốc độ đọc</span><span>{s.voiceRate.toFixed(1)}×</span></span>
        <input type="range" min="0.7" max="1.3" step="0.1" value={s.voiceRate} onChange={(e) => updateSettings({ voiceRate: Number(e.target.value) })} className="mt-2 w-full accent-sky-500" disabled={!voice} /></label>
      <button className="btn-ghost" disabled={!voice} onClick={() => { playSfx(true, 'success'); speak(`Xin chào, mình là ${heroName()}! Cùng học ngôn ngữ ký hiệu nhé.`, { enabled: true, rate: s.voiceRate }); }}><Volume2 size={18} /> Nghe thử</button>
    </>
  );
}
