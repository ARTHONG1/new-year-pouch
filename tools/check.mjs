import {launch,URL0,PHONE,DESK,NOGL,local,design,hasStage,screenName} from './pw.mjs';import {encode,decode} from '../src/link.js';import {sample} from '../src/plan.js';import assert from 'node:assert/strict';import {mkdirSync,readFileSync} from 'node:fs';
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
assert(await hasStage(legacy));await legacy.click('#hit');
await legacy.waitForSelector('#read.shown');assert.equal(await legacy.textContent('#spoken'),previous.text);
const second='bLYw9DoJAEEYHxTUhWngCxwvYehEtjIWtB_AAJlIQ41_BKgqb0BhaEjDByA3sPQQ73MFZYvUmeW8-C0AIAZsldEH0FlOwGY-ZQWe1tlqMoIEAk9iiP5yDbYnO92oa61NAG8Rg8mKA49QywlrmqE83kh5SLHVyRvKCKotRJ0eSAV1yuvtjh7Yel3Q9653PyiO1r94npHBLykVSJanc0Qfj-M2lZFMVBerU16zMwH8BdfZsGsVnGlJUkltwMPoB61';
await legacy.goto(URL0+'#'+second);await legacy.tap('#sealed.on #hit');await legacy.waitForSelector('#read.shown');
assert((await legacy.textContent('#spoken')).includes(decode(second).text));
await legacy.waitForSelector('#note #saveReceived:visible');await legacy.waitForSelector('#note #village:visible');
assert.deepEqual(await legacy.locator('#note button:visible').evaluateAll(els=>els.map(el=>el.id)),['saveReceived','reply','village']);
assert.equal(await legacy.locator('#homigot,#passage,#keep,#souvenir,#privacy,#returnGift small').count(),0);
await legacy.close();console.log('두 이전 배포 링크의 장식과 편지 열기, 수신 화면 정리 통과');

