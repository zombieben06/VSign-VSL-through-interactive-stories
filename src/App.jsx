import { MotionConfig } from 'framer-motion';
import { Component, lazy, Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/Shell';
import { Toasts } from './components/ui';
import Auth, { Welcome } from './pages/Auth';
import Landing from './pages/Landing';
import Library from './pages/Library';
import { AppProvider, useApp } from './store/AppStore';

const ThemePage = lazy(() => import('./pages/ThemePage'));
const StoryDetail = lazy(() => import('./pages/StoryDetail'));
const StoryPlayer = lazy(() => import('./pages/StoryPlayer'));
const ChallengePlayer = lazy(() => import('./pages/ChallengePlayer'));
const ReviewPlayer = lazy(() => import('./pages/ReviewPlayer'));
const tabImports = {
  '/dictionary': () => import('./pages/Dictionary'),
  '/kiem-tra': () => import('./pages/Quiz'),
  '/tro-choi': () => import('./pages/Games'),
  '/progress': () => import('./pages/Progress'),
  '/shop': () => import('./pages/Shop'),
};
const Dictionary = lazy(tabImports['/dictionary']);
const Quiz = lazy(tabImports['/kiem-tra']);
const Games = lazy(tabImports['/tro-choi']);
const Progress = lazy(tabImports['/progress']);
const Shop = lazy(tabImports['/shop']);
const Profile = lazy(() => import('./pages/Profile'));
const Pricing = lazy(() => import('./pages/Pricing'));

function RequireUser() {
  const { session, profile } = useApp();
  const location = useLocation();
  if (!session || !profile) return <Navigate to={`/auth?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (!profile.onboarded && location.pathname !== '/welcome') return <Navigate to={`/welcome?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <Outlet />;
}

function MaybeShell() {
  const { session, profile } = useApp();
  return session && profile?.onboarded ? <ShellLayout /> : <Outlet />;
}

function preloadTab(to) {
  if (navigator.connection?.saveData) return;
  tabImports[to]?.().catch(() => {});
}

function ShellLayout() {
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    const warmTabs = () => Object.keys(tabImports).forEach(preloadTab);
    if (typeof window.requestIdleCallback === 'function') {
      const idle = window.requestIdleCallback(warmTabs, { timeout: 1500 });
      return () => window.cancelIdleCallback(idle);
    }
    const timer = window.setTimeout(warmTabs, 500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AppShell onTabIntent={preloadTab}>
      <RouteContent><Outlet /></RouteContent>
    </AppShell>
  );
}

const Loading = () => (
  <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm font-semibold text-ink-soft" role="status">
    <span className="h-6 w-6 animate-spin rounded-full border-2 border-sky-200 border-t-sky-500" aria-hidden="true" /> Đang mở trang…
  </div>
);

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-4xl font-bold">Trang này chưa có trong truyện</h1>
      <a href="#/library" className="btn-primary">Về thư viện</a>
    </div>
  );
}

/** Chặn lỗi hiển thị của một trang để cả ứng dụng không bị trắng; tự hồi phục khi chuyển trang. */
class PageBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null, resetKey: props.resetKey }; }
  static getDerivedStateFromProps({ resetKey }, state) {
    return resetKey === state.resetKey ? null : { error: null, resetKey };
  }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('VSign page error:', error, info?.componentStack); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-3xl font-bold">Trang này gặp sự cố nhỏ</h1>
        <p className="max-w-md text-ink-soft">Dữ liệu học của bạn vẫn an toàn. Hãy thử tải lại trang hoặc quay về thư viện.</p>
        <div className="flex gap-2"><button className="btn-primary" onClick={() => window.location.reload()}>Tải lại</button><a href="#/library" className="btn-ghost">Về thư viện</a></div>
      </div>
    );
  }
}

function RouteContent({ children }) {
  const { pathname } = useLocation();
  return (
    <PageBoundary resetKey={pathname}>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </PageBoundary>
  );
}

function AppRoutes() {
  return (
    <RouteContent>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route element={<MaybeShell />}><Route path="/pricing" element={<Pricing />} /></Route>
        <Route element={<RequireUser />}>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/play/:storyId" element={<StoryPlayer />} />
          <Route path="/challenge/:challengeId" element={<ChallengePlayer />} />
          <Route path="/review" element={<ReviewPlayer />} />
          <Route element={<ShellLayout />}>
            <Route path="/library" element={<Library />} />
            <Route path="/theme/:themeId" element={<ThemePage />} />
            <Route path="/story/:storyId" element={<StoryDetail />} />
            <Route path="/dictionary" element={<Dictionary />} />
            <Route path="/kiem-tra" element={<Quiz />} />
            <Route path="/tro-choi/:game?" element={<Games />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </RouteContent>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppMotion />
      </HashRouter>
    </AppProvider>
  );
}
function AppMotion(){
  const {profile}=useApp();
  return <MotionConfig reducedMotion={profile?.settings?.reduceMotion?'always':'user'}><AppRoutes/><Toasts/></MotionConfig>;
}
