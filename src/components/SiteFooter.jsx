import { ArrowRight, ArrowUpRight, Globe2, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Scene } from '../art/Scene';
import { QIPEDC } from '../data/sign-sources';
import { useApp } from '../store/AppStore';
import { Logo } from './ui';

const linkClass = 'inline-flex w-fit items-center gap-1 text-sm text-slate-200 hover:text-white hover:underline underline-offset-4';

export function SiteFooter({ className = '', onHelp }) {
  const { session, profile } = useApp();
  return (
    <footer className={`bg-[#121E3A] text-white ${className}`}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-11">
        <div className="relative isolate overflow-hidden rounded-4xl bg-[#1F3459] px-5 py-7 ring-1 ring-white/10 sm:px-8 sm:py-9">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[48%] overflow-hidden sm:block">
            <Scene name="garden" time="evening" className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1F3459] via-[#1F3459]/15 to-transparent" />
            <Mascot className="absolute -bottom-7 right-[9%] w-[9.5rem] lg:right-[13%] lg:w-[11rem]" pose="welcome" mood="happy" animate={false} equip={profile?.equip} />
          </div>
          <div className="sm:max-w-[58%]">
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">Học một ký hiệu. <span className="text-[#C1ECDC]">Mở một cuộc trò chuyện.</span></h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">Cùng VSign học cách chào hỏi, kể chuyện và kết nối bằng đôi tay.</p>
            <Link to={session ? '/library' : '/auth?mode=register'} className="btn mt-4 bg-white px-4 py-2.5 font-semibold text-[#18284B] hover:bg-sky-50 sm:mt-5">{session ? 'Mở thư viện truyện' : 'Bắt đầu học cùng VSign'} <ArrowRight size={17} /></Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-8 lg:grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" aria-label="VSign – Chuyện kể bằng tay, trang chủ"><Logo light /></Link>
            <p className="mt-2 font-display text-base font-bold">Chuyện kể bằng tay</p>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-slate-300">Khám phá ngôn ngữ ký hiệu Việt Nam qua truyện tương tác.</p>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-lg font-bold">Học cùng VSign</h3>
            <Link className={linkClass} to="/library">Thư viện truyện</Link>
            <Link className={linkClass} to="/dictionary">Từ điển</Link>
            <Link className={linkClass} to="/kiem-tra">Kiểm tra</Link>
            <Link className={linkClass} to="/tro-choi">Trò chơi</Link>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-lg font-bold">VSign</h3>
            <Link className={linkClass} to="/pricing">Gói học</Link>
            {onHelp ? <button type="button" className={linkClass} onClick={onHelp}>Câu hỏi thường gặp</button> : <Link className={linkClass} to="/?section=hoi-dap">Câu hỏi thường gặp</Link>}
            {profile?.onboarded && <Link className={linkClass} to="/profile?tab=settings">Cài đặt học tập</Link>}
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-lg font-bold">Nguồn học liệu</h3>
            <a className={linkClass} href={QIPEDC} target="_blank" rel="noreferrer">QIPEDC <ArrowUpRight size={13} aria-hidden="true" /></a>
            <a className={linkClass} href="https://tudienngonngukyhieu.com" target="_blank" rel="noreferrer">Từ điển NNKH Việt Nam <ArrowUpRight size={13} className="shrink-0" aria-hidden="true" /></a>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-5 text-xs text-slate-300 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <span className="flex items-center gap-1.5"><Globe2 size={15} aria-hidden="true" /> Tiếng Việt · © {new Date().getFullYear()} VSign</span>
          <span className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-[#C1ECDC]" aria-hidden="true" /> Hình ảnh camera được xử lý trên thiết bị.</span>
        </div>
      </div>
    </footer>
  );
}
