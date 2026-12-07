import { motion } from 'framer-motion';
import {useId} from 'react';
import {getSign} from '../data/vocabulary';
/** Illustrated mission objects change with the story, without creating a separate game screen. */
export function StoryProps({story,index,phase,signId}){
 const gid=useId().replace(/:/g,'');
 if(!story.aiSupported||phase==='sign-review'||phase==='complete')return null;
 const gift=story.id==='hop-qua-bi-mat',code=getSign(signId)?.sequence||[];
 const completed=phase==='celebrate';
 const colors=gift?['#86D2C0','#319E91','#0E6A72']:['#8CB5F6','#527ED1','#254A9D'];
 if(gift)return <motion.svg key={index} aria-label="Hộp quà có mật mã" role="img" viewBox="0 0 360 300" className="pointer-events-none absolute right-[7%] top-[19%] w-[33vw] max-w-[420px] drop-shadow-sm sm:top-auto sm:bottom-[18%]" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{duration:.4}}>
  <defs><linearGradient id={'box'+gid} x2="1" y2="1"><stop stopColor={colors[0]}/><stop offset="1" stopColor={colors[1]}/></linearGradient><linearGradient id={'lid'+gid} x2="0" y2="1"><stop stopColor="#FDE5A5"/><stop offset="1" stopColor="#E9B652"/></linearGradient></defs>
  <ellipse cx="183" cy="272" rx="156" ry="18" fill="#315C72" opacity=".16"/>
  <path d="M76 106L252 106L314 143V251L137 274L76 231Z" fill={`url(#box${gid})`} stroke="#287D79" strokeWidth="2.5"/>
  <path d="M252 106L314 143V251L252 258Z" fill={colors[2]} opacity=".64"/>
  <path d="M137 145L314 143 M137 145V274" fill="none" stroke="#D0F1E8" strokeWidth="3" opacity=".6"/>
  <path d="M180 136V269L211 265V137Z" fill="#F8D179" opacity=".97"/>
  <motion.g animate={completed?{y:-42,rotate:-9}:{y:0,rotate:0}} transition={{type:'spring',stiffness:150,damping:16}} style={{transformOrigin:'76px 100px'}}>
   <path d="M64 103L239 94L322 134L146 151Z" fill={`url(#lid${gid})`} stroke="#C79343" strokeWidth="2"/>
   <path d="M64 103V128L146 174L322 157V134L146 151Z" fill="#E9B757" stroke="#CE9C45" strokeWidth="2"/>
   <path d="M163 101L195 99L278 139L246 143Z" fill="#FFF0C6"/>
   <path d="M159 102Q117 46 143 38Q177 28 189 91Q193 39 232 43Q270 58 198 104Z" fill="#F4BF5D" stroke="#D69A43" strokeWidth="3"/>
  </motion.g>
  <rect x="151" y="172" width="126" height="65" rx="15" fill="#F7FCFA" stroke="#287E82" strokeWidth="2.6"/>
  <text x="214" y="191" textAnchor="middle" fontSize="11" fill="#437B82" fontFamily="Be Vietnam Pro" fontWeight="700">MẬT MÃ</text>
  <text x="214" y="216" textAnchor="middle" fontSize="24" fill="#20566A" fontFamily="Nunito" fontWeight="800" letterSpacing="3">{completed?'✓':code.length?code.join(''): '•••'}</text>
  {completed&&[0,1,2,3].map(i=><motion.path key={i} d="M0 -13L3 -4L12 -4L5 2L8 12L0 6L-8 12L-5 2L-12 -4L-3 -4Z" fill="#FFD166" transform={`translate(${142+i*48} ${67-i%2*30})`} animate={{opacity:[0,1,0],scale:[.6,1.3,.8]}} transition={{duration:1.3,delay:i*.12}}/>)}
 </motion.svg>;
 return <motion.svg key={index} viewBox="0 0 390 218" role="img" aria-label="Bảng chữ nhiệm vụ" className="pointer-events-none absolute right-[7%] top-[18%] w-[35vw] max-w-[450px]" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
  <defs><linearGradient id={'panel'+gid} x2="0" y2="1"><stop stopColor="#FFFFFF"/><stop offset="1" stopColor="#D9E9FF"/></linearGradient></defs>
  <rect x="9" y="13" width="372" height="193" rx="24" fill="#264D77" opacity=".23"/><rect x="3" y="3" width="372" height="193" rx="24" fill={`url(#panel${gid})`} stroke="#8DAAE3" strokeWidth="4"/>
  <text x="189" y="37" fontSize="17" textAnchor="middle" fill="#405A8A" fontFamily="Be Vietnam Pro" fontWeight="700">Ô CHỮ BÍ MẬT</text>
  {(code.length?code:['A','B','C']).map((t,i)=><g key={i} transform={`translate(${46+i*101} 59)`}><rect width="88" height="95" rx="18" fill={completed?'#BDEDDC':'#759EE6'} stroke={completed?'#72BD9A':'#4A76C6'} strokeWidth="3"/><text x="44" y="65" textAnchor="middle" fontSize="54" fontFamily="Nunito" fontWeight="800" fill={completed?'#248871':'#fff'}>{completed?'✓':t}</text></g>)}
  <rect x="142" y="170" width="94" height="10" rx="5" fill="#B8CCE6"/>
 </motion.svg>;
}