// Touch events, not mouse clicks. Shrink the visible area to model an on-screen keyboard.
const mobile=await b.newPage(PHONE);setup(mobile);
const cdp=await mobile.context().newCDPSession(mobile);
const touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({id,x,y}))});
const tap=selector=>mobile.tap(selector);
async function viewport(width,height,selectors){
 await mobile.setViewportSize({width,height});
 await mobile.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
 const bad=await mobile.evaluate(list=>list.filter(s=>{
   const el=document.querySelector(s),r=el.getBoundingClientRect();
   return r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.height<40||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 }),selectors);assert.deepEqual(bad,[],`${width}x${height}: ${bad}`)
}
await mobile.goto(URL0);await mobile.waitForSelector('#dress.on');await tap('#tree button:nth-child(2)');
for(const [w,h] of [[390,760],[430,932],[568,320],[667,375],[844,390],[320,568]]){
 await viewport(w,h,['#more','#turn','#confirm','#next','#hues button:last-child']);
 const dots=await mobile.locator('#hues button').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().toJSON()));
 assert(dots.every((d,i)=>!i||dots[i-1].right<=d.x+.5),'겹치지 않는 색상 버튼');
}
await tap('#more');await tap('#turn');await tap('#hues button:last-child');await tap('#confirm');
assert.deepEqual((await design(mobile)).marks[0],[20,128,95,7,5,1]);
await tap('#next');assert.equal(await mobile.locator('#to').count(),0);await tap('#from');
for(const [w,h] of [[667,200],[390,340],[320,275]])await viewport(w,h,['#from','#text','#write .main']);
assert(await mobile.locator('#from').evaluate(el=>el===document.activeElement));
await mobile.fill('#from','친구');await mobile.press('#from','Enter');assert(await mobile.locator('#text').evaluate(el=>el===document.activeElement));
const long=('설'.repeat(19)+'\n').repeat(9)+'새'.repeat(20);
await mobile.fill('#text',long+'!');assert.match(await mobile.textContent('#warn'),/200/);
await mobile.fill('#text',long);await tap('#write .main');await viewport(320,568,['#share','#preview','#edit','#redo']);
assert.equal(decode((await mobile.inputValue('#link')).split('#')[1]).text,long);
await tap('#preview');await mobile.waitForSelector('#sealed.on');
const beforeTurn=local?null:await mobile.locator('#stage').screenshot();
await touch('touchStart',[95,220]);await touch('touchMove',[165,220]);await touch('touchEnd');
if(local)assert.notEqual(await mobile.evaluate(()=>card.stage.angle),0);
else assert(!beforeTurn.equals(await mobile.locator('#stage').screenshot()),'장식 화면이 바뀌어야 합니다');
await touch('touchStart',[110,230],[210,230]);await touch('touchMove',[55,230],[265,230]);await touch('touchEnd');
assert.equal(await screenName(mobile),'sealed');
await tap('#hit');await tap('#skip');await mobile.waitForSelector('#read.shown');
assert.match(await mobile.textContent('#note header'),/2027 정미년 · 붉은 양의 해새해 복 많이 받으세요/);
assert((await mobile.textContent('#spoken')).includes(long));
for(const [w,h] of [[320,568],[844,390],[390,760]])await viewport(w,h,['#further','#again','#mine']);
await touch('touchStart',[183,440]);await touch('touchMove',[183,404]);await touch('touchMove',[183,369]);await touch('touchEnd');
await mobile.waitForFunction(()=>document.querySelector('#note').scrollTop>0);
await mobile.locator('#note').evaluate(el=>el.scrollTop=0);
await tap('#further');await mobile.waitForFunction(()=>document.querySelector('#note').scrollTop>10);
await mobile.locator('#note').evaluate(el=>el.scrollTop=el.scrollHeight);await mobile.waitForSelector('#further:disabled',{state:'attached'});assert(await mobile.locator('#further').isHidden());
await tap('#again');await tap('#hit');await mobile.waitForSelector('#packet:not([hidden]) #wax svg',{timeout:12000});await mobile.waitForSelector('#read.shown');
assert.equal(await mobile.locator('#note').evaluate(el=>el.scrollTop),0);await tap('#mine');await mobile.waitForSelector('#done.on');
await mobile.close();console.log('양 자수, 키보드 화면, 회전·핀치, 바로 읽기, 200자 스크롤 및 재개봉 통과');
for(const [id,device] of [['desk',DESK],['phone',PHONE]]){
 const p=await b.newPage(device);setup(p);const click=s=>p.locator(s).first().click(),screen=v=>p.locator(`#app[data-at="${v}"] #${v}.on`).waitFor(),state=()=>design(p),shot=n=>p.screenshot({path:`.shots/${id}-${n}.jpg`,quality:86});
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'share',{value:async data=>{if(window.failShare)throw Error();window.sent=['share',data.url]}});
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{if(window.failShare)throw Error();window.sent=['copy',url]}}});
 });
 await p.goto(URL0);await screen('dress');await p.evaluate(()=>document.fonts.ready);assert(await hasStage(p));await p.waitForFunction(()=>['#stage','#dress'].every(s=>getComputedStyle(document.querySelector(s)).opacity==='1'));assert.equal(await p.locator('#home,#quick,#start,#presets').count(),0);await shot('dress');
 assert.equal(await p.locator('#tree button').count(),24);assert.equal(await p.locator('#yard button').count(),18);await click('#silk button:nth-child(3)');await click('#tree button');await click('#more');await click('#turn');await click('#hues button:nth-child(2)');assert.deepEqual((await state()).marks[0],[0,128,95,1,7,1]);await click('#east');await click('#west');await click('#drop');assert.equal((await state()).marks.length,0);
 await click('#tree button');await click('#tree [data-stitch="0"]');let target=await p.evaluate(()=>{const r=document.querySelector('#dress .sheet').getBoundingClientRect();let w=innerWidth>=innerHeight?r.left:innerWidth,h=innerWidth>=innerHeight?innerHeight:r.top;return [w/2,h*.53]});
 await p.mouse.move(...target);await p.mouse.down();await p.mouse.move(target[0]+46,target[1]+20,{steps:6});await p.mouse.up();assert.equal((await state()).paths.length,1);
 await click('#tree [data-stitch="1"]');await p.mouse.click(...target);let band=(await state()).paths[1];assert.equal(band[6],0);assert.equal(band.at(-2),255);await click('#drop');
 await click('[data-for=fire]');for(let i=0;i<6;i++)await click('#fire button');assert.equal((await state()).lights,6);await click('#fire button:last-child');await click('[data-for=yard]');await click('#yard button:nth-child(14)');await click('#turn');await click('#hues button:last-child');assert.equal((await state()).items[0][3],8);assert.equal((await state()).items.length,1);await click('[data-for=sky]');await click('#sky button:nth-child(2)');assert.equal((await state()).sky,1);await click('#sky button:nth-child(3)');assert.equal((await state()).sky,2);await shot('sky');
 assert.equal(await p.getAttribute('#mute','aria-label'),'노래 켜기');
 if(local)assert(!await p.evaluate(()=>card.sound.on));
 await click('#mute');await p.waitForSelector('#app.singing #mute[aria-label="노래 끄기"]');
 if(local)await p.waitForFunction(()=>card.sound.playing&&card.sound.level()>.0001);
 await click('#mute');await p.waitForSelector('#app:not(.singing) #mute[aria-label="노래 켜기"]');
 if(local)await p.waitForFunction(()=>!card.sound.on);
 await click('#next');await click('#write .main');await screen('write');assert(await p.textContent('#warn'));
 for(let key of ['from','text'])await p.fill('#'+key,note[key]);await click('#write .main');await screen('done');let url=await p.inputValue('#link');assert(url.startsWith(URL0+'#b'));let decoded=decode(url.split('#')[1]);assert.deepEqual(decoded,{...note,to:'',room:await state()});console.log(id,'작성 및 링크 복원',url.length);
 await click('#share');assert.deepEqual(await p.evaluate(()=>window.sent),[id==='phone'?'share':'copy',url]);
 await p.evaluate(()=>window.failShare=true);await click('#share');await p.waitForSelector('#link:visible');assert.equal(await p.inputValue('#link'),url);console.log(id,'공유 API 모의 검사와 수동 복사 통과');
 await click('#preview');await screen('sealed');await click('#hit');await screen('read');await p.waitForSelector('#read.shown #spoken',{timeout:15000});assert((await p.textContent('#spoken')).includes(note.text));await p.waitForFunction(()=>getComputedStyle(document.querySelector('#after')).opacity==='1');await shot('read');await click('#again');await screen('sealed');await click('#hit');await p.waitForSelector('#read.shown',{timeout:15000});await click('#mine');await screen('done');await click('#edit');assert.equal(await p.inputValue('#text'),note.text);await click('#write .main');await click('#redo');assert.deepEqual(await state(),decoded.room);
 await p.close();const q=await b.newPage({...device,reducedMotion:'reduce'});setup(q);await q.goto(url);await q.waitForSelector('#sealed.on');assert.equal(await q.textContent('#hello'),'친구님이 보낸 복주머니');await q.click('#hit');await q.waitForSelector('#read.shown');assert((await q.textContent('#spoken')).includes(note.text));await q.click('#mine');await q.waitForSelector('#dress.on');await q.close();console.log(id,'새 브라우저 수신, 다시 만들기 통과');
}
const q=await b.newPage({reducedMotion:'reduce'});setup(q);await q.goto(URL0+'#broken');await q.waitForSelector('#dress.on');assert.match(await q.textContent('#dressNotice'),/잘렸/);for(let [width,height] of [[320,568],[390,844],[820,1180],[844,390],[1280,720],[1920,1080]]){await q.setViewportSize({width,height});await q.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));let a=await q.evaluate(()=>{let s=document.querySelector('#dress .sheet'),v=document.querySelector('#next').getBoundingClientRect();return [s.scrollWidth-s.clientWidth,Math.round(v.bottom)-innerHeight,Math.round(v.right)-innerWidth]});console.log(width,height,'overflow',a);assert(a.every(v=>v<2))}await q.close();assert.deepEqual(errs,[]);
}finally{await b.close()}
const soft=await launch(NOGL);try{let p=await soft.newPage();await p.goto(URL0+'#'+encode(note));await p.waitForSelector('#read.shown');assert((await p.textContent('#spoken')).includes(note.text));await p.click('#mine');await p.waitForSelector('#dress.on #simple');await p.click('#next');await p.waitForSelector('#write.on');console.log('3D 미지원 통과')}finally{await soft.close()}
