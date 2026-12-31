import assert from 'node:assert/strict';
import {readFileSync,mkdirSync} from 'node:fs';
import {launch,NOGL,URL0,PHONE,hasStage,draft as readDraft,design} from './pw.mjs';
import {encode,decode} from '../src/link.js';
import {sample,wishes} from '../src/plan.js';
const text='네가 먼저 건넨 말 한마디. 🌄\n\n<고마워> & 새해에도 함께하자!',note={to:'친구',from:'우리 반',text};
const message=ids=>({...note,room:{...sample(),wishes:ids}});
for(const ids of [[2],[5],[10],[2,10],[5,10,2],[10,2,5]]){
 const data=message(ids);assert.deepEqual(decode(encode(data)),data);
 assert(!decode(encode(data).slice(0,-3)));
}
for(const ids of [[1],[2,2],[2,5,10,2],['5'],[null],{},null])assert.throws(()=>encode(message(ids)));
assert.equal(encode(message([])),encode({...note,room:sample()}));
mkdirSync('.shots',{recursive:true});const errors=[];
function observe(p){
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))});
 p.on('request',r=>{if(/^https?:/.test(r.url())){const u=new URL(r.url());if(u.origin!==new URL(URL0).origin||u.search||u.hash)errors.push(u.pathname)}});
 p.setDefaultTimeout(15000);return p;
}
async function targets(p,selectors){
 const failures=await p.evaluate(async s=>{
   await document.fonts.ready;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
   return [...document.querySelectorAll(s)].flatMap(el=>{const r=el.getBoundingClientRect();
     return r.height<44||r.bottom>innerHeight+.5||r.top<-.5||r.x<-.5||r.right>innerWidth+.5||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))?[[el.outerHTML.slice(0,42),r.toJSON()]]:[]});
 },selectors);assert.deepEqual(failures,[],JSON.stringify(p.viewportSize())+JSON.stringify(failures));
}
const browser=await launch();let url;
try{
 const p=observe(await browser.newPage({...PHONE,reducedMotion:'reduce'}));await p.goto(URL0);await p.waitForSelector('#dress.on');
 assert(await hasStage(p));
 const tap=s=>p.tap(s),pick=id=>tap(`[data-wish="${id}"]`),draft=()=>readDraft(p);
 const sizes=[[320,568],[568,320],[844,390],[1440,810],[390,844]];
 for(const [width,height] of sizes){await p.setViewportSize({width,height});await targets(p,'#tabs button,#next')}
 await tap('#tree button:first-child');await tap('#next');
 for(const [width,height] of sizes){await p.setViewportSize({width,height});await targets(p,'#choices button,#write .main')}
 await pick(5);assert(!('wishes' in (await draft()).room));await pick(10);await pick(2);await pick(5);await pick(10);await pick(10);
 for(const key of ['from','text'])await p.fill('#'+key,note[key]);assert.equal(await p.locator('#to').count(),0);
 const saved=await draft();assert.deepEqual(saved.room.wishes,[2,5,10]);assert.equal(saved.room.marks.length,1);
 await p.reload();await p.waitForSelector('#write.on');assert.deepEqual(await draft(),saved);assert.match(await p.textContent('#sceneName'),/학/);
 await tap('#write .main');url=await p.inputValue('#link');assert.deepEqual(decode(url.split('#')[1]),saved);
 await tap('#preview');await tap('#hit');await p.waitForSelector('#read.shown');assert(await p.isHidden('#dawn'));assert.equal(await p.textContent('#wishes'),'건강행복도전');
 await tap('#mine');await tap('#edit');assert.deepEqual(await draft(),saved);await p.close();console.log('5개 화면 · 작성/복 순서/초안 복원/미리보기/편집 통과');
 const q=observe(await browser.newPage(PHONE));const prints=[];
 for(const id of [2,5,10]){
   const data=id===2?saved:message([id]);await q.goto(id===2?url:URL0+'#'+encode(data));await q.waitForSelector('#sealed.on');
   await q.tap('#hit');await q.waitForSelector('#dawn:visible');
   await q.waitForFunction(()=>{const c=document.querySelector('#dawn');return c.width>1&&c.getContext('2d').getImageData(1,1,1,1).data[3]===255});
   if(id===10)await q.setViewportSize({width:844,height:390});
   // In the plum scene the sun rises on the right, away from the flowering branch.
   await q.waitForFunction(id=>{const c=document.querySelector('#dawn');if(c.width<=1)return false;
     const [r,g,b]=c.getContext('2d').getImageData(c.width*(id===5?.69:.5),c.height*(id===10?.37:.43),1,1).data;
     return r>245&&g>226&&b>180;
   },id);
   await q.screenshot({path:`.shots/dawn-${id}.jpg`});
   await q.waitForSelector('#read.shown');assert.equal(await q.textContent('#spoken'),(data.to?data.to+'에게':'')+text+note.from+' 드림');
   assert.equal(await q.textContent('#wishes'),data.room.wishes.map(k=>wishes[k][0]).join(''));
   assert(await q.evaluate(()=>document.activeElement.id==='note'));
   await q.waitForFunction(()=>document.querySelector('#dawn').width===1&&document.querySelector('#dawn').hidden);
   const [file]=await Promise.all([q.waitForEvent('download'),q.tap('#saveReceived')]);const png=readFileSync(await file.path());
   assert.equal(file.suggestedFilename(),'새해-편지.png');assert.equal(png.readUInt32BE(16),1080);assert(png.readUInt32BE(20)>=1400);assert(png.length>100000);prints.push(png.length);
   assert(await q.isVisible('#read .letterExport img'));await q.tap('#again');await q.tap('#hit');await q.tap('#skip');await q.waitForSelector('#read.shown');assert(await q.isHidden('#read .letterExport img'));assert(await q.isHidden('#dawn'));console.log(wishes[id][0],'수신·장면·PNG·재생·건너뛰기',png.length);
 }
 assert.equal(prints.length,3);assert.equal(prints[1],prints[2],'같은 편지는 첫빛 장면에 관계없이 같은 용량');
 await q.goto(URL0+'#'+encode(message([])));await q.tap('#hit');await q.waitForSelector('#skip');assert(await q.isHidden('#dawn'));await q.tap('#skip');await q.waitForSelector('#read.shown');assert(await q.isVisible('#saveReceived'));assert.equal(await q.locator('#homigot,#keep,#souvenir,#returnGift small').count(),0);
 await q.close();
}finally{await browser.close()}
const flat=await launch(NOGL);try{
 const p=observe(await flat.newPage(PHONE));await p.goto(url);await p.waitForSelector('#read.shown');assert.equal(await p.textContent('#wishes'),'건강행복도전');assert((await p.textContent('#spoken')).includes(text));
 const print=async()=>{await p.evaluate(()=>document.fonts.ready);const [file]=await Promise.all([p.waitForEvent('download'),p.tap('#saveReceived')]);return readFileSync(await file.path())};
 const first=await print();await p.goto(URL0+'#'+encode({...message([2,5,10]),to:'벗',from:'친구',text:'다른 글'}));await p.waitForSelector('#read.shown');assert((await p.textContent('#spoken')).includes('다른 글'));
 assert(!first.equals(await print()),'이름과 본문이 바뀌면 편지 이미지도 달라짐');
 await p.tap('#mine');await p.waitForSelector('#dress.on #simple');await p.tap('#next');await p.tap('[data-wish="2"]');assert.deepEqual((await design(p)).wishes,[5,2]);
}finally{await flat.close()}
assert.deepEqual(errors,[]);console.log('기본 개봉·3D 미지원·오류·외부 요청 검사 통과');
