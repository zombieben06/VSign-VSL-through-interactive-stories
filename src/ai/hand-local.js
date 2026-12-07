/**
 * Local-only inference. MediaPipe provides real hand landmarks; the converted
 * Blue Family CNN classifies camera-derived 50x50 grayscale silhouettes.
 * It is NOT a general VSL word recognizer. No frame leaves the device.
 */
import {poseFeatures,decidePose} from './pose-features.js';
import {symbolAccuracy} from './sign-scorer.js';
const ASSETS = (import.meta.env?.BASE_URL || '/') + 'ai/';
export const LEGACY_LABELS = [...'ABCDEF0123456789'];
export const HAND_CONNECTIONS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[17,0]];
let trackerPromise, cnnPromise, bodyPromise;
let lastTime=0;

async function workerTracker(){
 const worker=new Worker(new URL('./hand-worker.js',import.meta.url),{type:'module'});
 const pending=new Map();let id=0;
 worker.onmessage=({data:m})=>{
  const p=pending.get(m.id);if(!p)return;
  clearTimeout(p.timer);pending.delete(m.id);
  if(m.error)p.reject(Error(m.error));else p.resolve(m);
 };
 worker.onerror=e=>{pending.forEach(p=>{clearTimeout(p.timer);p.reject(Error(e.message||'Worker AI không khả dụng.'));});pending.clear();};
 const request=(payload,transfer=[],ms=20000)=>new Promise((resolve,reject)=>{
  const key=++id;const timer=setTimeout(()=>{pending.delete(key);reject(Error('AI xử lý quá thời gian.'));},ms);
  pending.set(key,{resolve,reject,timer});worker.postMessage({...payload,id:key},transfer);
 });
 try{await request({type:'init',base:new URL(ASSETS,document.baseURI).href},[],45000);}
 catch(e){worker.terminate();throw e;}
 const canvas=document.createElement('canvas');
 return {runtime:'tfjs-cpu-worker',close:()=>worker.terminate(),estimate:async (source,staticImage)=>{
  const w=source.videoWidth||source.width,h=source.videoHeight||source.height;
  const s=Math.min(1,640/Math.max(w,h)),width=Math.max(1,Math.round(w*s)),height=Math.max(1,Math.round(h*s));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,width,height);
  const rgba=ctx.getImageData(0,0,width,height).data.buffer;
  return (await request({type:'frame',rgba,width,height,staticImage},[rgba])).hands;
 }};
}
async function createTfjsTracker(){
  if(typeof Worker!=='undefined')try{return await workerTracker();}catch{}
  const tf=await import('@tensorflow/tfjs');
  await tf.ready();
  await tf.setBackend('cpu');
  const pose=await import('@tensorflow-models/hand-pose-detection');
  const detector=await pose.createDetector(pose.SupportedModels.MediaPipeHands,{
    runtime:'tfjs',modelType:'lite',maxHands:2,
    detectorModelUrl:ASSETS+'hand-tfjs/detector/model.json',
    landmarkModelUrl:ASSETS+'hand-tfjs/landmark/model.json',
  });
  return {runtime:'tfjs-cpu',detector};
}

export function getTracker() {
  if (!trackerPromise) trackerPromise = (async()=>{
    // Tasks Vision needs a usable WebGL texture input even with the CPU
    // delegate. Use the official equivalent TFJS detector if this GPU path
    // is unavailable; the fallback graph models are also hosted locally.
    try{
      const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
      if(gl){
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        const { FilesetResolver, HandLandmarker }=await import('@mediapipe/tasks-vision');
        const files=await FilesetResolver.forVisionTasks(ASSETS+'mediapipe/wasm');
        const probe=document.createElement('canvas');probe.width=128;probe.height=128;
        for(const delegate of ['GPU','CPU']){
          let detector;
          try{
            detector=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:ASSETS+'mediapipe/hand_landmarker.task',delegate},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.55,minTrackingConfidence:.5});
            lastTime=Math.max(lastTime+.01,performance.now());
            detector.detectForVideo(probe,lastTime);
            return {runtime:'mediapipe-'+delegate.toLowerCase(),detector};
          }catch{try{detector?.close();}catch{}}
        }
      }
    }catch{}
    return createTfjsTracker();
  })().catch(e=>{trackerPromise=undefined;throw e;});
  return trackerPromise;
}

