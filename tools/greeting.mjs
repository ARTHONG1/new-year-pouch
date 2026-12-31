import {launch,PHONE,URL0,DESK,design,draft,hasStage,screenName} from './pw.mjs';
import {encode,decode} from '../src/link.js';
import {edition,editions} from '../src/plan.js';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const b=await launch(),errors=[],out='.shots/greeting'+(URL0.startsWith('https')?'-live':'');mkdirSync(out,{recursive:true});
const msg='엄마, 올해도 우리 자주 만나요.\n늘 건강하고 행복하세요!',sender='지은',recipient='엄마';
async function page(device=PHONE){
 const p=await b.newPage({...device,deviceScaleFactor:2});p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(60000);
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED/.test(m.text()))errors.push(m.text().slice(0,200))});
 p.on('request',r=>{if(!r.url().startsWith('http'))return;const u=new URL(r.url());if(u.search||u.hash||u.origin!==new URL(URL0).origin||[msg,sender,recipient].some(k=>decodeURIComponent(r.url()).includes(k)))errors.push('unexpected request '+u.pathname)});
 await p.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:async({url})=>{window.shareURL=url;throw new DOMException('cancel','AbortError')}});Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{if(window.deny)throw Error();window.copied=url}}})});return p;
}
async function settle(p){await p.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)})}
async function shot(p,name){await settle(p);await p.screenshot({path:`${out}/${name}.jpg`,quality:94})}
async function targets(p,s){await settle(p);const a=await p.evaluate(s=>[...document.querySelectorAll(s)].flatMap(e=>{const r=e.getBoundingClientRect();return r.width<42||r.height<42||r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))?[[e.id,e.textContent,r.toJSON()]]:[]}),s);assert.deepEqual(a,[],JSON.stringify([s,p.viewportSize(),a]))}
try{
 const p=await page();await p.goto(URL0);assert(await hasStage(p));const tap=s=>p.tap(s);
 const sizes=[[320,568],[360,640],[375,667],[414,896],[568,320],[667,375],[844,390],[1024,768],[1440,810],[390,760]];
 assert.equal(await screenName(p),'dress');assert.equal(await p.locator('#home,#presets,#start,#quick').count(),0);
 assert(await p.isHidden('#draftShelf'));
 for(const [width,height] of sizes){await p.setViewportSize({width,height});await targets(p,'#tabs button,#next,#tree button:first-child')}
 await tap('[data-for=sets]');
 for(const id of [5,10,2]){await tap(`#sets button:nth-child(${editions.findIndex(e=>e.id===id)+1})`);await shot(p,'dress-'+id)}
 await tap('#next');await p.waitForSelector('#write.on');assert.deepEqual(await design(p),edition(2));
 for(const [width,height] of sizes){await p.setViewportSize({width,height});await targets(p,'#suggest,#write .main,#from,#text')}
 await p.fill('#text','나만의 편지');await tap('#suggest');await tap('#casual');await tap('#relations button:nth-child(4)');await shot(p,'suggest');await tap('#use');assert.match(await p.inputValue('#text'),/^나만의 편지\n처음/);await tap('#revert');assert.equal(await p.inputValue('#text'),'나만의 편지');
 await p.fill('#text',msg);assert.equal(await p.locator('#to').count(),0);await p.fill('#from',sender);await shot(p,'write');await tap('#write .main');await tap('#addressee');assert.equal(await p.textContent('#reviewText'),msg);await tap('#addressee');
 const link=await p.inputValue('#link');assert(link.startsWith(URL0+'#b'));assert.deepEqual(decode(link.split('#')[1]),{to:'',from:sender,text:msg,room:edition(2)});await tap('#share');assert.deepEqual(await p.evaluate(()=>[window.shareURL,window.copied]),[link,undefined]);await targets(p,'#share,#copy,#reuse');await shot(p,'share');await tap('#copy');assert.equal(await p.evaluate(()=>window.copied),link);await p.evaluate(()=>window.deny=true);await tap('#copy');assert(await p.isVisible('#link'));assert.equal(await p.inputValue('#link'),link);
 const original=await p.evaluate(()=>history.state.slot);await tap('#reuse');assert.equal(await screenName(p),'dress');
 const reused=await p.evaluate(()=>history.state.slot);assert.notEqual(original,reused);assert.deepEqual(await draft(p),{to:'',from:'',text:'',room:edition(2)});
 await tap('#next');await p.fill('#text','두 번째');await tap('#prev');await p.waitForSelector('#dress.on');await p.goBack();assert.equal(await p.textContent('#reviewText'),msg);
 const reopen=async()=>{await p.goto('about:blank');await p.goto(URL0);assert.equal(await screenName(p),'dress');assert(await p.isHidden('#resume'));assert.equal(await p.inputValue('#text'),'')};
 await reopen();await tap('#next');await p.fill('#text','새 초안');await tap('#prev');await p.waitForSelector('#dress.on');
 for(const [slot,text] of [[original,msg],[reused,'두 번째']]){
   await reopen();await tap('#draftShelf summary');assert.equal(await p.locator('#drafts option').count(),3);await p.selectOption('#drafts',slot);await tap('#resume');
   assert.equal(await screenName(p),'dress');await tap('#next');assert.equal(await p.inputValue('#text'),text);await tap('#prev');await p.waitForSelector('#dress.on');
 }
 await p.close();console.log('decorate & compose targets: 10 layouts, recommend/undo, copy/cancel/denied, reuse & resume PASS');
 const q=await page();await q.goto(link);await q.waitForFunction(()=>getComputedStyle(document.querySelector('#stage')).opacity==='1');await shot(q,'sealed');
 console.log('resource bytes',await q.evaluate(()=>performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).map(r=>[new URL(r.name).pathname,r.transferSize])));
 const times=[];
 for(const id of [2,5,10]){
   if(id!==2)await q.goto(URL0+'#'+encode({...decode(link.split('#')[1]),room:edition(id)}));
   await q.waitForSelector('#sealed.on');await q.evaluate(()=>document.querySelector('#hit').addEventListener('pointerup',()=>window.opened=performance.now(),{capture:true,once:true}));await q.tap('#hit');await q.waitForFunction(()=>document.querySelector('#read.shown')&&getComputedStyle(document.querySelector('#note')).opacity==='1');
   times.push(Math.round(await q.evaluate(()=>performance.now()-window.opened)));assert((await q.textContent('#spoken')).includes(msg));await shot(q,'read-'+id);
 }
 console.log('tap → fully opaque reader (ms)',times);assert(times.every(n=>n<2000));await q.tap('#reply');assert.equal(await screenName(q),'dress');await q.tap('#next');assert.equal(await q.locator('#to').count(),0);await q.fill('#text','새해 복 많이 받아');await q.tap('#write .main');assert.match(await q.textContent('#said'),/대화방/);await q.close();
 const r=await page();let release;const wait=new Promise(res=>release=res);await r.route('**/studio-*.js',async route=>{await wait;await route.continue()});
 await r.goto(link,{waitUntil:'domcontentloaded'});await r.tap('#hit');await r.waitForSelector('#read.shown');assert((await r.textContent('#spoken')).includes(msg));await r.tap('#reply');await r.waitForSelector('#dress.on #simple');await r.tap('#next');await r.fill('#text','느려도 읽었어요');release();await r.waitForLoadState('load');assert.equal(await r.inputValue('#text'),'느려도 읽었어요');assert.equal(await screenName(r),'write');await r.close();
 const v=await page();let ready;const hold=new Promise(res=>ready=res);await v.route('**/studio-*.js',async route=>{await hold;await route.continue()});
 await v.goto(URL0+'#p1.7f3z',{waitUntil:'domcontentloaded'});await v.waitForSelector('#dress.on #simple');await v.tap('#next');await v.fill('#text','공방에서 작성 중');ready();await v.waitForLoadState('load');assert(await hasStage(v));assert.equal(await screenName(v),'write');assert.equal(await v.inputValue('#text'),'공방에서 작성 중');await v.reload();assert.equal(await screenName(v),'write');await v.close();
 const f=await page();await f.route('**/studio-*.js',route=>route.abort('failed'));await f.goto(URL0);await f.waitForSelector('#dress.on #simple');await f.tap('[data-for=sets]');await f.tap('#sets button:last-child');await f.tap('#next');await f.fill('#text',msg);await f.tap('#write .main');assert.deepEqual(decode((await f.inputValue('#link')).split('#')[1]).room,edition(10));await f.tap('#preview');await f.waitForSelector('#read.shown');await f.close();
 const d=await page(DESK);await d.goto(URL0);await d.waitForFunction(()=>getComputedStyle(document.querySelector('#stage')).opacity==='1');await shot(d,'desk');await d.close();assert.deepEqual(errors,[]);console.log('independent recipient, reply, delayed/blocked studio PASS',URL0);
}finally{await b.close()}
