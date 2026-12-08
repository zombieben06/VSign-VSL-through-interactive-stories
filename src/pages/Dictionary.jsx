import { motion } from 'framer-motion';
import { ArrowLeft,Bike,BookOpen,Trees,Camera,Clock,Columns3,Crown,ExternalLink,Film,Footprints,GraduationCap,HandHeart,House,Lock,Palette,Play,Search,ShieldCheck,Smile,Sparkles,Utensils,X } from 'lucide-react';
import { useMemo,useState } from 'react';
import { Link,useNavigate,useSearchParams } from 'react-router-dom';
import { CameraPractice } from '../components/CameraPractice';
import { Phonology } from '../components/Phonology';
import { SignIcon } from '../components/SignIcon';
import { SignMedia } from '../components/SignMedia';
import { Modal,SpringButton } from '../components/ui';
import { REGIONS,regionLabel } from '../data/config';
import { storiesWithSign } from '../data/stories';
import { THEME_BY_ID } from '../data/themes';
import { VSL_VOCABULARY,getSign } from '../data/vocabulary';
import { DICTIONARY_TOPICS,NATIONAL,QIPEDC,variantsFor } from '../data/sign-sources';
import { canStudySign,mastery,normalizeVi,storyStatus } from '../lib/progress';
import { useApp } from '../store/AppStore';

const ICONS={family:House,greeting:HandHeart,food:Utensils,school:GraduationCap,feeling:Smile,action:Footprints,time:Clock,color:Palette,nature:Trees,object:Bike};
const TINTS={family:'#FFE9DD',greeting:'#E1F1FD',food:'#FFF0C8',school:'#DDE8FC',feeling:'#F6E3F1',action:'#DEF1EC',time:'#DFE6FD',color:'#F1E4FA',nature:'#E2F6E4',object:'#FFF1E0'};
const SWATCH={'mau-hong':'#F29EBE','mau-do':'#E96A66','mau-vang':'#F3CB54','mau-xanh-la':'#53AC79','mau-trang':'#FFFFFF','mau-den':'#253B50','mau-xanh-da-troi':'#7DBBE9','mau-tim':'#9C79C8','mau-cam':'#FF9A3D','mau-nau':'#9A6A43'};
const cities={bac:'Hà Nội',trung:'Đà Nẵng',nam:'TP.HCM'};
const topics=Object.fromEntries(DICTIONARY_TOPICS.map(t=>[t.id,t.title]));
const sourced=VSL_VOCABULARY.filter(v=>v.notes.length||v.videos.length);
const detailed=VSL_VOCABULARY.filter(v=>v.notes.length);