export function getClassifier() {
  if (!cnnPromise) cnnPromise=(async()=>{
    const tf=await import('@tensorflow/tfjs');
    await tf.ready();
    const [labels,poseModel]=await Promise.all([
      fetch(ASSETS+'cnn/labels.json').then(r=>{if(!r.ok)throw Error('Không đọc được bảng nhãn CNN.');return r.json();}),
      fetch(ASSETS+'pose-templates.json').then(r=>{if(!r.ok)throw Error('Không đọc được mẫu landmark.');return r.json();}),
    ]);
    if(labels.length!==44) throw Error('Bảng nhãn CNN không hợp lệ.');
    if(!LEGACY_LABELS.every(k=>poseModel.templates?.[k]?.length))throw Error('Thiếu mẫu landmark tham chiếu.');
    const model=await tf.loadLayersModel(ASSETS+'cnn/model.json');
    if(model.inputs[0].shape.join(',')!==',50,50,1'||model.outputs[0].shape.at(-1)!==44){model.dispose();throw Error('Mô hình CNN sai cấu trúc.');}
    async function warmUp(){
      const warm=tf.tidy(()=>model.predict(tf.zeros([1,50,50,1])));
      try{await warm.data();}finally{warm.dispose();}
    }
    try{await warmUp();}catch(e){if(tf.getBackend()==='cpu')throw e;await tf.setBackend('cpu');await tf.ready();await warmUp();}
    return {tf,model,labels,templates:poseModel.templates,backend:tf.getBackend()};
  })().catch(e=>{cnnPromise=undefined;throw e;});
  return cnnPromise;
}

export async function detectHands(tracker,video,staticImage=false) {
  if(tracker.runtime==='tfjs-cpu-worker')return tracker.estimate(video,staticImage);
  if(tracker.runtime==='tfjs-cpu'){
    const hands=await tracker.detector.estimateHands(video,{flipHorizontal:false,staticImageMode:staticImage});
    const w=video.videoWidth||video.width,h=video.videoHeight||video.height;
    return hands.map(hand=>({points:hand.keypoints.map((p,i)=>({x:1-p.x/w,y:p.y/h,z:hand.keypoints3D?.[i]?.z||0})),worldPoints:hand.keypoints3D,handedness:hand.handedness}));
  }
  const ts=Math.max(lastTime+.01,performance.now());lastTime=ts;
  const result=tracker.detector.detectForVideo(video,ts);
  return (result.landmarks||[]).map((points,i)=>({
    points:points.map(p=>({x:1-p.x,y:p.y,z:p.z})),
    worldPoints:result.worldLandmarks?.[i],
    handedness:(result.handednesses||result.handedness)?.[i]?.[0]?.categoryName||'',
  }));
}

const med=(v)=>[...v].sort((a,b)=>a-b)[Math.floor(v.length/2)];
const chroma=(r,g,b)=>[.299*r+.587*g+.114*b,128-.168736*r-.331264*g+.5*b,128+.5*r-.418688*g-.081312*b];
const sq=(n)=>n*n;
const lineDist=(x,y,a,b)=>{
  const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/Math.max(.0001,dx*dx+dy*dy)));
  return Math.sqrt(sq(x-a.x-t*dx)+sq(y-a.y-t*dy));
};

/**
 * Mirror and crop around the detected hand, estimate chroma from interior palm
 * samples (not fixed skin-color assumptions), keep the connected foreground
 * component around the hand, preserve finger gaps, pad square and resize.
 * Returns null if the foreground cannot be separated reliably. The CNN was
 * trained on silhouettes, so a skeleton raster or a raw RGB crop is invalid.
 */
