// Maintenance-only (requires ImageMagick). Derive templates from the actual
// included sign-reference files, via the bundled TFJS palm + landmark graphs.
import * as tf from '@tensorflow/tfjs';
import * as pose from '@tensorflow-models/hand-pose-detection';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {poseFeatures,rankPose} from '../src/ai/pose-features.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const pathFor=(p)=>root+p;
await tf.setBackend('cpu');
// Direct file-backed graph loader for the offline Node generator.
tf.io.registerLoadRouter(url=>{
 if(typeof url!=='string'||!url.startsWith('localgraph://'))return null;
 const folder=pathFor('public/ai/hand-tfjs/'+url.slice('localgraph://'.length)+'/');
 return {load:async()=>{
  const m=JSON.parse(readFileSync(folder+'model.json','utf8'));
  const data=Buffer.concat(m.weightsManifest.flatMap(g=>g.paths.map(p=>readFileSync(folder+p))));
  return {...m,weightSpecs:m.weightsManifest.flatMap(g=>g.weights),weightData:data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)};
 }};
});
const detector=await pose.createDetector(pose.SupportedModels.MediaPipeHands,{runtime:'tfjs',modelType:'lite',maxHands:1,detectorModelUrl:'localgraph://detector',landmarkModelUrl:'localgraph://landmark'});
const labels=[...'ABCDEF0123456789'],templates={};
for(const label of labels){
 const file=pathFor('public/legacy-signs/'+(/\d/.test(label)?'number-'+label:label)+'.png');
 templates[label]=[];
 for(const angle of [0,10,-10]){
  const rgb=execFileSync('convert',[file,'-background','#EFEFEF','-alpha','remove','-rotate',String(angle),'-resize','540x400','-gravity','center','-extent','640x480','-depth','8','rgb:-'],{maxBuffer:640*480*3+4096});
  const frame=tf.tensor3d(new Uint8Array(rgb),[480,640,3],'int32');
  try{
   const hands=await detector.estimateHands(frame,{staticImageMode:true});
   const f=poseFeatures(hands[0]?.keypoints3D);
   if(f)templates[label].push(f.map(x=>+x.toFixed(6)));
  }finally{frame.dispose();}
 }
 if(!templates[label].length)throw Error('No reference landmarks for '+label);
 console.log(label,templates[label].length,'reference poses');
 // Save a checkpoint so generation can be inspected without rerunning.
 writeFileSync(pathFor('public/ai/pose-templates.json'),JSON.stringify({version:1,source:'Blue Family reference photos',feature:'canonical-palm-3d-v1',templates}));
}
detector.dispose();
let own=0,total=0;
for(const label of labels)for(const x of templates[label]){
 const ranked=rankPose(x,templates,/\d/.test(label)?'digits':'letters');
 total++;if(ranked[0]?.label===label)own++;
}
console.log('Reference matching smoke test:',own+'/'+total,'(not independent accuracy)');
