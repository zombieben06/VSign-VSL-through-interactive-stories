import { motion } from 'framer-motion';
import { Check, Crown, Minus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PLANS, PLAN_TABLE, formatVND } from '../data/rewards';
import { useApp } from '../store/AppStore';
import { Confirm } from './ui';

export function PricingContent({ compact = false }) {
  const { profile, setPlan, toast } = useApp();
  const navigate = useNavigate();
  const [yearly, setYearly] = useState(false);
  const [pending, setPending] = useState(null);

  const choose = (plan) => {
    if (!profile) { navigate('/auth?mode=register&next=/pricing'); return; }
    if (plan.id === profile.plan) return;
    setPending(plan);
  };

  return (
    <div>
      <div className="flex justify-center">
        <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-ink/10" role="radiogroup" aria-label="Chu kỳ thanh toán">
          {[['Theo tháng', false], ['Theo năm', true]].map(([l, v]) => (
            <button key={l} role="radio" aria-checked={yearly === v} onClick={() => setYearly(v)} className={`relative rounded-full px-5 py-2 text-sm font-semibold transition ${yearly === v ? 'bg-sky-500 text-white' : 'text-ink-soft'}`}>
              {l}{v && <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${yearly ? 'bg-white/25' : 'bg-mint-100 text-mint-600'}`}>Tiết kiệm đến 35%</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {PLANS.map((p, i) => {
          const current = profile?.plan === p.id;
          const price = yearly ? p.yearly : p.monthly;
          const popular = p.id === 'pro';
          return (
            <motion.div key={p.id} initial={{ y: 16, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className={`relative flex flex-col rounded-4xl p-6 ring-1 ${popular ? 'bg-sky-500 text-white ring-sky-600 md:-translate-y-2' : 'bg-white ring-ink/10'}`}>
              <div className="flex items-center justify-between">
                <p className={`font-display text-xl font-bold ${popular ? '' : 'text-ink'}`}>{p.name.toUpperCase()}</p>
                {p.badge && <span className={`chip ${popular ? 'bg-sun-400 text-ink' : 'bg-lilac-100 text-lilac-500'}`}>{popular ? <Sparkles size={12} /> : <Crown size={12} />}{p.badge}</span>}
              </div>
              <p className="mt-3 font-display text-4xl font-extrabold">{price === 0 ? '0đ' : formatVND(price)}<span className="text-base font-semibold opacity-70">{price === 0 ? '' : yearly ? '/năm' : '/tháng'}</span></p>
              <p className={`text-sm ${popular ? 'text-white/80' : 'text-ink-soft'}`}>
                {p.id === 'free' ? p.tagline : yearly ? `Tương đương khoảng ${formatVND(Math.round(p.yearly / 12 / 10) * 10)}/tháng` : `${formatVND(p.yearly)}/năm · ${p.tagline}`}
              </p>
              <ul className="mt-4 flex-1 space-y-2 text-sm">
                {(p.perks ?? ['1 miền học.', 'Bài học & chủ đề cơ bản.', 'AI nhận diện giới hạn lượt.', 'Ôn tập cơ bản.']).map((x) => (
                  <li key={x} className="flex gap-2"><Check size={18} className={`shrink-0 ${popular ? 'text-sun-300' : 'text-mint-500'}`} />{x}</li>
                ))}
              </ul>
              <button onClick={() => choose(p)} disabled={current}
                className={`mt-6 ${popular ? 'btn bg-white text-sky-700 hover:bg-sky-50' : p.id === 'promax' ? 'btn bg-ink text-white hover:bg-ink/90' : 'btn-ghost'} disabled:opacity-70`}>
                {current ? 'Gói hiện tại' : p.id === 'free' ? 'Dùng gói Free' : `Chọn ${p.name}`}
              </button>
            </motion.div>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-8 overflow-x-auto rounded-4xl bg-white ring-1 ring-ink/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="border-b border-ink/5 bg-lilac-50/60"><th className="px-5 py-4 font-semibold">Quyền lợi</th>{['Free', 'Pro', 'Pro Max'].map((h) => <th key={h} className={`px-5 py-4 font-display text-base ${h === 'Pro' ? 'text-sky-600' : ''}`}>{h}</th>)}</tr></thead>
            <tbody>
              {PLAN_TABLE.map(([label, ...vals]) => (
                <tr key={label} className="border-b border-ink/5 last:border-0">
                  <td className="px-5 py-3.5 font-medium">{label}</td>
                  {vals.map((v, i) => <td key={i} className={`px-5 py-3.5 ${i === 1 ? 'bg-sky-50/60' : ''}`}>{v === 'Không' ? <span className="inline-flex items-center gap-1 text-ink-mute"><Minus size={14} /> Không</span> : v === 'Có' ? <span className="inline-flex items-center gap-1 font-semibold text-mint-600"><Check size={16} /> Có</span> : v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-center text-xs text-ink-mute">Prototype: chưa tích hợp thanh toán. Chọn gói sẽ chuyển quyền lợi ngay để bạn trải nghiệm.</p>

      <Confirm open={!!pending} title={pending ? `Chuyển sang gói ${pending.name}?` : ''}
        body={pending ? (pending.id === 'free' ? 'Các chủ đề Pro và tính năng nhiều miền sẽ bị khóa lại. Tiến độ vẫn được giữ.' : `${formatVND(yearly ? pending.yearly : pending.monthly)}${yearly ? '/năm' : '/tháng'}. Đây là mô phỏng – không có giao dịch thật nào được thực hiện.`) : ''}
        confirmLabel="Xác nhận" onCancel={() => setPending(null)}
        onConfirm={() => { setPlan(pending.id, yearly ? 'yearly' : 'monthly'); toast({ title: `Đã chuyển sang gói ${pending.name}`, body: pending.id === 'free' ? '' : 'Toàn bộ chủ đề đã được mở khóa.' }); setPending(null); }} />
    </div>
  );
}