export function extractHandMask(video, points, canvases, flip=false) {
  if(!points || points.length!==21) return null;
  const vw=video.videoWidth||video.width,vh=video.videoHeight||video.height;
  if(!vw||!vh) return null;
  const x0=Math.min(...points.map(p=>p.x)),x1=Math.max(...points.map(p=>p.x));
  const y0=Math.min(...points.map(p=>p.y)),y1=Math.max(...points.map(p=>p.y));
  if(x0<.018||x1>.982||y0<.018||y1>.982||Math.max((x1-x0)*vw,(y1-y0)*vh)<70) return null;
  const side=Math.max((x1-x0)*vw,(y1-y0)*vh)*1.35;
  const cx=(x0+x1)*vw/2,cy=(y0+y1)*vh/2;
  const left=cx-side/2,top=cy-side/2;
  const n=160,cv=canvases[0],out=canvases[1];
  cv.width=n;cv.height=n;
  const ctx=cv.getContext('2d',{willReadFrequently:true});
  ctx.setTransform(-n/side,0,0,n/side,(vw-left)*n/side,-top*n/side);
  ctx.drawImage(video,0,0,vw,vh);
  ctx.setTransform(1,0,0,1,0,0);
  const pixels=ctx.getImageData(0,0,n,n).data;
  const p=points.map(q=>({x:(q.x*vw-left)*n/side,y:(q.y*vh-top)*n/side}));
  const center={x:(p[0].x+p[5].x+p[9].x+p[13].x+p[17].x)/5,y:(p[0].y+p[5].y+p[9].y+p[13].y+p[17].y)/5};
  const palmW=Math.max(10,Math.hypot(p[5].x-p[17].x,p[5].y-p[17].y),Math.hypot(p[9].x-p[0].x,p[9].y-p[0].y)*.62);
  const samples=[];
  // Several interior palm points plus a small patch near each one.
  for(const idx of [0,5,9,13,17]){
    const sx=Math.round(center.x*.73+p[idx].x*.27),sy=Math.round(center.y*.73+p[idx].y*.27);
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
      const xx=sx+dx,yy=sy+dy;if(xx<0||yy<0||xx>=n||yy>=n)continue;
      const i=(yy*n+xx)*4;if(pixels[i+3])samples.push(chroma(pixels[i],pixels[i+1],pixels[i+2]));
    }
  }
  if(samples.length<40)return null;
  const c=[0,1,2].map(k=>med(samples.map(v=>v[k])));
  if(c[0]<32||c[0]>246)return null;
  const dev=med(samples.map(v=>Math.hypot(v[1]-c[1],v[2]-c[2])));
  const tolerance=Math.max(13,Math.min(34,dev*3+12));
  const mask=new Uint8Array(n*n);
  const bones=HAND_CONNECTIONS.map(([a,b])=>[p[a],p[b],a===0||b===0||[5,9,13,17].includes(a)&&[5,9,13,17].includes(b)?palmW*.43:palmW*.22]);
  const minX=Math.max(1,Math.floor(Math.min(...p.map(v=>v.x))-palmW*.35)),maxX=Math.min(n-2,Math.ceil(Math.max(...p.map(v=>v.x))+palmW*.35));
  const minY=Math.max(1,Math.floor(Math.min(...p.map(v=>v.y))-palmW*.35)),maxY=Math.min(n-2,Math.ceil(Math.max(...p.map(v=>v.y))+palmW*.35));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const i=(y*n+x)*4;
    if(!pixels[i+3])continue;
    const [l,u,v]=chroma(pixels[i],pixels[i+1],pixels[i+2]);
    if(Math.hypot(u-c[1],v-c[2])>tolerance||l<Math.max(19,c[0]*.46)||l>Math.min(255,c[0]*1.85+15))continue;
    if(Math.hypot(x-center.x,y-center.y)<palmW*.58||bones.some(([a,b,r])=>lineDist(x,y,a,b)<r))mask[y*n+x]=1;
  }
  // Remove isolated specks and close one-pixel holes without filling finger gaps.
  const cleaned=new Uint8Array(n*n);
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
    const k=y*n+x;let count=0;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++)count+=mask[k+yy*n+xx];
    cleaned[k]=(mask[k]&&count>=3)||count>=7?1:0;
  }
  let seed=-1,best=Infinity;
  for(let y=Math.max(1,Math.floor(center.y-12));y<=Math.min(n-2,Math.ceil(center.y+12));y++)for(let x=Math.max(1,Math.floor(center.x-12));x<=Math.min(n-2,Math.ceil(center.x+12));x++){
    const d=sq(x-center.x)+sq(y-center.y);if(cleaned[y*n+x]&&d<best){seed=y*n+x;best=d;}
  }
  if(seed<0)return null;
  const component=new Uint8Array(n*n),q=new Int32Array(n*n);let head=0,tail=1;
  q[0]=seed;component[seed]=1;
  let bx0=n,bx1=0,by0=n,by1=0;
  while(head<tail){
    const k=q[head++],x=k%n,y=Math.floor(k/n);bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);by0=Math.min(by0,y);by1=Math.max(by1,y);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(x+dx<1||x+dx>=n-1||y+dy<1||y+dy>=n-1)continue;
      const j=k+dy*n+dx;
      if(cleaned[j]&&!component[j]){component[j]=1;q[tail++]=j;}
    }
  }
  const w=bx1-bx0+1,h=by1-by0+1;
  if(tail<650||Math.max(w,h)<45||tail/(w*h)>.93)return null;
  // Most tracked fingertips must have nearby segmented foreground.
  const covered=p.filter(a=>{
    const x=Math.round(a.x),y=Math.round(a.y);
    for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++)if(x+dx>=0&&x+dx<n&&y+dy>=0&&y+dy<n&&component[(y+dy)*n+x+dx])return true;
    return false;
  }).length;
  if(covered<16)return null;
  const image=ctx.createImageData(n,n);
  for(let i=0;i<n*n;i++){const v=component[i]*255;image.data[i*4]=image.data[i*4+1]=image.data[i*4+2]=v;image.data[i*4+3]=255;}
  ctx.putImageData(image,0,0);
  out.width=50;out.height=50;
  const g=out.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,50,50);
  const size=Math.max(w,h),sw=w/size*50,sh=h/size*50;
  if(flip){g.translate(50,0);g.scale(-1,1);}
  g.drawImage(cv,bx0,by0,w,h,(50-sw)/2,(50-sh)/2,sw,sh);
  const data=g.getImageData(0,0,50,50).data;
  return Float32Array.from({length:2500},(_,i)=>data[i*4]);
}

