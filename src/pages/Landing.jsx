import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Camera, ChevronDown, Lock, MapPin, Repeat2, ShieldCheck, Users, Zap, CheckCircle2, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mascot } from '../art/Mascot';
import { Scene } from '../art/Scene';
import { PricingContent } from '../components/PricingContent';
import { SiteFooter } from '../components/SiteFooter';
import { Logo,SpringButton } from '../components/ui';
import { MICRO_STORIES } from '../data/stories';
import { useApp } from '../store/AppStore';

const fade = { initial: { y: 24, opacity: 0 }, whileInView: { y: 0, opacity: 1 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5 } };

const FAQ = [
  ['VSign phù hợp với ai?', 'Trẻ em là nhóm người học chính, nhưng nội dung và giao diện đủ tinh tế để phụ huynh, giáo viên và người lớn cùng học.'],
  ['Camera có ghi hình tôi không?', 'Không. Camera chỉ bật khi bạn luyện tập, hình ảnh không được ghi lại, lưu trữ hay gửi đi. Ánh sáng được kiểm tra ngay trên thiết bị.'],
  ['Video ký hiệu lấy từ đâu?', 'Video liên kết từ QIPEDC, mô tả đối chiếu chuẩn quốc gia và Từ điển Ngôn ngữ Ký hiệu Việt Nam. Khi chưa có mẫu, VSign ghi rõ trạng thái và dùng sơ đồ tham khảo thay vì tự tạo ký hiệu chuẩn.'],
  ['AI hoạt động như thế nào?', 'MediaPipe nhận diện 21 điểm trên mỗi bàn tay. Trong các câu chuyện chữ và số, bộ so khớp landmark 3D kết hợp CNN nhận diện ký tự A–F và 0–9 ngay trên thiết bị. Các từ VSL động hiện luyện theo mẫu, chưa được AI chấm nghĩa.'],
  ['Tôi có thể học theo vùng miền không?', 'Có. Bạn chọn miền Bắc, Trung hoặc Nam khi bắt đầu. Gói Pro Max cho phép học, so sánh và chuyển đổi giữa nhiều miền.'],
];