export default function Dictionary(){
 const {region,profile}=useApp();
 const [params,setParams]=useSearchParams(),[q,setQ]=useState(''),[topic,setTopic]=useState('all'),[filter,setFilter]=useState('all');
 const signId=params.get('sign'),sign=getSign(signId);
 const list=useMemo(()=>{
  const nq=normalizeVi(q);
  return VSL_VOCABULARY.filter(v=>{
   if(topic!=='all'&&v.topic!==topic)return false;
   if(filter==='source'&&!v.notes.length&&!v.videos.length)return false;
   if(filter==='learned'&&!region.signs[v.id]?.learned)return false;
   if(filter==='weak'){const m=mastery(region.signs[v.id]);if(m===null||m>=.75)return false;}
   return !nq||normalizeVi(v.word).includes(nq)||normalizeVi(v.meaning).includes(nq);
  }).sort((a,b)=>nq?Number(!normalizeVi(a.word).startsWith(nq))-Number(!normalizeVi(b.word).startsWith(nq)):Number(!a.notes.length&&!a.videos.length)-Number(!b.notes.length&&!b.videos.length));
 },[q,topic,filter,region]);
 return <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
  <section className="relative isolate overflow-hidden rounded-5xl bg-gradient-to-br from-[#E8F0FF] via-white to-[#E1F5EE] p-6 paper-outline sm:p-9">
   <div className="absolute -right-10 -top-14 -z-10 h-64 w-64 rounded-full border-[32px] border-white/65"/>
   <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_.9fr]">
    <div><span className="chip bg-white text-sky-700"><BookOpen size={15}/> VSign Language Atlas</span><h1 className="mt-3 text-4xl font-extrabold leading-none sm:text-5xl">Mỗi từ, một <span className="text-sky-600">cách kết nối.</span></h1><p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">Tìm từ vựng VSL theo chủ đề, xem video mẫu, đọc yếu tố âm vị và khám phá sự khác biệt từng địa phương.</p>
    <div className="mt-5 flex flex-wrap gap-2"><span className="chip bg-white px-3 py-2">{VSL_VOCABULARY.length} mục từ</span><span className="chip bg-white px-3 py-2 text-sky-700">{sourced.length} có nguồn cụ thể</span><span className="chip bg-white px-3 py-2 text-mint-600">{detailed.length} có mô tả</span></div></div>
    <div><label className="relative block"><Search size={23} className="absolute left-4 top-1/2 -translate-y-1/2 text-sky-600"/><input className="input rounded-[1.3rem] border-white py-4 pl-12 pr-10 text-lg shadow-soft" type="search" aria-label="Tìm từ vựng" placeholder="Thử “màu hồng”, “cam on”…" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button onClick={()=>setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2" aria-label="Xóa tìm kiếm"><X size={18}/></button>}</label><p className="mt-2 text-xs text-ink-mute">Tìm được cả tiếng Việt không dấu · {regionLabel(profile.region)}</p></div>
   </div>
  </section>
  <div className="flex flex-wrap gap-2">
   <button onClick={()=>setTopic('all')} aria-pressed={topic==='all'} className={`chip px-4 py-2.5 text-sm ${topic==='all'?'bg-ink text-white':'bg-white ring-1 ring-ink/10'}`}>Tất cả</button>
   {DICTIONARY_TOPICS.map(t=>{const I=ICONS[t.id];return <button key={t.id} onClick={()=>setTopic(t.id)} aria-pressed={topic===t.id} className={`chip px-3 py-2.5 ${topic===t.id?'bg-sky-500 text-white':'bg-white ring-1 ring-ink/10 hover:ring-sky-300'}`}><I size={15}/>{t.title}</button>;})}
  </div>
  <div className="flex flex-wrap items-center justify-between gap-2">
   <p className="text-sm font-semibold text-ink-soft">{list.length} kết quả</p>
   <div className="flex flex-wrap gap-1 rounded-full bg-white p-1 ring-1 ring-ink/10">{[['all','Tất cả'],['source','Có nguồn'],['learned','Đã luyện'],['weak','Cần ôn']].map(([k,l])=><button key={k} onClick={()=>setFilter(k)} className={`chip px-3 py-1.5 ${filter===k?'bg-sky-100 text-sky-700':'text-ink-soft'}`} aria-pressed={filter===k}>{l}</button>)}</div>
  </div>
  {list.length? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((v,i)=>{
   const rec=region.signs[v.id],hasVideo=!!variantsFor(v.id,profile.region).video,locked=!canStudySign(profile,v.id);
   return <motion.button key={v.id} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:.2,delay:Math.min(i,8)*.018}} onClick={()=>setParams({sign:v.id})} className={`card group flex min-h-[142px] flex-col p-4 text-left hover:-translate-y-0.5 hover:shadow-lift ${locked?'premium-locked-card':''}`}>
    <div className="flex items-start justify-between"><span className={locked?'premium-art':''}><SignIcon signId={v.id} size={48}/></span>{locked?<span className="chip bg-white/90 px-2 text-slate-700 ring-1 ring-slate-200"><Lock size={13}/> PRO</span>:<span className={`chip px-2 ${hasVideo?'bg-mint-100 text-mint-600':v.notes.length?'bg-sky-50 text-sky-700':'bg-ink/5 text-ink-mute'}`}>{hasVideo?<Film size={12}/>:<BookOpen size={12}/>} {hasVideo?'Video':v.videos?.length?'Video nguồn':v.notes.length?'Mô tả chuẩn':'Đang bổ sung'}</span>}</div>
    <span className="mt-3 block font-display text-2xl font-bold leading-tight">{v.word}</span><span className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">{v.meaning}</span>
    <div className="mt-auto flex items-center justify-between gap-2 pt-3"><span className={`truncate text-[11px] font-semibold ${locked?'text-slate-600':'text-ink-mute'}`}>{topics[v.topic]}</span><span className="flex shrink-0 items-center gap-1.5">{REGIONS.map(r=>{const yes=v.notes.some(n=>n.region===r.id)||v.videos.some(x=>x.region===r.id);return <span key={r.id} title={r.label+(yes?' có nguồn theo miền':' chưa có nguồn riêng')} className={`h-2 w-2 rounded-full ${yes?(locked?'bg-slate-500':'bg-sky-500'):'bg-ink/10'}`}/>;})}{rec?.learned&&!locked&&<span className="chip bg-mint-100 px-2 text-mint-600">Đã luyện</span>}</span></div>
   </motion.button>;
  })}</div>:<div className="card p-10 text-center"><BookOpen className="mx-auto mb-3 text-sky-500" size={32}/><p className="font-display text-2xl font-bold">Không tìm thấy từ phù hợp</p><button className="btn-soft mt-3" onClick={()=>{setQ('');setFilter('all');setTopic('all');}}>Xóa bộ lọc</button></div>}
  <footer className="rounded-4xl bg-white p-4 text-xs leading-relaxed text-ink-soft ring-1 ring-ink/10"><p className="flex items-center gap-2 font-semibold"><ShieldCheck size={16} className="text-mint-600"/> Nguồn tham khảo & minh bạch dữ liệu</p><p className="mt-2">Các mô tả được tóm tắt từ chuẩn quốc gia theo TT 17/2020/TT-BGDĐT và Từ điển Ngôn ngữ Ký hiệu Việt Nam, video liên kết từ QIPEDC. Chưa có đánh giá chuyên môn độc lập của đội VSign; không suy diễn vùng miền khi thiếu nguồn.</p><div className="mt-2 flex flex-wrap gap-3 font-semibold text-sky-700"><a href={QIPEDC} target="_blank" rel="noreferrer">QIPEDC ↗</a><a href="https://tudienngonngukyhieu.com" target="_blank" rel="noreferrer">Từ điển NNKH ↗</a><a href={NATIONAL} target="_blank" rel="noreferrer">Chuẩn quốc gia ↗</a></div></footer>
  {sign&&<SignDetail key={sign.id} sign={sign} onClose={()=>setParams({})}/>}
 </main>;
}
function SignDetail({sign,onClose}){
 const {profile,region}=useApp(),navigate=useNavigate(),multi=profile.plan==='promax',legacy=sign.kind!=='vsl';
 const [view,setView]=useState(profile.region),[compare,setCompare]=useState(false),[practice,setPractice]=useState(false),[token,setToken]=useState(0);
 const variants=legacy?null:variantsFor(sign.id,view),stories=storiesWithSign(sign.id);
 if(!canStudySign(profile,sign.id))return <LockedSign sign={sign} stories={stories} onClose={onClose}/>;
 const openStory=s=>navigate('/story/'+s.id);
 const matching=variants?.notes?.filter(n=>n.region===view)||[];
 return <Modal open onClose={onClose} label={sign.word} wide className="sm:!max-w-6xl">
  <div className="pr-10"><span className="chip bg-sky-100 text-sky-700">{legacy?'Mẫu ký tự 3.3':topics[sign.topic]}</span><h2 className="font-display mt-2 text-4xl font-extrabold sm:text-5xl">{sign.word}</h2><p className="text-ink-soft">{sign.meaning}</p></div>
  {!legacy&&<div className="mt-4 flex flex-wrap items-center gap-2 border-b border-ink/5 pb-3" aria-label="Biến thể theo miền">
   {REGIONS.map(r=><button key={r.id} disabled={!multi&&r.id!==profile.region} onClick={()=>{setView(r.id);setCompare(false)}} aria-pressed={!compare&&view===r.id} className={`chip px-3 py-2.5 ${!compare&&view===r.id?'bg-sky-500 text-white':'bg-lilac-50 text-ink-soft ring-1 ring-ink/5'}`}>{r.short} · {cities[r.id]} {!multi&&r.id!==profile.region&&<Lock size={12}/>}</button>)}
   {multi?<button className={`chip px-3 py-2.5 ${compare?'bg-ink text-white':'bg-white ring-1 ring-ink/10'}`} aria-pressed={compare} onClick={()=>setCompare(v=>!v)}><Columns3 size={15}/> So sánh 3 miền</button>:<Link to="/pricing" onClick={onClose} className="chip bg-sun-100 px-3 py-2.5"><Crown size={14}/> So sánh · Pro Max</Link>}
   <p className="w-full text-[11px] leading-relaxed text-ink-mute">Tên thành phố là vùng học ưu tiên. Bên dưới ghi chính xác địa phương từ nguồn; mẫu Huế không được coi là mẫu riêng Đà Nẵng.</p>
  </div>}
  {compare&&!legacy?<div className="mt-4 grid gap-3 md:grid-cols-3">{REGIONS.map(r=>{
   const v=variantsFor(sign.id,r.id),hasLocal=v.matched||v.video?.region===r.id;
   return <div key={r.id} className="min-w-0 space-y-2 rounded-3xl bg-lilac-50 p-3"><p className="font-display text-lg font-bold">{r.label}</p>{hasLocal?<><SignMedia signId={sign.id} region={r.id} compact autoPlay={false} showWord={false}/><Phonology signId={sign.id} region={r.id} compact all/></>:<div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-3xl bg-white p-5 text-center"><BookOpen size={30} className="text-sky-500"/><p className="font-semibold">Chưa có mẫu riêng cho {r.label.toLowerCase()}</p><p className="text-xs text-ink-soft">Không dùng mẫu của miền khác để suy ra biến thể tại {cities[r.id]}.</p>{v.standard&&<a href={v.standard.url} target="_blank" rel="noreferrer" className="chip bg-sky-50 text-sky-700">Xem chuẩn quốc gia ↗</a>}</div>}</div>;
  })}</div>:
   <div className="mobile-media-pair mt-4 grid gap-5 lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]">
    <div className="min-w-0 space-y-3">
     {legacy&&sign.sequence.length>1&&<div className="flex gap-2">{sign.sequence.map((t,i)=><button key={i} className={`chip px-4 py-2 text-lg ${token===i?'bg-sky-500 text-white':'bg-lilac-50'}`} onClick={()=>setToken(i)}>{t}</button>)}</div>}
     <SignMedia signId={sign.id} region={view} tokenIndex={token} paused={practice}/>
     {!legacy&&<p className="rounded-2xl bg-sky-50 p-3 text-xs leading-relaxed text-ink-soft">{!matching.length&&!variants.video?'Chưa có dữ liệu riêng cho '+regionLabel(view)+'. Nếu có mẫu tham khảo khác, địa phương được ghi trên thẻ nguồn.':'Video và mô tả có thể đến từ các nguồn/phiên bản khác nhau. Hãy đối chiếu trước khi học.'}</p>}
     <SpringButton className="btn-primary w-full" onClick={()=>setPractice(true)}><Camera size={18}/> {legacy?'Luyện mẫu chữ/số':'Luyện theo mẫu'} </SpringButton>
     {view!==profile.region&&!legacy&&<p className="text-xs text-ink-mute">Bảng luyện mở theo miền học chính: {regionLabel(profile.region)}.</p>}
    </div>
    <div className="min-w-0">
     <h3 className="mb-2 flex items-center gap-2 text-xl font-bold"><BookOpen size={19} className="text-sky-600"/> Hình dạng, vị trí & chuyển động</h3>
     <Phonology signId={sign.id} region={view} all/>
     {!legacy&&variants.otherNotes.length>0&&<details className="mt-3 rounded-2xl bg-lilac-50 p-3"><summary className="cursor-pointer font-semibold">Các địa phương có mô tả khác</summary><ul className="mt-2 space-y-2 text-xs">{variants.otherNotes.map(n=><li key={n.url}><span className="font-semibold">{n.locale} · </span>{n.movement||n.location||'Tham khảo nguồn'} <a href={n.url} target="_blank" rel="noreferrer" className="font-semibold text-sky-700">Nguồn ↗</a></li>)}</ul></details>}
    </div>
   </div>}
  <div className="mt-5 border-t border-ink/10 pt-4"><h3 className="text-xl font-bold">Học trong câu chuyện</h3>{stories.length?<div className="mt-3 grid gap-2 sm:grid-cols-2">{stories.map(s=>{const st=storyStatus(profile,region,s);return <button key={s.id} onClick={()=>openStory(s)} className="flex items-center gap-3 rounded-3xl bg-lilac-50 p-3 text-left hover:bg-sky-100"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-sky-600">{st.status==='locked'?<Lock size={17}/>:<BookOpen size={19}/>}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{s.title}</span><span className="block text-xs text-ink-mute">{THEME_BY_ID[s.themeId].title}</span></span><Play size={16} className="shrink-0 text-sky-600"/></button>})}</div>:<p className="mt-1 text-sm text-ink-soft">Mục từ mở rộng — bạn có thể luyện trực tiếp theo mẫu trong từ điển.</p>}</div>
  <CameraPractice open={practice} signId={sign.id} onClose={()=>setPractice(false)} onComplete={()=>setPractice(false)} title="Theo mẫu · Từ điển" wasWeak={(mastery(region.signs[sign.id])??1)<.75}/>
 </Modal>;
}

function LockedSign({sign,stories,onClose}){
 const story=stories[0];
 return <Modal open onClose={onClose} label={sign.word} className="premium-locked">
  <div className="space-y-4 pr-6">
   <div className="flex items-center gap-3"><span className="premium-art"><SignIcon signId={sign.id} size={52}/></span><span className="chip bg-white text-slate-700 ring-1 ring-slate-200"><Lock size={14}/> Nội dung Pro</span></div>
   <div><h2 className="text-3xl font-extrabold sm:text-4xl">{sign.word}</h2><p className="mt-1 text-ink-soft">{sign.meaning}</p></div>
   <p className="text-sm text-ink-soft">Ký hiệu xuất hiện trong “{story.title}”. Gói Pro mở video mẫu và phần luyện ký hiệu.</p>
   <div className="flex flex-wrap gap-2"><Link to="/pricing" className="btn-sun px-4 py-2.5"><Crown size={16}/> Xem gói Pro</Link><Link to={`/story/${story.id}`} className="btn-ghost px-4 py-2.5"><BookOpen size={16}/> Xem trước truyện</Link></div>
  </div>
 </Modal>;
}