export async function classifyHand(classifier,mask) {
  const {tf,model,labels}=classifier;
  const output=tf.tidy(()=>model.predict(tf.tensor4d(mask,[1,50,50,1])));
  let values;
  try { values=await output.data(); } finally { output.dispose(); }
  const top=Array.from(values,(confidence,i)=>({label:labels[i],confidence})).sort((a,b)=>b.confidence-a.confidence);
  const probs=Object.fromEntries(top.map(t=>[t.label,t.confidence]));
  const best=top[0],margin=best.confidence-top[1].confidence;
  if(!Number.isFinite(best.confidence)||!LEGACY_LABELS.includes(best.label)||best.confidence<.72||margin<.10)return {status:'uncertain',confidence:best.confidence,margin,probs};
  return {status:'ok',label:best.label,confidence:best.confidence,margin,probs};
}

/** Classify against all characters in the story's alphabet or digit domain.
 * Never pass based on the expected character. Pose geometry is primary; legacy
 * CNN remains an independent, optional vote from the actual segmented image.
 */
export async function classifySymbol(classifier,hand,mask,domain){
  const features=poseFeatures(hand.worldPoints);
  if(!features)return {status:'uncertain'};
  let cnn=null;
  if(mask){try{cnn=await classifyHand(classifier,mask);}catch{}}
  return decidePose(features,classifier.templates,domain,cnn);
}

