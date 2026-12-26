import {launch,URL0,PHONE,DESK,NOGL} from './pw.mjs';import {encode,decode} from '../src/link.js';import {sample} from '../src/plan.js';import assert from 'node:assert/strict';import {mkdirSync,readFileSync} from 'node:fs';
mkdirSync('.shots',{recursive:true});const note={to:'민지',from:'친구',text:'새해에도 행복하길! 🧧\n소중한 친구에게',room:sample()};
const b=await launch(),errs=[];
function setup(p){p.on('pageerror',e=>{console.log('pageerror',e.message);errs.push(e.message)});p.on('request',r=>{if(r.url().startsWith('http')&&new URL(r.url()).origin!==new URL(URL0).origin)errs.push(r.url())});p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,140))});p.setDefaultTimeout(8000)}
try{
const ctx=await b.newContext();for(const file of ['index.html','og.jpg','licenses.txt']){const res=await ctx.request.get(URL0+file);assert.equal(res.status(),200);assert((await res.body()).equals(readFileSync(file)),file);console.log('200 identical',file)}
let full={...note,text:'한'.repeat(200),room:{...note.room,marks:Array(60).fill([1,103,120,3,2,1]),items:Array(20).fill([14,135,98,1,4,0]),paths:Array(24).fill([1,86,122,3,6,0,128,128,132,130])}};assert.deepEqual(decode(encode(full)),full);assert(!decode(encode(full).slice(0,-1)));

// Frozen public sample from the first release, not generated with the current encoder.
const first='bLYw7ysJQEEYnv39GCIq4g7GzsnQLbkArC1sXoL1giiC-ilyNjws2EgsLwQgBLbRyL7njHpwbrM7AOfM5AIgIox4UAUvdNvwLjh0Ltz9w_gRRDoQ8wXJ9CAhYfLXAraD7Ptm00DxDAdBp3S2q6VMAnvdRe_qohMxiwyogPigTL4mDKLseyMRzVhGvEt6GDY_HgZS8XppJKCpgPc3uC-LdmLVPrB-sE8_MrJM3n-NRlqZkLqERZQd-C2Sut7zRcl52vH-wn0pQ-wIoa';
const previous=decode(first);
assert.equal(previous.text,'한 해 동안 정말 수고 많았어요.\n새해에는 마음껏 웃을 일이\n더 많아지길 바라요.\n\n새해 복 많이 받으세요!');
assert.deepEqual([previous.room.marks.length,previous.room.items.length,previous.room.lights],[6,6,6]);
const legacy=await b.newPage({...PHONE,reducedMotion:'reduce'});setup(legacy);
await legacy.goto(URL0+'#'+first);await legacy.waitForSelector('#sealed.on');
assert(await legacy.evaluate(()=>!!window.card.stage));await legacy.click('#hit');
await legacy.waitForSelector('#read.shown');assert.equal(await legacy.textContent('#spoken'),previous.text);
await legacy.close();console.log('첫 배포 링크의 장식과 편지 열기 통과');
for(const [id,device] of [['desk',DESK],['phone',PHONE]]){
 const p=await b.newPage(device);setup(p);const click=s=>p.locator(s).first().click(),screen=v=>p.waitForFunction(v=>window.card?.screen===v,v),state=()=>p.evaluate(()=>card.draft.room),shot=n=>p.screenshot({path:`.shots/${id}-${n}.jpg`,quality:86});
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'share',{value:async data=>{if(window.failShare)throw Error();window.sent=['share',data.url]}});
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{if(window.failShare)throw Error();window.sent=['copy',url]}}});
 });
 await p.goto(URL0);await screen('home');await p.evaluate(()=>document.fonts.ready);assert(await p.evaluate(()=>!!card.stage));await p.waitForFunction(()=>['#stage','#home .foot'].every(s=>getComputedStyle(document.querySelector(s)).opacity==='1'));await shot('home');await click('#start');await screen('dress');
 assert.equal(await p.locator('#tree button').count(),23);assert.equal(await p.locator('#yard button').count(),18);await click('#silk button:nth-child(3)');await click('#tree button');await click('#more');await click('#turn');await click('#hues button:nth-child(2)');assert.deepEqual((await state()).marks[0],[0,128,95,1,7,1]);await click('#east');await click('#west');await click('#drop');assert.equal((await state()).marks.length,0);
 await click('#tree button');await click('#tree [data-stitch="0"]');let target=await p.evaluate(()=>{const r=document.querySelector('#dress .sheet').getBoundingClientRect();let w=innerWidth>=innerHeight?r.left:innerWidth,h=innerWidth>=innerHeight?innerHeight:r.top;return [w/2,h*.53]});
 await p.mouse.move(...target);await p.mouse.down();await p.mouse.move(target[0]+46,target[1]+20,{steps:6});await p.mouse.up();assert.equal((await state()).paths.length,1);
 await click('#tree [data-stitch="1"]');await p.mouse.click(...target);let band=(await state()).paths[1];assert.equal(band[6],0);assert.equal(band.at(-2),255);await click('#drop');
 await click('[data-for=fire]');for(let i=0;i<6;i++)await click('#fire button');assert.equal((await state()).lights,6);await click('#fire button:last-child');await click('[data-for=yard]');await click('#yard button:nth-child(14)');await click('#turn');await click('#hues button:last-child');assert.equal((await state()).items[0][3],8);assert.equal((await state()).items.length,1);await click('[data-for=sky]');await click('#sky button:nth-child(2)');assert.equal((await state()).sky,1);await click('#sky button:nth-child(3)');assert.equal((await state()).sky,2);await shot('sky');
 await p.waitForFunction(()=>card.sound.playing&&card.sound.level()>.0001);await click('#mute');await p.waitForFunction(()=>!card.sound.on);await click('#next');await click('#write .main');await screen('write');assert(await p.textContent('#warn'));
 for(let key of ['from','to','text'])await p.fill('#'+key,note[key]);await click('#write .main');await screen('done');let url=await p.inputValue('#link');let decoded=decode(url.split('#')[1]);assert.deepEqual(decoded,{...note,room:await state()});console.log(id,'작성 및 링크 복원',url.length);
 await click('#share');assert.deepEqual(await p.evaluate(()=>window.sent),[id==='phone'?'share':'copy',url]);
 await p.evaluate(()=>window.failShare=true);await click('#share');await p.waitForSelector('#link:visible');assert.equal(await p.inputValue('#link'),url);console.log(id,'공유 API 모의 검사와 수동 복사 통과');
 await click('#preview');await screen('sealed');await click('#hit');await screen('read');await p.waitForSelector('#read.shown #spoken');assert((await p.textContent('#spoken')).includes(note.text));await p.waitForFunction(()=>getComputedStyle(document.querySelector('#after')).opacity==='1');await shot('read');await click('#again');await screen('sealed');await click('#hit');await p.waitForSelector('#read.shown');await click('#mine');await screen('done');await click('#edit');assert.equal(await p.inputValue('#text'),note.text);await click('#write .main');await click('#redo');assert.deepEqual(await state(),decoded.room);
 await p.close();const q=await b.newPage({...device,reducedMotion:'reduce'});setup(q);await q.goto(url);await q.waitForSelector('#sealed.on');assert.equal(await q.textContent('#hello'),'친구님이 보낸 복주머니');await q.click('#hit');await q.waitForSelector('#read.shown');assert((await q.textContent('#spoken')).includes(note.text));await q.click('#mine');await q.waitForSelector('#dress.on');await q.close();console.log(id,'새 브라우저 수신, 다시 만들기 통과');
}
const q=await b.newPage({reducedMotion:'reduce'});setup(q);await q.goto(URL0+'#broken');await q.waitForSelector('#home.on');assert.match(await q.textContent('#home p'),/잘렸어요/);await q.click('#start');for(let [width,height] of [[320,568],[390,844],[820,1180],[844,390],[1280,720],[1920,1080]]){await q.setViewportSize({width,height});await q.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));let a=await q.evaluate(()=>{let s=document.querySelector('#dress .sheet'),v=document.querySelector('#next').getBoundingClientRect();return [s.scrollWidth-s.clientWidth,Math.round(v.bottom)-innerHeight,Math.round(v.right)-innerWidth]});console.log(width,height,'overflow',a);assert(a.every(v=>v<2))}await q.close();assert.deepEqual(errs,[]);
}finally{await b.close()}
const soft=await launch(NOGL);try{let p=await soft.newPage();await p.goto(URL0+'#'+encode(note));await p.waitForSelector('#read.shown');assert((await p.textContent('#spoken')).includes(note.text));await p.click('#mine');await p.waitForSelector('#write.on');console.log('3D 미지원 통과')}finally{await soft.close()}
