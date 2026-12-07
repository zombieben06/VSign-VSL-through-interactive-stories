import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {VSL_VOCABULARY,VOCABULARY,AI_PRACTICE,getSign} from '../src/data/vocabulary.js';
import {MICRO_STORIES,CHALLENGES,storiesOfTheme} from '../src/data/stories.js';
import {THEMES} from '../src/data/themes.js';
import {ITEM_BY_ID} from '../src/data/rewards.js';
import {DICTIONARY_TOPICS,variantsFor} from '../src/data/sign-sources.js';
import {decidePose} from '../src/ai/pose-features.js';
import {canStudySign,emptyRegion,storyStatus} from '../src/lib/progress.js';
import {buildQuestions,canStartQuiz,QUIZ_COUNTS,quizTopics} from '../src/lib/quiz.js';
import {challengeTasks,reviewTasks,REVIEW_STATIONS} from '../src/lib/tasks.js';
import {compareRacers,makeMatch,makeRace,makeSentences,newRoom,normalizeRoom,roomRace,roomRegion} from '../src/lib/arena.js';
assert.equal(new Set(VOCABULARY.map(x=>x.id)).size,VOCABULARY.length);
assert.equal(new Set(MICRO_STORIES.map(x=>x.id)).size,MICRO_STORIES.length);
assert.equal(THEMES.length,10);
assert.equal(MICRO_STORIES.length,20);
assert.ok(MICRO_STORIES.every(s=>s.signs.every(id=>getSign(id).kind==='vsl')),'Chỉ giữ truyện hội thoại VSL');
assert.equal(CHALLENGES.length,THEMES.length);
assert.ok(VSL_VOCABULARY.filter(s=>s.notes.length).length>=40);
assert.ok(DICTIONARY_TOPICS.every(t=>VSL_VOCABULARY.some(v=>v.topic===t.id)));
for(const s of MICRO_STORIES){
 assert.ok(THEMES.some(t=>t.id===s.themeId),s.id);
 assert.ok(s.signs.every(getSign),s.id);
 assert.equal(s.scenes.at(-1).type,'sign-review',s.id);
 assert.ok(s.scenes.slice(0,-1).every(scene=>scene.text && scene.type!=='sign-review'),s.id);
 assert.equal(new Set(s.signs).size,3,`${s.id}: cảnh ôn tập cần ba ký hiệu khác nhau`);
 if(s.reward?.item)assert.ok(ITEM_BY_ID[s.reward.item],s.id);
}
for(const t of THEMES){assert.ok(storiesOfTheme(t.id).length>=2,t.id);assert.ok(CHALLENGES.some(c=>c.themeId===t.id));}
for (const location of ['bac','trung','nam']) {
 const free={plan:'free',region:location,settings:{}};
 const progress=emptyRegion();
 assert.ok(quizTopics(free,progress).topics.every(t=>!canStartQuiz(t.words)));
 const oneWord=emptyRegion();
 oneWord.signs.bo={learned:true};
 const {topics:started,available:choices,studied}=quizTopics(free,oneWord);
 const cards=makeMatch(choices,location,studied);
 assert.equal(cards.length,16);
 assert.equal(new Set(cards.map(card=>card.id)).size,16);
 assert.equal(cards.filter(card=>card.kind==='video').length,8);
 assert.ok(cards.filter(card=>card.kind==='video').every(card=>cards.some(other=>other.kind==='word'&&card.signId===other.signId)));
 assert.equal(new Set(cards.filter(card=>card.kind==='video').map(card=>variantsFor(card.signId,location).video.url)).size,8);
 const sentences=makeSentences(choices,location);
 assert.equal(sentences.length,5);
 assert.ok(sentences.every(sentence=>sentence.signs.length>=3&&sentence.signs.every(id=>sentence.pieces.includes(id)&&choices.some(w=>w.id===id))));
 assert.deepEqual(sentences.map(sentence=>sentence.mode),['order-video','order-word','order-video','order-word','order-video']);
 assert.ok(sentences.every(({signs,pieces})=>pieces.some((id,index)=>id!==signs[index])));
 const race=makeRace(choices,location);
 assert.equal(race.length,10);
 assert.equal(race.filter(q=>q.type==='video').length,5);
 assert.ok(race.every(q=>q.options.length===4&&q.options.includes(q.signId)&&q.options.every(id=>choices.some(w=>w.id===id))));
 const room=newRoom(location);
 assert.equal(normalizeRoom(room.toLowerCase()),room);
 assert.equal(roomRegion(room),location);
 assert.deepEqual(roomRace(room,'test'),roomRace(room,'test'));
 assert.deepEqual(started.find(t=>t.id==='family').words.map(w=>w.id),['bo']);
 assert.deepEqual(started.find(t=>t.id==='all').words.map(w=>w.id),['bo']);
 assert.ok(!canStartQuiz(started.find(t=>t.id==='color').words));
 for(const count of QUIZ_COUNTS){
  const run=buildQuestions({pool:started[0].words,count,distractorPool:choices,studied,region:location});
  assert.equal(run.length,count);
  assert.equal(new Set(run.map(q=>q.id)).size,count);
  assert.equal(new Set(run.map(q=>q.type)).size,4);
  assert.ok(run.every(q=>q.signId==='bo'));
  assert.ok(run.filter(q=>q.type!=='truefalse').every(q=>q.options.length===4&&q.options.includes('bo')));
 }
 const premiumStory=storiesOfTheme('cam-xuc')[0];
 const premiumSign=premiumStory.signs.find(id=>!canStudySign(free,id));
 assert.ok(premiumSign);
 progress.stories[premiumStory.id]={done:true,bestStars:3};
 assert.equal(storyStatus(free,progress,premiumStory).status,'locked');
 assert.ok(!quizTopics(free,progress).available.some(w=>w.id===premiumSign));
 for (const story of storiesOfTheme('gia-dinh')) progress.stories[story.id]={done:true};
 assert.ok(canStartQuiz(quizTopics(free,progress).topics[0].words));
 const unlocked={...free,settings:{devUnlockAll:true}};
 assert.ok(canStudySign(unlocked,premiumSign));
 assert.equal(storyStatus(unlocked,progress,premiumStory).status,'done');
 const {topics,available}=quizTopics(unlocked,emptyRegion());
 assert.deepEqual(quizTopics(unlocked,oneWord).topics[0].words.map(w=>w.id),['bo']);
 for(const topic of topics) {
  assert.ok(canStartQuiz(topic.words),topic.id);
  const questions=buildQuestions({pool:topic.words,count:20,distractorPool:available,region:location});
  assert.equal(questions.length,20,topic.id);
  assert.equal(new Set(questions.map(q=>q.type)).size,4,topic.id);
 }
 const ensureClips=(tasks)=>tasks.forEach(task=>{
  const reference=variantsFor(task.signId,task.referenceRegion).video;
  assert.ok(reference.type==='mp4'&&reference.quizSafe!==false);
  if(task.type==='practice')return;
  const clips=task.options.map(id=>variantsFor(id,location).video);
  assert.ok(task.options.includes(task.signId));
  assert.ok(clips.every(clip=>clip.type==='mp4'&&clip.quizSafe!==false));
  assert.equal(new Set(clips.map(clip=>clip.url)).size,3);
 });
 for(const theme of THEMES){
  const challenge=challengeTasks(unlocked,progress,theme.id);
  assert.equal(challenge.length,6,theme.id);
  assert.deepEqual(challenge.map(q=>q.type),['recognize','match','context','recognize','context','practice']);
  ensureClips(challenge);
 }
 const review=reviewTasks(free,progress);
 assert.deepEqual(REVIEW_STATIONS.map((_,i)=>review.filter(task=>task.round===i).length),[3,3,3]);
 assert.ok(review.every(task=>canStudySign(free,task.signId)));
 ensureClips(review);
}
assert.equal(compareRacers({correct:5,elapsed:1500},{correct:4,elapsed:1000}),1);
assert.equal(compareRacers({correct:5,elapsed:1500},{correct:5,elapsed:1000}),-1);
const symbols=[...'ABCDEF0123456789'];
for(const p of AI_PRACTICE)assert.ok(p.sequence.every(s=>symbols.includes(s)));
const storyWords=[...new Set(MICRO_STORIES.flatMap(s=>s.signs))];
const withVideo=storyWords.filter(id=>getSign(id).videos.some(v=>v.type==='mp4'));
assert.equal(withVideo.length,storyWords.length,'Mọi từ trong truyện phải có video phát được');
assert.ok(VSL_VOCABULARY.length>=120,'Từ điển cần ≥120 từ có video');
for(const n of symbols)assert.ok(existsSync(new URL('../public/legacy-signs/'+(/^\d$/.test(n)?'number-'+n:n)+'.png',import.meta.url)),n);
for(const s of VSL_VOCABULARY){
 for(const n of s.notes){assert.ok(n.url.startsWith('https://'));for(const f of ['handshape','location','palm','movement','expression'])assert.ok(Object.hasOwn(n,f),s.id+' '+f);}
 for(const v of s.videos){
  if(v.type==='mp4')assert.match(v.url,/^https:\/\/qipedc\.moet\.gov\.vn\/videos\/[WD]\d{4,5}[BNT]?\.mp4$/);
  else{assert.equal(v.type,'link');assert.match(v.url,/^https:\/\/tudienngonngukyhieu\.com\/tu-ngu\/[a-z-]+-\d+$/);}
 }
}
const refs=JSON.parse(readFileSync(new URL('../public/ai/sign-refs.json',import.meta.url),'utf8')).refs;
for(const v of VSL_VOCABULARY){
 assert.ok(v.videos.some(c=>c.type==='mp4'),'Mọi mục từ phải có video phát trực tiếp: '+v.id);
 for(const r of ['bac','trung','nam']){const clip=variantsFor(v.id,r).video;assert.ok(clip&&clip.type==='mp4'&&refs[clip.code],'Thiếu video/mẫu AI: '+v.id+' '+r);}
}
assert.equal(variantsFor('buoi-toi','bac').note.region,'bac');
assert.ok(existsSync(new URL('../public/ai/mediapipe/hand_landmarker.task',import.meta.url)));
for(const f of ['vision_wasm_internal.wasm','vision_wasm_nosimd_internal.wasm','vision_wasm_internal.js','vision_wasm_nosimd_internal.js'])assert.ok(existsSync(new URL('../public/ai/mediapipe/wasm/'+f,import.meta.url)));
const {templates}=JSON.parse(readFileSync(new URL('../public/ai/pose-templates.json',import.meta.url),'utf8'));
let matched=0,held=0,incorrect=0;
for(const label of symbols){
 assert.equal(templates[label].length,3,label);
 for(let i=0;i<3;i++){
  const t=templates[label][i];assert.ok(t.length&&t.every(Number.isFinite),label);
  const r=decidePose(t,{...templates,[label]:templates[label].filter((_,j)=>i!==j)},/\d/.test(label)?'digits':'letters',null);
  held++;if(r.label===label)matched++;else if(r.status==='ok')incorrect++;
 }
}
assert.ok(matched>=44&&incorrect===0,'Pose prototype smoke test');
assert.ok(existsSync(new URL('../public/ai/movenet/model.json',import.meta.url))&&existsSync(new URL('../public/ai/movenet/movenet-lightning.bin',import.meta.url)),'MoveNet');
for(const f of ['detector/model.json','detector/group1-shard1of1.bin','landmark/model.json','landmark/group1-shard1of1.bin'])assert.ok(existsSync(new URL('../public/ai/hand-tfjs/'+f,import.meta.url)));
const {parseSpec}=await import('../src/ai/sign-scorer.js');
const storyVsl=[...new Set(MICRO_STORIES.flatMap(s=>s.signs))].filter(id=>getSign(id).kind==='vsl');
const scorable=storyVsl.filter(id=>refs[variantsFor(id,'bac').video?.code]);
assert.equal(scorable.length,storyVsl.length,'Mọi từ trong truyện phải được AI chấm theo video mẫu');
console.log('PASS AI coverage:',scorable.length+'/'+storyVsl.length,'story words and',VSL_VOCABULARY.length+'/'+VSL_VOCABULARY.length,'dictionary words scored against their reference video;',storyVsl.filter(id=>parseSpec(variantsFor(id,'bac').note)).length,'also have phonology text');
console.log('PASS reference transforms:',matched+'/'+held,'matched,',incorrect,'wrong accepted; not independent accuracy');
console.log('PASS data:',VSL_VOCABULARY.length,'VSL entries;',VSL_VOCABULARY.filter(s=>s.notes.length).length,'annotated;',VSL_VOCABULARY.flatMap(s=>s.videos).filter(v=>v.type==='mp4').length,'MP4 links;',VSL_VOCABULARY.flatMap(s=>s.videos).filter(v=>v.type==='link').length,'source-video links;',MICRO_STORIES.length,'stories;',withVideo.length+'/'+storyWords.length,'story words with playable video');