export function drawSkeleton(canvas, hands, video) {
  if(!canvas||!video)return;
  const w=video.videoWidth||640,h=video.videoHeight||480;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  const g=canvas.getContext('2d');g.clearRect(0,0,w,h);
  for(const {points} of hands){
    g.lineCap='round';g.lineJoin='round';g.strokeStyle='#63F5CF';g.lineWidth=Math.max(2,w*.003);
    g.shadowColor='#15344f';g.shadowBlur=4;
    for(const [a,b] of HAND_CONNECTIONS){g.beginPath();g.moveTo(points[a].x*w,points[a].y*h);g.lineTo(points[b].x*w,points[b].y*h);g.stroke();}
    for(let i=0;i<points.length;i++){g.beginPath();g.fillStyle=[4,8,12,16,20].includes(i)?'#FFD675':'#F6FFFF';g.arc(points[i].x*w,points[i].y*h,Math.max(2.5,w*.004),0,Math.PI*2);g.fill();}
  }
}

/** Độ chính xác so với ĐÚNG ký tự mục tiêu (0..1), dùng mẫu landmark 3D + xác suất CNN của ký tự đó. */
export async function scoreSymbol(classifier,hand,mask,domain,target){
  const features=poseFeatures(hand.worldPoints);
  if(!features)return {acc:0,nearest:null};
  let cnn=null;
  if(mask){try{cnn=await classifyHand(classifier,mask);}catch{}}
  const r=symbolAccuracy(features,classifier.templates,target,domain,cnn?.probs);
  return {...r,cnn:cnn?.probs?.[target]??null};
}

/**
 * MoveNet SinglePose Lightning (TF.js, đóng gói local) – 17 điểm cơ thể để đo VỊ TRÍ tay so với mặt/vai.
 * Trả về toạ độ chuẩn hoá đã lật gương (cùng hệ với điểm mốc bàn tay).
 */
export function getBodyModel(){
  if(!bodyPromise)bodyPromise=(async()=>{
    const tf=await import('@tensorflow/tfjs');
    await tf.ready();
    const model=await tf.loadGraphModel(ASSETS+'movenet/model.json');
    const warm=model.execute(tf.zeros([1,192,192,3],'int32'));await warm.data();warm.dispose();
    const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
    return {tf,model,canvas};
  })().catch(e=>{bodyPromise=undefined;throw e;});
  return bodyPromise;
}
export async function estimateBody(body,video){
  const w=video.videoWidth||video.width,h=video.videoHeight||video.height;
  if(!w||!h)return null;
  const {tf,model,canvas}=body,ctx=canvas.getContext('2d',{willReadFrequently:true});
  const scale=192/Math.max(w,h),dw=w*scale,dh=h*scale,ox=(192-dw)/2,oy=(192-dh)/2;
  ctx.fillStyle='#000';ctx.fillRect(0,0,192,192);ctx.drawImage(video,ox,oy,dw,dh);
  const out=tf.tidy(()=>model.execute(tf.browser.fromPixels(canvas).toInt().expandDims(0)));
  let v;try{v=await out.data();}finally{out.dispose();}
  const pts=[];
  for(let i=0;i<17;i++){
    const y=(v[i*3]*192-oy)/dh,x=(v[i*3+1]*192-ox)/dw;
    pts.push({x:1-x,y,score:v[i*3+2]});
  }
  return pts;
}

export function drawBody(canvas,pose,video){
  if(!canvas||!video||!pose)return;
  const w=video.videoWidth||640,h=video.videoHeight||480,g=canvas.getContext('2d');
  g.save();g.globalAlpha=.55;g.strokeStyle='#FFD166';g.lineWidth=Math.max(2,w*.003);g.lineCap='round';
  for(const [a,b] of [[5,6],[5,7],[7,9],[6,8],[8,10],[5,11],[6,12],[11,12]]){if(pose[a].score>.3&&pose[b].score>.3){g.beginPath();g.moveTo(pose[a].x*w,pose[a].y*h);g.lineTo(pose[b].x*w,pose[b].y*h);g.stroke();}}
  for(const i of [0,1,2,3,4]){if(pose[i].score>.3){g.beginPath();g.fillStyle='#FFD166';g.arc(pose[i].x*w,pose[i].y*h,Math.max(2,w*.004),0,Math.PI*2);g.fill();}}
  g.restore();
}