export default function Landing() {
  const { session } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [faq, setFaq] = useState(0);
  const start = () => navigate(session ? '/library' : '/auth?mode=register');
  const openStory=id=>navigate(session?'/story/'+id:'/auth?next='+encodeURIComponent('/story/'+id));
  const jump=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
  useEffect(() => {
    if(params.get('section') === 'hoi-dap') document.getElementById('hoi-dap')?.scrollIntoView();
  }, [params]);
  const previews = ['mot-ngay-o-nha','buoi-hoc-dau-tien','gio-ra-choi','hop-but-mau'].map((id) => MICRO_STORIES.find((s) => s.id === id));

  return (
    <div className="overflow-hidden">
      <header className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="ml-8 hidden gap-6 text-sm font-semibold text-ink-soft md:flex">
          {[['cach-hoc','Cách học'],['cau-chuyen','Câu chuyện'],['bang-gia','Bảng giá'],['hoi-dap','Hỏi đáp']].map(([id,label])=><button key={id} onClick={()=>jump(id)} className="hover:text-sky-600">{label}</button>)}
        </nav>
        <div className="ml-auto flex gap-2">
          {session ? <Link to="/library" className="btn-primary px-4 py-2.5">Vào thư viện</Link> : (
            <><Link to="/auth" className="btn-ghost px-4 py-2.5">Đăng nhập</Link><Link to="/auth?mode=register" className="btn-primary hidden px-4 py-2.5 sm:inline-flex">Đăng ký</Link></>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="paper-outline relative isolate grid overflow-hidden rounded-[32px] bg-gradient-to-br from-white via-[#F1F7FF] to-[#E2F1FE] ring-1 ring-white lg:grid-cols-[1.06fr_.94fr]">
          <div className="relative z-10 flex flex-col justify-center p-7 sm:p-12 lg:p-14">
            <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="chip w-fit bg-white text-sky-700 ring-1 ring-sky-200"><BookOpen size={14} /> Thư viện truyện tương tác</motion.span>
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mt-4 max-w-xl text-balance text-4xl font-extrabold leading-[1.05] sm:text-6xl">
              Chuyện kể<br/><span className="text-sky-500">bằng tay</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-4 text-lg text-ink-soft">
              Khám phá ngôn ngữ ký hiệu Việt Nam trong từng câu chuyện. Hóa thân vào nhân vật chính, xem video mẫu và thực hành để mở chương mới.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-7 flex flex-wrap gap-3">
              <SpringButton onClick={start} className="btn-primary px-7 py-4 text-lg">Bắt đầu hành trình <ArrowRight size={20} /></SpringButton>
              <button onClick={()=>openStory('mot-ngay-o-nha')} className="btn-ghost px-5 py-4 text-lg"><Zap size={18} className="text-sky-600"/> Thử luyện cùng AI</button>
            </motion.div>
            <p className="mt-5 flex items-center gap-2 text-sm text-ink-soft"><ShieldCheck size={16} className="text-mint-500" /> Miễn phí để bắt đầu · AI local, không tải camera lên mạng</p>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-3 border-t border-sky-200/70 pt-5">{[[String(MICRO_STORIES.length),'Câu chuyện'],['10','Chủ đề'],['21','Điểm mốc/tay']].map(([n,l])=><div key={l}><p className="font-display text-3xl font-bold text-sky-700">{n}</p><p className="text-xs font-medium text-ink-mute">{l}</p></div>)}</div>
          </div>
          <div className="relative m-3 mt-0 flex min-h-[350px] items-center justify-center overflow-hidden rounded-[26px] bg-[#C4E4F6] p-5 sm:m-5 lg:ml-0 lg:min-h-[510px]">
            <Scene name="home-out" className="absolute inset-0 h-full w-full" interactive/>
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-[#1D435A]/15"/>
            <motion.div initial={{ scale:.9,opacity:0 }} animate={{scale:1,opacity:1}} transition={{delay:.12,type:'spring',damping:19}} className="relative z-10 mt-4 w-60 sm:w-72 lg:w-[20rem]"><Mascot pose="welcome" mood="happy"/></motion.div>
            <div className="absolute left-4 top-4 rounded-2xl bg-white/95 px-4 py-2 shadow-soft"><p className="label">Chương 01</p><p className="font-display text-lg font-bold">Một ngày ở nhà</p><div className="mt-1 flex gap-1">{[0,1,2].map(i=><Star key={i} size={13} fill={i===0?'#F5BE48':'#E3EAF3'} stroke={i===0?'#E1AE42':'#C4D0DE'}/>)}</div></div>
            <motion.div className="absolute bottom-4 right-4 z-20 max-w-[230px] rounded-[20px] bg-white/95 p-4 shadow-lift" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:.25}}><p className="flex items-center gap-1.5 text-xs font-semibold text-mint-600"><CheckCircle2 size={15}/> AI on-device</p><div className="mt-2 flex items-center gap-3"><svg viewBox="0 0 40 40" className="h-12 w-12 -rotate-90"><circle cx="20" cy="20" r="16" fill="none" stroke="#E6F1EC" strokeWidth="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="#2FB67A" strokeWidth="5" strokeLinecap="round" strokeDasharray="100.5" strokeDashoffset="13"/></svg><div><p className="font-display text-2xl font-bold leading-none text-ink">87%</p><p className="text-[11px] font-semibold text-mint-600">Đạt yêu cầu!</p></div></div><p className="mt-2 text-[11px] leading-relaxed text-ink-soft">Độ chính xác được chấm ngay trên máy khi bạn ký “Xin chào”.</p></motion.div>
          </div>
        </div>
      </section>

      {/* Cách học */}
      <section id="cach-hoc" className="mx-auto max-w-7xl scroll-mt-6 px-4 py-20 sm:px-6">
        <motion.div {...fade} className="mx-auto max-w-2xl text-center">
          <p className="label">Learn through stories</p>
          <h2 className="mt-2 text-3xl font-bold sm:text-5xl">Không phải bài tập – là một cuộc phiêu lưu</h2>
          <p className="mt-3 text-ink-soft">Mỗi bài học là một câu chuyện ngắn. Khi nhân vật cần giao tiếp, câu chuyện tạm dừng để bạn học và thực hành ký hiệu.</p>
        </motion.div>
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { icon: BookOpen, title: 'Bước vào câu chuyện', text: 'Chọn một cuốn truyện, hóa thân vào nhân vật mang tên bạn qua những tình huống đời thường.', scene: 'home-in', pose: 'present', mood: 'happy' },
            { icon: Camera, title: 'Quan sát & thực hành', text: 'Xem video mẫu, bật camera và luyện ngay trên nền truyện – không chuyển trang.', scene: 'park', pose: 'think', mood: 'thinking' },
            { icon: Repeat2, title: 'Ghi nhớ & ôn tập', text: 'Story Challenge kiểm tra khả năng nhớ, Story Review ôn lại những ký hiệu còn yếu.', scene: 'festival', pose: 'cheer', mood: 'celebrate' },
          ].map((s, i) => (
            <motion.div key={s.title} {...fade} transition={{ delay: i * 0.08 }} className="card overflow-hidden">
              <div className="relative h-48">
                <Scene name={s.scene} className="absolute inset-0 h-full w-full" />
                <div className="absolute bottom-0 left-1/2 w-32 -translate-x-1/2 translate-y-3"><Mascot pose={s.pose} mood={s.mood} /></div>
                <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-white font-display text-lg font-bold text-sky-600">{i + 1}</span>
              </div>
              <div className="p-6"><h3 className="flex items-center gap-2 text-xl font-bold"><s.icon size={20} className="text-sky-500" />{s.title}</h3><p className="mt-2 text-ink-soft">{s.text}</p></div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Câu chuyện */}
      <section id="cau-chuyen" className="scroll-mt-6 bg-white/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div {...fade} className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="label">Thư viện truyện</p><h2 className="mt-2 text-3xl font-bold sm:text-5xl">Khám phá thế giới truyện</h2></div>
            <button onClick={start} className="btn-soft">Xem tất cả <ArrowRight size={18} /></button>
          </motion.div>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {previews.map((s, i) => (
              <motion.button key={s.id} {...fade} transition={{ delay: i * 0.06 }} onClick={()=>openStory(s.id)} className="card group overflow-hidden text-left transition hover:-translate-y-1">
                <div className="relative aspect-[4/3.4]">
                  <Scene name={s.cover} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" />
                  {s.aiSupported&&<span className="chip absolute left-3 top-3 bg-white/95 text-mint-600"><Zap size={13}/> AI local</span>}
                  {i===3&&<span className="chip absolute left-3 top-3 bg-white/95">Chủ đề Pro</span>}
                  {i === 0 && <span className="chip absolute left-3 top-3 bg-white/90 text-ink">Bắt đầu ở đây</span>}
                </div>
                <div className="flex items-center justify-between gap-2 p-4"><p className="font-display text-lg font-bold leading-tight">{s.title}</p><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-600"><ArrowRight size={18} /></span></div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Lợi ích */}
      <section className="mx-auto grid grid-cols-1 max-w-7xl gap-5 px-4 py-20 sm:px-6 md:grid-cols-3">
        {[
          [Users, 'Cho trẻ em và người lớn', 'Hình minh họa tươi sáng, chữ ngắn, nút lớn – nhưng không trẻ con quá mức.'],
          [MapPin, 'Theo vùng miền', 'Chọn miền Bắc, Trung hoặc Nam. Pro Max so sánh cách ký giữa các miền.'],
          [ShieldCheck, 'Riêng tư & an toàn', 'Camera chỉ bật khi luyện tập, không ghi hình, không lưu video.'],
        ].map(([I, t, d], i) => (
          <motion.div key={t} {...fade} transition={{ delay: i * 0.06 }} className="rounded-4xl bg-gradient-to-br from-white to-lilac-100 p-7 ring-1 ring-ink/5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500 text-white"><I size={24} /></span>
            <h3 className="mt-4 text-xl font-bold">{t}</h3><p className="mt-2 text-ink-soft">{d}</p>
          </motion.div>
        ))}
      </section>

      {/* Bảng giá */}
      <section id="bang-gia" className="scroll-mt-6 bg-gradient-to-b from-lilac-100/60 to-lilac-50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <motion.div {...fade} className="mb-8 text-center"><p className="label">Bảng giá</p><h2 className="mt-2 text-3xl font-bold sm:text-5xl">Chọn gói phù hợp</h2></motion.div>
          <PricingContent />
        </div>
      </section>

      {/* FAQ */}
      <section id="hoi-dap" className="mx-auto max-w-3xl scroll-mt-6 px-4 py-20 sm:px-6">
        <h2 className="text-center text-3xl font-bold sm:text-4xl">Câu hỏi thường gặp</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="card overflow-hidden">
              <button className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold" onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i}>
                {q}<ChevronDown size={20} className={`shrink-0 transition ${faq === i ? 'rotate-180' : ''}`} />
              </button>
              {faq === i && <p className="px-5 pb-5 text-ink-soft">{a}</p>}
            </div>
          ))}
        </div>
      </section>

      <SiteFooter onHelp={() => jump('hoi-dap')} />
    </div>
  );
}
