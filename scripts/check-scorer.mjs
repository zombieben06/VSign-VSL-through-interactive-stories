import * as tf from '@tensorflow/tfjs';
import * as pose from '@tensorflow-models/hand-pose-detection';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {handFeatures,shapeScores,palmNormal} from '../src/ai/sign-scorer.js';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
try{execFileSync('convert',['-version']);}catch{console.log('SKIP scorer check: cần ImageMagick (convert) – chỉ dùng khi bảo trì.');process.exit(0);}
await tf.setBackend('cpu');
tf.io.registerLoadRouter(url=>{
 if(typeof url!=='string'||!url.startsWith('localgraph://'))return null;
 const folder=root+'public/ai/hand-tfjs/'+url.slice('localgraph://'.length)+'/';
 return {load:async()=>{const m=JSON.parse(readFileSync(folder+'model.json','utf8'));const data=Buffer.concat(m.weightsManifest.flatMap(g=>g.paths.map(p=>readFileSync(folder+p))));
  return {...m,weightSpecs:m.weightsManifest.flatMap(g=>g.weights),weightData:data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)};}};
});
const det=await pose.createDetector(pose.SupportedModels.MediaPipeHands,{runtime:'tfjs',modelType:'lite',maxHands:1,detectorModelUrl:'localgraph://detector',landmarkModelUrl:'localgraph://landmark'});
const expect={A:['fist'],B:['flat'],D:['index'],E:['fist'],1:['index'],2:['two'],3:['two'],4:['flat','open']};
let pass=0,total=0,palmOk=0,palmTotal=0;
for(const label of Object.keys(expect)){
 const file=root+'public/legacy-signs/'+(/\d/.test(label)?'number-'+label:label)+'.png';
 for(const flop of [false,true]){
  const args=[file,'-background','#EFEFEF','-alpha','remove'];if(flop)args.push('-flop');args.push('-resize','540x400','-gravity','center','-extent','640x480','-depth','8','rgb:-');
  const rgb=execFileSync('convert',args,{maxBuffer:640*480*3+4096});
  const frame=tf.tensor3d(new Uint8Array(rgb),[480,640,3],'int32');
  const hands=await det.estimateHands(frame,{staticImageMode:true});frame.dispose();
  const h=hands[0];if(!h)continue;
  const sc=shapeScores(handFeatures(h.keypoints3D));
  const top=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0];
  total++;if(expect[label].includes(top))pass++;else console.log('  shape',label,flop?'(lật)':'','→',top);
  if('B45'.includes(label)){palmTotal++;const n=palmNormal(h.keypoints3D,/left/i.test(h.handedness));if(n[2]<-0.6)palmOk++;}
 }
}
console.log(`${pass>=total-2?'PASS':'FAIL'} handshape: ${pass}/${total} ảnh mẫu đúng nhóm hình dạng; palm-forward: ${palmOk}/${palmTotal}`);
if(pass<total-2||palmOk<palmTotal)process.exit(1);
det.dispose();
