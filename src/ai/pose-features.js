/**
 * Pose-reference classifier with explainable distances, trained from the
 * original Blue Family reference photos using a real 21-landmark detector.
 * Canonical local palm frame removes translation, hand size and in-plane turn.
 * This is prototype matching, not a trained lexical VSL classifier.
 */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const norm=a=>Math.sqrt(dot(a,a));
const scale=(a,s)=>a.map(x=>x*s);
const unit=a=>scale(a,1/Math.max(1e-8,norm(a)));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const distance=(a,b)=>norm(sub(a,b));
export function poseFeatures(world){
 if(!world||world.length!==21)return null;
 const p=world.map(q=>[q.x,q.y,q.z]);
 if(p.flat().some(v=>!Number.isFinite(v)))return null;
 const y=unit(sub(p[9],p[0])),side=sub(p[5],p[17]),x=unit(sub(side,scale(y,dot(side,y)))),z=unit(cross(x,y));
 const size=(distance(p[0],p[9])+distance(p[5],p[17]))/2;
 if(size<1e-5||norm(x)<.8||norm(y)<.8||norm(z)<.8)return null;
 const base=p[0],f=[];
 for(let i=1;i<21;i++){
  const v=scale(sub(p[i],base),1/size);
  const w=[4,8,12,16,20].includes(i)?1.3:1;
  f.push(dot(v,x)*w,dot(v,y)*w,Math.abs(dot(v,z))*.7*w);
 }
 // Joint bend and finger-tip separation: useful for similar letters and digits.
 for(const finger of [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]){
  for(let i=1;i<3;i++)f.push(dot(unit(sub(p[finger[i-1]],p[finger[i]])),unit(sub(p[finger[i+1]],p[finger[i]])))*.8);
 }
 for(let a=4;a<=20;a+=4)for(let b=a+4;b<=20;b+=4)f.push(distance(p[a],p[b])/size*.7);
 return f;
}
export const poseDistance=(a,b)=>Math.sqrt(a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length);
export function rankPose(features,templates,domain){
 if(!features)return [];
 const labels=domain==='letters'?'ABCDEF':'0123456789';
 return Object.entries(templates).filter(([label])=>labels.includes(label)).map(([label,examples])=>{
  return {label,distance:Math.min(...examples.map(t=>poseDistance(features,t)))};
 }).sort((a,b)=>a.distance-b.distance);
}
export function decidePose(features,templates,domain,cnn){
 const rank=rankPose(features,templates,domain),first=rank[0],second=rank[1];
 if(!first||!second)return {status:'uncertain'};
 const gap=second.distance-first.distance;
 // A conservative absolute distance and inter-class separation gate. The old
 // CNN is a secondary vote, not authority when its mask domain differs.
 const agreement=cnn?.status==='ok'&&cnn.label===first.label;
 if((first.distance<=.20&&gap>=.022)||(agreement&&first.distance<=.26&&gap>=.009)){
  return {status:'ok',label:first.label,distance:first.distance,margin:gap,source:agreement?'pose+cnn':'pose',confidence:agreement?cnn.confidence:null};
 }
 return {status:'uncertain',distance:first.distance,margin:gap};
}
