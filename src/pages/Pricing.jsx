import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { PricingContent } from '../components/PricingContent';
import { SiteFooter } from '../components/SiteFooter';
import { Logo } from '../components/ui';
import { useApp } from '../store/AppStore';

export default function Pricing() {
  const { session, profile } = useApp();
  return (<>
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {!session && <div className="mb-6 flex items-center justify-between"><Link to="/"><Logo /></Link><Link to="/" className="btn-ghost px-4 py-2"><ArrowLeft size={16} /> Trang chủ</Link></div>}
      <div className="flex flex-col items-center text-center">
        <div className="w-24"><Mascot pose="cheer" mood="celebrate" equip={profile?.equip} /></div>
        <p className="label mt-2">Nâng cấp gói</p>
        <h1 className="text-4xl font-extrabold sm:text-5xl">Học trọn vẹn cùng VSign</h1>
        <p className="mt-2 max-w-xl text-ink-soft">Mở khóa toàn bộ Storybook, thử thách và lượt camera không giới hạn. Pro Max dành cho người muốn học và so sánh nhiều miền.</p>
      </div>
      <div className="mt-8"><PricingContent /></div>
    </div>
    {!profile?.onboarded && <SiteFooter />}
  </>);
}
