import {launch,URL0,PHONE,webkit,firefox,draft} from './pw.mjs';
import {encode,decode} from '../src/link.js';
import {edition,editions} from '../src/plan.js';
import {readFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
mkdirSync('.shots',{recursive:true});
const note={to:'다정한 벗',from:'선생님',text:'고맙다.\n\n한 해의 끝과 시작을 함께해 줘서.',room:edition(5)};
const family='👨‍👩‍👧‍👦';
for(const c of [family,'🧑🏾‍🚀','한','🧧','👩🏾‍❤️‍💋‍👨🏼','🇰🇷'])for(let n=1;n<=200;n++){
 const data={to:c.repeat(12),from:c.repeat(12),text:c.repeat(n),room:edition([2,5,10][n%3])};
 assert.deepEqual(decode(encode(data)),data);
}
for(const text of ['\u200b\u200d ',family.repeat(201),'a'+'\u0301'.repeat(4001)])assert.throws(()=>encode({...note,text}));
const engine=process.argv[2]||'chrome',errors=[];
const b=engine==='chrome'?await launch():await ({webkit,firefox}[engine]).launch({executablePath:process.env.BROWSER_PATH});
console.log(engine,b.version(),URL0);
const device=engine==='firefox'?{viewport:{width:390,height:760}}:{...PHONE,deviceScaleFactor:2};
async function page(extra={}){
 const p=await b.newPage({...device,reducedMotion:'reduce',...extra});p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(60000);
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(URL0).origin)errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 await p.addInitScript(()=>{
   Object.defineProperty(navigator,'share',{value:async args=>{window.sent=[Object.keys(args),args.files?.[0]?.name,args.files?.[0]?.size]}});
   Object.defineProperty(navigator,'canShare',{value:args=>!!args.files?.length});
 });return p;
}
try{
 const p=await page();const tap=s=>device.hasTouch?p.tap(s):p.click(s);const state=()=>draft(p);
 await p.goto(URL0);await p.waitForSelector('#dress.on');await tap('#tree button:first-child');const original=await state();await tap('[data-for=sets]');
 for(const [i,{id}] of editions.entries()){
   await tap(`#sets button:nth-child(${i+1})`);assert.deepEqual((await state()).room,edition(id));
   await p.screenshot({path:`.shots/${engine}-set-${id}.jpg`});
 }
 for(const [width,height] of [[320,568],[360,640],[568,320],[667,375],[820,1180],[390,760]]){
   await p.setViewportSize({width,height});
   const failures=await p.evaluate(async()=>{
     await document.fonts.ready;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
     return [...document.querySelectorAll('#tabs button,#sets button,#restore,#next')].flatMap(el=>{
       const r=el.getBoundingClientRect();return r.height<43||r.left<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))?[[el.textContent,r.toJSON()]]:[]});
   });assert.deepEqual(failures,[],`${width}x${height}: ${JSON.stringify(failures)}`);
 }
 await tap('#restore');assert.deepEqual(await state(),original);await tap('#sets button:nth-child(2)');await tap('#next');await p.fill('#text',family.repeat(200));await tap('#write .main');
 const link=await p.inputValue('#link');assert.equal(decode(link.split('#')[1]).text,family.repeat(200));
 await tap('#edit');await p.fill('#text','공유하지 않을 개인 초안');await p.goto(URL0+'#'+encode(note));await tap('#hit');await p.waitForSelector('#read.shown');
 assert((await p.textContent('#spoken')).includes(note.text));await tap('#reply');await p.waitForSelector('#dress.on');
 assert.deepEqual(await state(),{to:'',from:'',text:'',room:edition(2)});await tap('#next');await p.fill('#text','답장이에요.\n'.repeat(12)+'  감사합니다.');
 const reply=await state();await tap('#write .main');assert.deepEqual(decode((await p.inputValue('#link')).split('#')[1]),reply);
 await p.reload();await p.waitForSelector('#done.on');assert.deepEqual(await state(),reply);
 await p.goBack();await p.waitForSelector('#write.on');await p.goBack();await p.waitForSelector('#dress.on');await p.goBack();await p.waitForSelector('#sealed.on');await tap('#hit');await p.waitForSelector('#read.shown');
 await tap('#mine');await p.waitForSelector('#dress.on');assert.equal((await state()).text,'');await p.goBack();await p.waitForSelector('#sealed.on');await p.goBack();await p.waitForSelector('#write.on');
 assert.equal((await state()).text,'공유하지 않을 개인 초안');await p.close();console.log('추천 3종·되돌리기·6개 화면·200자·답장/원래 초안 통과');
 const q=await page({reducedMotion:'no-preference'});await q.goto(URL0+'#'+encode(note));await q.click('#hit');await q.waitForSelector('#dawn:visible');await q.waitForSelector('#read.shown');
 await q.evaluate(()=>{const proto=HTMLCanvasElement.prototype,orig=proto.toBlob;proto.toBlob=function(cb){proto.toBlob=orig;cb(null)}});
 await q.click('#saveReceived');await q.waitForFunction(()=>document.querySelector('#read .letterExport span').textContent.includes('다시 눌러 주세요.'));
 const [file]=await Promise.all([q.waitForEvent('download'),q.click('#saveReceived')]);const png=readFileSync(await file.path());
 assert.equal(png.readUInt32BE(16),1080);assert(png.readUInt32BE(20)>=1400);assert.equal(file.suggestedFilename(),'새해-편지.png');await q.waitForFunction(()=>document.querySelector('#read .letterExport img').naturalWidth===1080);
 assert.equal(await q.locator('#sendPrint,#homigot,#privacy,#souvenir,#keep,#passage').count(),0);assert.equal(await q.evaluate(()=>window.sent),undefined);
 await q.click('#again');await q.click('#hit');await q.click('#skip');await q.waitForSelector('#read.shown');assert(await q.isHidden('#read .letterExport img'));
 await q.evaluate(()=>{document.querySelector('#saveReceived').click();document.querySelector('#again').click()});await q.waitForSelector('#sealed.on');
 await q.click('#hit');await q.click('#skip');await q.waitForSelector('#read.shown');assert(!await q.getAttribute('#read .letterExport img','src'));
 console.log('실시간 개봉·PNG 재시도·다운로드·자동 전송 없음·중단 통과',png.length);
 if(engine==='chrome'){
   await q.click('#again');await q.click('#hit');await q.waitForSelector('#dawn:visible');
   await q.locator('#stage.on canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
   await q.waitForSelector('#app.flat #read.shown');assert((await q.textContent('#spoken')).includes(note.text));await q.click('#reply');await q.waitForSelector('#dress.on #simple');await q.click('#next');await q.waitForSelector('#write.on');assert.equal(await q.locator('#to').count(),0);
   const flat=await page();await flat.addInitScript(()=>{Object.defineProperty(window,'sessionStorage',{get(){throw Error('disabled')}});Object.defineProperty(Intl,'Segmenter',{value:undefined});const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:get.call(this,k,...a)}});
   await flat.goto(link);await flat.waitForSelector('#read.shown');assert.equal(await flat.textContent('#spoken'),family.repeat(200));await flat.click('#mine');await flat.waitForSelector('#dress.on #simple');await flat.click('#next');await flat.fill('#text','새 편지');await flat.click('#write .main');await flat.waitForSelector('#done.on');await flat.close();console.log('그래픽 중단·저장소 차단·구형 분절기·3D 미지원 통과');
 }
 await q.close();assert.deepEqual(errors,[]);console.log(engine,'PASS');
}finally{if(errors.length)console.log(errors.slice(0,5));await b.close()}
