/* CPU-only browser worker, no network except same-origin model assets. */
import * as tf from '@tensorflow/tfjs';
import * as pose from '@tensorflow-models/hand-pose-detection';
let detector=null,queue=Promise.resolve();
async function handle(m){
 try{
  if(m.type==='init'){
   await tf.setBackend('cpu');await tf.ready();
   detector=await pose.createDetector(pose.SupportedModels.MediaPipeHands,{runtime:'tfjs',modelType:'lite',maxHands:2,detectorModelUrl:m.base+'hand-tfjs/detector/model.json',landmarkModelUrl:m.base+'hand-tfjs/landmark/model.json'});
   self.postMessage({id:m.id,ready:true});return;
  }
  if(m.type==='frame'){
   if(!detector)throw Error('Hand detector not ready.');
   const rgba=new Uint8ClampedArray(m.rgba),rgb=new Int32Array(m.width*m.height*3);
   for(let i=0,j=0;i<rgba.length;i+=4,j+=3){rgb[j]=rgba[i];rgb[j+1]=rgba[i+1];rgb[j+2]=rgba[i+2];}
   const input=tf.tensor3d(rgb,[m.height,m.width,3],'int32');
   try{
    const hands=await detector.estimateHands(input,{staticImageMode:m.staticImage,flipHorizontal:false});
    self.postMessage({id:m.id,hands:hands.map(hand=>({points:hand.keypoints.map((p,i)=>({x:1-p.x/m.width,y:p.y/m.height,z:hand.keypoints3D?.[i]?.z||0})),worldPoints:hand.keypoints3D,handedness:hand.handedness}))});
   }finally{input.dispose();}
  }
 }catch(e){self.postMessage({id:m.id,error:e?.message||String(e)});}
}
self.onmessage=({data})=>{queue=queue.then(()=>handle(data));};
