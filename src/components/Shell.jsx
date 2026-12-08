import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, BookText, ChevronDown, ClipboardCheck, Crown, Flame, Gamepad2, LogOut, Settings, Shirt, TrendingUp, UserRound } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { regionLabel } from '../data/config';
import { useApp } from '../store/AppStore';
import { SiteFooter } from './SiteFooter';
import { Avatar, Logo } from './ui';

const NAV = [
  { to: '/library', label: 'Truyện kể', icon: BookOpen },
  { to: '/dictionary', label: 'Từ điển', icon: BookText },
  { to: '/kiem-tra', label: 'Kiểm tra', icon: ClipboardCheck },
  { to: '/tro-choi', label: 'Trò chơi', icon: Gamepad2 },
  { to: '/progress', label: 'Tiến độ', icon: TrendingUp },
  { to: '/shop', label: 'Tủ đồ', icon: Shirt },
];

export function StatPills({ compact = false }) {
  const { profile, xpAvailable, level } = useApp();
  return (
    <div className="app-stat-pills flex items-center gap-2">
      <Link to="/progress" className="chip bg-white px-2 py-2 text-sm ring-1 ring-ink/10 sm:px-3" title="Chuỗi ngày học">
        <Flame size={16} className={profile.streak.count ? 'fill-coral-300 text-coral-500' : 'text-ink-mute'} />
        {profile.streak.count}<span className={compact ? 'sr-only' : 'hidden xl:inline'}> ngày</span>
      </Link>
      <Link to="/shop" className="chip bg-white px-2 py-2 text-sm ring-1 ring-ink/10 sm:px-3" title={`Cấp ${level.level} · ${xpAvailable} XP có thể đổi`}>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sun-400 text-[10px] font-bold text-ink">XP</span>
        {xpAvailable}
      </Link>
    </div>
  );
}

function UserMenu() {
  const { profile, logout, session } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button className="flex items-center gap-1 rounded-full p-0.5 ring-1 ring-ink/10 hover:ring-sky-300" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Tài khoản">
        <Avatar index={profile.avatar} size={42} />
        <ChevronDown size={16} className="mr-1 hidden text-ink-soft sm:block" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="app-user-menu absolute right-0 top-full z-50 mt-2 w-64 overflow-y-auto overscroll-contain rounded-3xl bg-white p-2 shadow-lift ring-1 ring-ink/10">
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar index={profile.avatar} size={44} />
              <div className="min-w-0"><p className="truncate font-semibold">{profile.name}</p><p className="truncate text-xs text-ink-soft">{session?.guest ? 'Tài khoản trải nghiệm' : profile.email} · {regionLabel(profile.region)}</p></div>
            </div>
            {[['/profile', 'Hồ sơ', UserRound], ['/profile?tab=settings', 'Cài đặt', Settings], ['/pricing', 'Gói học', Crown]].map(([to, l, I]) => (
              <button key={to} role="menuitem" className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-lilac-50" onClick={() => { setOpen(false); navigate(to); }}><I size={18} className="text-ink-soft" /> {l}</button>
            ))}
            <button role="menuitem" className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-coral-500 hover:bg-coral-100" onClick={() => { setOpen(false); logout(); navigate('/'); }}><LogOut size={18} /> Đăng xuất</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ScrollToPageTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export function AppShell({ children, onTabIntent }) {
  const { profile } = useApp();
  return (
    <div className="app-shell flex min-h-dvh flex-col">
      <ScrollToPageTop />
      <header className="app-header sticky top-0 z-40 border-b border-ink/5 bg-lilac-50/95 lg:bg-lilac-50/85 lg:backdrop-blur-md">
        <div className="app-header-row mx-auto flex h-[68px] max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/library" aria-label="VSign – Thư viện truyện"><Logo /></Link>
          <nav className="app-header-tabs mx-auto hidden items-center gap-0.5 rounded-full bg-white/70 p-1 ring-1 ring-ink/5 lg:flex xl:gap-1" aria-label="Điều hướng chính">
            {NAV.map(({ to, label, icon: I }) => (
              <NavLink key={to} to={to} onPointerEnter={() => onTabIntent(to)} onFocus={() => onTabIntent(to)} className={({ isActive }) => `flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-2 text-[13px] font-semibold transition xl:gap-1.5 xl:px-3 xl:text-sm ${isActive ? 'bg-sky-500 text-white' : 'text-ink-soft hover:bg-white hover:text-ink'}`}>
                <I size={17} aria-hidden="true" /> <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="app-header-actions ml-auto flex items-center gap-2 lg:ml-0">
            <StatPills />
            {profile.plan === 'free' && <Link to="/pricing" className="btn-sun hidden shrink-0 whitespace-nowrap px-4 py-2 text-sm xl:inline-flex"><Crown size={16} /> Nâng cấp</Link>}
            <UserMenu />
          </div>
        </div>
      </header>
      <main className="min-w-0 flex-1">{children}</main>
      <SiteFooter className="app-footer" />
      <nav className="app-mobile-tabs fixed inset-x-0 bottom-0 z-40 border-t border-ink/5 bg-white/95 lg:hidden" aria-label="Điều hướng">
        <div className="mx-auto grid max-w-3xl grid-cols-6">
          {NAV.map(({ to, label, icon: I }) => (
            <NavLink key={to} to={to} onPointerEnter={() => onTabIntent(to)} onFocus={() => onTabIntent(to)} className={({ isActive }) => `flex min-w-0 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-semibold sm:text-[11px] ${isActive ? 'text-sky-600' : 'text-ink-mute'}`}>
              {({ isActive }) => (<><span className={`flex h-7 w-full max-w-12 shrink-0 items-center justify-center rounded-full ${isActive ? 'bg-sky-100' : ''}`}><I size={19} aria-hidden="true" /></span><span className="leading-tight">{label}</span></>)}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
