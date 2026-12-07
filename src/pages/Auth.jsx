import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Scene } from '../art/Scene';
import { Avatar, AVATARS, Logo } from '../components/ui';
import { REGIONS } from '../data/config';
import { useApp } from '../store/AppStore';

export default function Auth() {
  const [params] = useSearchParams();
  const { session, profile, register, login, loginGuest } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const next = params.get('next') || '/library';

  useEffect(() => setError(''), [mode]);
  if (session && profile) return <Navigate to={profile.onboarded ? next : `/welcome?next=${encodeURIComponent(next)}`} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const email = form.email.trim();
    if (mode === 'register') {
      if (form.name.trim().length < 2) return setError('Tên hiển thị cần ít nhất 2 ký tự.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Nhập địa chỉ email hợp lệ.');
      if (form.password.length < 8) return setError('Mật khẩu cần ít nhất 8 ký tự.');
      if (form.password !== form.confirm) return setError('Hai mật khẩu chưa giống nhau.');
    } else if (!email || !form.password) return setError('Nhập email và mật khẩu.');
    setBusy(true);
    try {
      if (mode === 'register') await register(form); else await login(form);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="grid grid-cols-1 min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <Scene name="park" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-sky-700/50 to-transparent" />
        <div className="absolute left-10 top-10"><Link to="/"><Logo /></Link></div>
        <div className="absolute bottom-10 left-10 right-10 flex items-end gap-4 text-white">
          <div className="w-52 shrink-0"><Mascot pose="welcome" mood="celebrate" /></div>
          <div className="mb-8"><h2 className="text-4xl font-bold">Chào bạn!</h2><p className="mt-2 text-white/90">Nhân vật chính của mọi câu chuyện sẽ mang tên bạn. Cùng bước vào từng trang truyện và học từng ký hiệu nhé.</p></div>
        </div>
      </div>
      <div className="flex flex-col justify-center px-5 py-10 sm:px-12">
        <div className="mb-6 lg:hidden"><Link to="/"><Logo /></Link></div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-md">
          <h1 className="text-4xl font-bold">{mode === 'login' ? 'Mừng bạn quay lại' : 'Tạo tài khoản'}</h1>
          <p className="mt-1 text-ink-soft">{mode === 'login' ? 'Tiếp tục câu chuyện đang dở của bạn.' : 'Chỉ mất một phút để bắt đầu hành trình.'}</p>
          <div className="mt-6 grid grid-cols-2 rounded-full bg-white p-1 ring-1 ring-ink/10" role="tablist">
            {[['login', 'Đăng nhập'], ['register', 'Đăng ký']].map(([m, l]) => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-full py-2.5 font-semibold transition ${mode === m ? 'bg-sky-500 text-white' : 'text-ink-soft'}`}>{l}</button>
            ))}
          </div>
          <form onSubmit={submit} className="mt-6 space-y-3" noValidate>
            {mode === 'register' && <label className="block"><span className="mb-1 block text-sm font-semibold">Tên hiển thị</span><input className="input" value={form.name} onChange={set('name')} autoComplete="nickname" placeholder="Ví dụ: Minh An" maxLength={40} /></label>}
            <label className="block"><span className="mb-1 block text-sm font-semibold">Email</span><input className="input" type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="ban@email.com" /></label>
            <label className="block"><span className="mb-1 block text-sm font-semibold">Mật khẩu</span>
              <span className="relative block"><input className="input pr-12" type={show ? 'text' : 'password'} value={form.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="Ít nhất 8 ký tự" />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-soft" onClick={() => setShow((s) => !s)} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></span>
            </label>
            {mode === 'register' && <label className="block"><span className="mb-1 block text-sm font-semibold">Nhập lại mật khẩu</span><input className="input" type={show ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} autoComplete="new-password" /></label>}
            {error && <p className="rounded-2xl bg-coral-100 px-4 py-2.5 text-sm font-medium text-ink" role="alert">{error}</p>}
            <button className="btn-primary w-full py-3.5 text-lg" disabled={busy}>{busy ? <Loader2 className="animate-spin" size={20} /> : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</button>
          </form>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-mute"><span className="h-px flex-1 bg-ink/10" />hoặc<span className="h-px flex-1 bg-ink/10" /></div>
          <button className="btn-ghost w-full py-3.5" onClick={loginGuest}>Dùng thử không cần tài khoản <ArrowRight size={18} /></button>
          <p className="mt-6 text-center text-xs text-ink-mute">Prototype: tài khoản và tiến độ được lưu trong trình duyệt này (localStorage).</p>
        </motion.div>
      </div>
    </div>
  );
}

export function Welcome() {
  const { profile, updateProfile, setRegion } = useApp();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [region, setReg] = useState(profile.region);
  const done = () => {
    setRegion(region);
    updateProfile({ name: name.trim() || profile.name, avatar, onboarded: true });
    navigate(params.get('next') || '/library', { replace: true });
  };
  return (
    <div className="relative flex min-h-dvh items-center justify-center p-4">
      <Scene name="garden" className="absolute inset-0 h-full w-full" />
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative w-full max-w-xl rounded-5xl bg-white/95 p-6 shadow-lift backdrop-blur sm:p-9">
        <div className="flex items-center gap-4">
          <div className="w-24 shrink-0"><Mascot pose="present" mood="happy" equip={{ outfit: AVATARS[avatar] }} /></div>
          <div><p className="label">Chuẩn bị hành trình</p><h1 className="text-3xl font-bold leading-tight">Làm quen một chút nhé!</h1></div>
        </div>
        <label className="mt-6 block"><span className="mb-1 block text-sm font-semibold">Mình nên gọi bạn là gì?</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} /></label>
        <p className="mb-2 mt-5 text-sm font-semibold">Chọn ảnh đại diện</p>
        <div className="flex flex-wrap gap-3">
          {AVATARS.map((_, i) => (
            <button key={i} onClick={() => setAvatar(i)} aria-pressed={avatar === i} aria-label={`Ảnh đại diện ${i + 1}`} className={`rounded-full p-1 transition ${avatar === i ? 'bg-sky-500' : 'bg-transparent hover:bg-sky-100'}`}><Avatar index={i} size={56} /></button>
          ))}
        </div>
        <p className="mb-2 mt-5 flex items-center gap-1.5 text-sm font-semibold"><MapPin size={16} /> Bạn muốn học ký hiệu của miền nào?</p>
        <div className="grid grid-cols-3 gap-2">
          {REGIONS.map((r) => (
            <button key={r.id} onClick={() => setReg(r.id)} aria-pressed={region === r.id} className={`rounded-3xl px-3 py-4 font-display text-lg font-bold ring-2 transition ${region === r.id ? 'bg-sky-50 text-sky-700 ring-sky-500' : 'bg-white ring-ink/10 hover:ring-sky-300'}`}>{r.label}</button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-mute">Gói Free và Pro học 1 miền. Bạn có thể đổi miền chính trong Cài đặt.</p>
        <button className="btn-primary mt-6 w-full py-4 text-lg" onClick={done}>Vào thư viện truyện <ArrowRight size={20} /></button>
      </motion.div>
    </div>
  );
}
