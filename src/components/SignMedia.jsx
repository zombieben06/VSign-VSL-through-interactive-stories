import { useEffect,useRef,useState } from 'react';
import { BookOpen,ExternalLink,Film,Gauge,Hand,Loader2,MapPin,Pause,Play,PlayCircle,Repeat2,RotateCcw } from 'lucide-react';
import { getSign,REFERENCE_URL } from '../data/vocabulary';
import { variantsFor } from '../data/sign-sources';
import { regionLabel } from '../data/config';

const BASE=import.meta.env.BASE_URL;
let manifestPromise;
export function loadManifest(){return manifestPromise??=fetch(BASE+'videos/manifest.json').then(r=>r.ok?r.json():{}).catch(()=>({}));}
export function mediaFor(signId,region,manifest={}){
 const local=manifest[signId]?.[region]||manifest[signId]?.common;
 if(local&&typeof local.url==='string'&&['mp4','vimeo','youtube'].includes(local.type)){
  const url=local.type==='mp4'&&!/^https?:\/\//i.test(local.url)?BASE+local.url.replace(/^\//,''):local.url;
  return {...local,url,locale:local.locale||'Mẫu do đội VSign bổ sung',source:local.source||'Dữ liệu bổ sung'};
 }
 return variantsFor(signId,region).video;
}
let ytPromise;
function youtube(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 return ytPromise??=new Promise((resolve,reject)=>{
  const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev?.();resolve(window.YT);};
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;
  s.onerror=()=>{ytPromise=undefined;reject(Error('Không tải được YouTube.'));};document.head.appendChild(s);
  setTimeout(()=>{if(!window.YT?.Player){ytPromise=undefined;reject(Error('YouTube chưa phản hồi.'));}},12000);
 });
}
function clipID(type,url){
 if(type==='vimeo')return String(url).match(/^(?:https?:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?|)(\d+)(?:[/?#].*)?$/)?.[1];
 if(/^[\w-]{11}$/.test(url))return url;
 try{const u=new URL(url);if(['youtube.com','www.youtube.com','www.youtube-nocookie.com','youtu.be'].includes(u.hostname)){const v=u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).at(-1);return /^[\w-]{11}$/.test(v)?v:null;}}catch{}
 return null;
}

function Player({clip,autoPlay,compact,hideLabel,review,paused,label,onFail,onReady}){
 const player=useRef(null),video=useRef(null),host=useRef(null);
 const [state,setState]=useState('loading'),[playing,setPlaying]=useState(false),[rate,setRate]=useState(1),[loop,setLoop]=useState(true),[error,setError]=useState('');
 const loopRef=useRef(true);loopRef.current=loop;
 const failRef=useRef(onFail);failRef.current=onFail;
 const readyRef=useRef(onReady);readyRef.current=onReady;
 const ready=()=>{setState('ready');readyRef.current?.();},fail=()=>failRef.current?.();
 useEffect(()=>{
  let alive=true,instance=null;
  if(clip.type==='mp4')return;
  const id=clipID(clip.type,clip.url);if(!id){fail();return;}
  (async()=>{
   if(clip.type==='youtube'){
    const YT=await youtube();if(!alive)return;
    const node=document.createElement('div');host.current.replaceChildren(node);
    instance=new YT.Player(node,{videoId:id,height:'100%',width:'100%',playerVars:{autoplay:autoPlay?1:0,mute:1,playsinline:1,rel:0},events:{
     onReady:()=>{if(!alive)return;player.current={play:()=>instance.playVideo(),pause:()=>instance.pauseVideo(),replay:()=>{instance.seekTo(0,true);instance.playVideo();},rate:async r=>{if(!instance.getAvailablePlaybackRates().includes(r))throw Error('Video này không hỗ trợ tốc độ đã chọn.');instance.setPlaybackRate(r);},loop:()=>{}};instance.mute();ready();},
     onStateChange:e=>{if(!alive)return;setPlaying(e.data===YT.PlayerState.PLAYING);if(e.data===YT.PlayerState.ENDED&&loopRef.current){instance.seekTo(0,true);instance.playVideo();}},
     onPlaybackRateChange:e=>alive&&setRate(e.data),onError:()=>alive&&fail(),
    }});
   }else{
    const Vimeo=(await import('@vimeo/player')).default;if(!alive)return;
    instance=new Vimeo(host.current,{id:Number(id),autoplay:autoPlay,muted:true,loop:true,responsive:true});await instance.ready();if(!alive)return;
    player.current={play:()=>instance.play(),pause:()=>instance.pause(),replay:async()=>{await instance.setCurrentTime(0);await instance.play();},rate:r=>instance.setPlaybackRate(r),loop:v=>instance.setLoop(v)};
    instance.on('play',()=>alive&&setPlaying(true));instance.on('pause',()=>alive&&setPlaying(false));instance.on('ended',()=>alive&&setPlaying(false));instance.on('playbackratechange',e=>alive&&setRate(e.playbackRate));instance.on('error',()=>alive&&fail());ready();
   }
  })().catch(()=>alive&&fail());
  return()=>{alive=false;player.current=null;try{instance?.destroy?.()?.catch?.(()=>{});}catch{}};
 },[clip.type,clip.url,autoPlay]);
 useEffect(()=>{if(state!=='loading')return;const t=setTimeout(fail,15000);return()=>clearTimeout(t);},[state,clip.url]);
 useEffect(()=>{
  if((!review&&paused===undefined)||clip.type!=='mp4'||state!=='ready')return;
  if(autoPlay&&!paused)video.current?.play().catch(()=>{});else video.current?.pause();
 },[review,clip.type,autoPlay,paused,state]);
 const action=async fn=>{try{setError('');await fn();}catch(e){setError(e?.message||'Trình phát không hỗ trợ thao tác này.');}};
 const toggle=()=>action(()=>clip.type==='mp4'?(video.current.paused?video.current.play():video.current.pause()):playing?player.current?.pause():player.current?.play());
 const setSpeed=r=>action(async()=>{if(clip.type==='mp4'){video.current.playbackRate=r;setRate(r);}else{await player.current?.rate(r);if(clip.type==='vimeo')setRate(r);}});
 const toggleLoop=()=>action(async()=>{const next=!loop;if(clip.type==='mp4')video.current.loop=next;else await player.current?.loop(next);setLoop(next);});
 return <><div className={`sign-media-frame relative overflow-hidden bg-[#223B54] ${review?'review-media-frame aspect-video':compact&&!hideLabel?'aspect-[4/3]':'aspect-video'}`}>
  {clip.type==='mp4'?<video ref={video} src={clip.url} aria-label={label} className="h-full w-full object-contain" muted playsInline loop={loop} autoPlay={autoPlay&&!paused} preload="auto" onLoadedData={ready} onError={fail} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onRateChange={e=>setRate(e.target.playbackRate)}/>:<div ref={host} className="absolute inset-0 flex items-center justify-center [&_iframe]:h-full [&_iframe]:w-full"/>}
  {state==='loading'&&<div className="absolute inset-0 grid place-content-center gap-1 bg-sky-50 p-1 text-center text-xs text-sky-700 sm:gap-2 sm:text-sm"><Loader2 className="mx-auto animate-spin"/>Đang tải video mẫu…</div>}
  {hideLabel&&clip.code&&state==='ready'&&<span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-[12%] w-[44%] bg-[#1B6A85]"/>}
 </div><div className={`sign-media-tools flex flex-wrap items-center gap-1.5 bg-white p-2 ${review?'review-media-tools':''}`}>
  <button className="btn-icon h-9 w-9" aria-label={playing?'Tạm dừng':'Phát video'} disabled={state!=='ready'} onClick={toggle}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>
  <button className="btn-icon h-9 w-9" aria-label="Phát lại" disabled={state!=='ready'} onClick={()=>action(()=>clip.type==='mp4'?(video.current.currentTime=0,video.current.play()):player.current?.replay())}><RotateCcw size={15}/></button>
  <button className={`chip py-2 ${loop?'bg-sky-100 text-sky-700':'bg-lilac-50 text-ink-soft'}`} disabled={state!=='ready'} onClick={toggleLoop} aria-pressed={loop}><Repeat2 size={14}/> Lặp</button>
  <div className="ml-auto flex items-center gap-1 rounded-full bg-lilac-50 p-1"><Gauge size={13} className="ml-1 text-ink-mute"/>{[.5,.75,1].map(r=><button key={r} disabled={state!=='ready'} onClick={()=>setSpeed(r)} aria-pressed={rate===r} className={`rounded-full px-2 py-1.5 text-[11px] font-bold ${rate===r?'bg-sky-500 text-white':'text-ink-soft'}`}>{r}×</button>)}</div>
 </div>{error&&<p role="status" className="bg-sun-100 px-3 py-2 text-xs">{error}</p>}
 {!hideLabel&&review&&(clip.otherRegion||clip.related)&&<p className="review-media-note px-3 pb-2 text-[11px] leading-snug text-ink-soft">{[clip.otherRegion&&`Mẫu ${clip.locale}`,clip.related&&clip.note].filter(Boolean).join(' · ')}</p>}
 {!hideLabel&&!review&&clip.otherRegion&&<p className="flex items-center gap-1.5 bg-sun-100/70 px-3 py-1.5 text-[11px] font-semibold text-ink"><MapPin size={12}/> Chưa có video của miền đang học – đang phát mẫu {clip.locale}.</p>}
 {!hideLabel&&!review&&<p className="bg-white px-3 pb-2 text-[11px] text-ink-mute">{clip.source} · {clip.locale}{clip.note?' · '+clip.note:''}. <a href={clip.sourceUrl||clip.url} target="_blank" rel="noreferrer" className="font-semibold text-sky-700 hover:underline">Nguồn <ExternalLink size={10} className="inline"/></a></p>}</>;
}
export function SignMedia({signId,region='bac',hideLabel=false,showWord=true,compact=false,autoPlay=true,review=false,paused,assessment=false,className='',tokenIndex=0,onStatus}){
 const sign=getSign(signId);
 const [manifest,setManifest]=useState(null),[failed,setFailed]=useState(null),[loaded,setLoaded]=useState(null);
 useEffect(()=>{let live=true;loadManifest().then(m=>{if(live)setManifest(m||{});});return()=>{live=false;};},[]);
 const clip=(assessment&&!manifest)?null:mediaFor(signId,region,manifest||{});
 const usable=clip&&(!assessment||(clip.type==='mp4'&&clip.quizSafe!==false&&(clip.code||clip.quizSafe)));
 const status=assessment&&!manifest?'loading':!usable||failed===clip.url?'error':loaded===clip.url?'ready':'loading';
 const statusRef=useRef(onStatus);statusRef.current=onStatus;
 useEffect(()=>{statusRef.current?.(status);},[status]);
 if(!sign)return null;
 if(sign.kind!=='vsl'){
  const token=sign.sequence[Math.min(tokenIndex,sign.sequence.length-1)];
  return <div className={`overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10 ${className}`}><div className="sign-media-frame relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-sky-50 to-lilac-100 p-4"><img src={REFERENCE_URL(token)} alt={hideLabel?'Ảnh mẫu bàn tay':`Mẫu ký tự ${token} từ Blue Family`} className="h-full max-h-[260px] w-full rounded-2xl object-contain mix-blend-multiply"/>{!hideLabel&&showWord&&<span className="absolute left-3 top-3 chip bg-white text-sky-700 text-lg">{token}</span>}</div><div className="flex flex-wrap items-center gap-2 p-3 text-xs text-ink-soft"><Hand size={16} className="text-sky-600"/> Ảnh mẫu từ bộ ký tự 3.3 · Không phải mẫu từ vựng VSL.</div></div>;
 }
 return <div className={`overflow-hidden rounded-3xl bg-white ring-1 ring-ink/10 ${review?'review-media':''} ${className}`}>
 {!hideLabel&&(review?<h3 className="review-media-head px-3 py-2 font-display text-lg font-bold leading-tight sm:px-4 sm:py-3 sm:text-xl">{sign.word}</h3>:<div className="sign-media-title flex items-center justify-between gap-2 border-b border-ink/5 px-3 py-2.5"><span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-ink-soft"><Film size={14} className="shrink-0 text-sky-600"/><span>Video mẫu{showWord?' · '+sign.word:''}</span></span><span className="chip shrink-0 bg-sky-50 text-sky-700">{regionLabel(region)}</span></div>)}
 {usable&&status!=='error'?<Player key={clip.type+clip.url} clip={clip} compact={compact} autoPlay={autoPlay} hideLabel={hideLabel} review={review} paused={paused} label={hideLabel?'Video ký hiệu mẫu':`Video ký hiệu ${sign.word}`} onReady={()=>setLoaded(clip.url)} onFail={()=>{setLoaded(null);setFailed(clip.url);}}/>:assessment||review?<div className={`${review?'review-media-frame ':''}flex aspect-video flex-col items-center justify-center gap-1.5 bg-sky-50 p-2 text-center text-xs font-semibold text-ink-soft`}>{status==='loading'?<><Loader2 className="animate-spin" size={18}/>Đang tải video mẫu…</>:<><span>Video chưa tải được</span>{usable&&<button type="button" className="chip bg-white text-sky-700 ring-1 ring-sky-200" onClick={()=>setFailed(null)}><RotateCcw size={13}/> Tải lại video</button>}</>}</div>:<SourceCard sign={sign} region={region} onRetry={clip?()=>setFailed(null):null}/>}
 </div>;
}

/** Video chưa phát được (mất mạng / máy chủ QIPEDC chậm): thử lại ngay trong khung, kèm mô tả để vẫn học được. */
function SourceCard({sign,region,onRetry}){
 const note=variantsFor(sign.id,region).note;
 const rows=[['Hình dạng tay',note?.handshape],['Vị trí',note?.location],['Hướng lòng bàn tay',note?.palm],['Chuyển động',note?.movement]].filter(r=>r[1]);
 return <div className="sign-media-fallback bg-gradient-to-br from-[#EAF3FF] via-white to-[#EAF8F2] p-4">
  <div className="sign-media-frame flex min-h-min flex-col items-center justify-center gap-2 rounded-2xl bg-[#223B54] p-3 text-center text-white sm:aspect-video sm:p-4">
   <Film size={28} className="opacity-80"/><p className="font-semibold">Video mẫu “{sign.word}” đang tải chậm</p>
   <p className="max-w-xs text-xs text-white/75">Kiểm tra kết nối mạng rồi thử lại. Video phát trực tiếp từ QIPEDC – Bộ GD&ĐT.</p>
   {onRetry&&<button className="btn mt-1 bg-white px-4 py-2 text-sm text-sky-700" onClick={onRetry}><RotateCcw size={15}/> Tải lại video</button>}
  </div>
  {rows.length>0&&<dl className="sign-media-fallback-notes mt-3 grid gap-1.5 rounded-2xl bg-white/80 p-3 ring-1 ring-ink/5">{rows.map(([k,val])=><div key={k} className="grid gap-0.5 text-xs sm:grid-cols-[minmax(0,8rem)_1fr] sm:gap-2"><dt className="font-semibold text-ink-mute">{k}</dt><dd className="min-w-0 text-ink">{val}</dd></div>)}</dl>}
 </div>;
}

/** Ô video nhỏ cho câu hỏi “chọn video đúng”: tự phát, lặp, che chữ đáp án ở góc video; bấm ô để chọn. */
export function VideoTile({signId,region='bac',reveal=false,paused=false,onStatus}){
 const [manifest,setManifest]=useState(null),[state,setState]=useState('loading'),[nonce,setNonce]=useState(0);
 const video=useRef(null);
 useEffect(()=>{let live=true;loadManifest().then(m=>{if(live)setManifest(m||{});});return()=>{live=false;};},[]);
 const clip=manifest?mediaFor(signId,region,manifest):null;
 const usable=clip?.type==='mp4'&&clip.quizSafe!==false&&(clip.code||clip.quizSafe);
 const status=manifest&&!usable?'error':state;
 const statusRef=useRef(onStatus);statusRef.current=onStatus;
 useEffect(()=>{if(status!=='loading'||!usable)return;const t=setTimeout(()=>setState('error'),15000);return()=>clearTimeout(t);},[status,usable,clip?.url,nonce]);
 useEffect(()=>{statusRef.current?.(status);},[status]);
 useEffect(()=>{if(status==='ready'&&video.current){if(paused)video.current.pause();else video.current.play().catch(()=>{});}},[status,paused]);
 return <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#223B54]">
  {usable&&status!=='error'&&<video ref={video} key={clip.url+nonce} src={clip.url} className="h-full w-full object-contain" muted playsInline loop autoPlay={!paused} preload="auto" onLoadedData={()=>setState('ready')} onError={()=>setState('error')}/>}
  {status==='loading'&&<span className="absolute inset-0 grid place-content-center bg-sky-50 text-sky-700" aria-label="Đang tải video"><Loader2 className="animate-spin" size={20}/></span>}
  {status==='error'&&<div className="absolute inset-0 grid place-content-center gap-1 bg-sky-50 p-2 text-center text-[11px] font-semibold text-sky-700"><Film className="mx-auto" size={18}/>Video chưa tải được{usable&&<button type="button" onClick={()=>{setState('loading');setNonce(n=>n+1);}} className="mx-auto rounded-full bg-white px-2 py-0.5 ring-1 ring-sky-200">Tải lại</button>}</div>}
  {!reveal&&clip?.code&&status==='ready'&&<span aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-[12%] w-[44%] bg-[#1B6A85]"/>}
 </div>;
}
