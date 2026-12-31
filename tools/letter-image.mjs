// Exercise real PNG downloads through both public UIs with synthetic input only.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {launch,URL0,local} from './pw.mjs';
import {chars,decode,encode} from '../src/link.js';
const village=local?'http://127.0.0.1:5192/':'https://arthong1.github.io/new-year-village-2/';
const out=(process.env.EVIDENCE||'.shots/letter')+'/'+(local?'local':'public');mkdirSync(out,{recursive:true});
const results=[],errors=[],b=await launch();
const inputs=[
 ['sample',1440,810,'올해는 함께 걷는 길마다\n웃을 일이 하나씩 더 생기길.\n\n우리, 좋은 날에 자주 만나요.','산책 친구'],
 ['long',390,844,'산'.repeat(199)+'끝','다'.repeat(12)],
 ['emoji',844,390,'👩‍👩‍👧‍👦'.repeat(200),''],
 ['lines',320,568,'가\n'.repeat(99)+'끝!','별빛'],
 ['mixed',568,320,'첫날\n\n'+('Å☀️🧧 긴  글 ').repeat(18)+'마지막',''],
 ['wide',1366,768,'W'.repeat(199)+'끝','바람']
];
async function run([id,width,height,raw,from],embedded){
 const touch=width<900,tag=(embedded?'v-':'p-')+id,text=raw.normalize('NFC');
 const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1,reducedMotion:'reduce',acceptDownloads:true});
 p.setDefaultTimeout(12000);
 const click=s=>p.locator(s)[touch?'tap':'click']();
 const shot=k=>p.screenshot({path:`${out}/${tag}-${k}.png`});
 p.on('pageerror',e=>errors.push([tag,e.name]));p.on('console',m=>{if(m.type()==='error')errors.push([tag,'console'])});
 p.on('response',r=>{if(r.status()>=400)errors.push([tag,r.status()])});
 p.on('request',r=>{if(/^https?:/.test(r.url())&&decodeURIComponent(r.url()).includes(text))errors.push([tag,'text sent'])});
 // Observe the actual text operations, including the transform on tall images.
 await p.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText;
  window.proof=[];
  proto.fillText=function(s,x,y,...args){
   if(this.font.includes('AppleMyungjo')&&this.canvas.height>=1400){
    const m=this.measureText(s),t=this.getTransform(),w=this.canvas.width,h=this.canvas.height;
    window.proof.push({s,w,h,font:this.font,left:t.e+t.a*(x-m.actualBoundingBoxLeft),right:t.e+t.a*(x+m.actualBoundingBoxRight),top:t.f+t.d*(y-m.actualBoundingBoxAscent),bottom:t.f+t.d*(y+m.actualBoundingBoxDescent)});
   }
   return draw.call(this,s,x,y,...args);
  };
 });
 async function download(btn,data,suffix){
  const box=p.locator(btn).locator('..'),img=box.locator('img');
  assert(await img.isHidden());await p.evaluate(()=>window.proof=[]);
  const start=Date.now();const [dl]=await Promise.all([p.waitForEvent('download'),click(btn)]);
  assert.equal(dl.suggestedFilename(),'새해-편지.png');const buf=readFileSync(await dl.path());
  const ms=Date.now()-start;assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20);assert(w<=1080&&h<=4096&&h>=1400);
  await img.evaluate(el=>el.decode());assert.deepEqual(await img.evaluate(el=>[el.naturalWidth,el.naturalHeight]),[w,h]);
  const rows=await p.evaluate(()=>window.proof),expected=(data.to?data.to+'에게':'')+data.text.replaceAll('\n','')+(data.from?data.from+' 드림':'');
  assert(rows.length&&rows.map(r=>r.s).join('')===expected,tag+' text');
  assert.deepEqual(rows.flatMap(r=>chars(r.s)),chars(expected));
  assert(rows.every(r=>/^(700|bold) /.test(r.font)),tag+' bold text and signature');
  assert(rows.every((r,i)=>r.w===w&&r.h===h&&r.left>=0&&r.right<=w&&r.top>0&&r.bottom<h&&(!i||r.top>rows[i-1].bottom)),tag+' bounds');
  assert(await img.evaluate(el=>el.getBoundingClientRect().width>100&&el.getBoundingClientRect().right<=innerWidth+1));
  const sha=createHash('sha256').update(buf).digest('hex');
  writeFileSync(`${out}/${tag}-${suffix}.png`,buf);
  results.push({tag,suffix,width,height,chars:chars(data.text).length,ms,w,h,rows:rows.length,lastBottom:rows.at(-1).bottom,bytes:buf.length,sha});
  console.log(tag,suffix,w,h,rows.length,ms);
  if(id==='sample'&&suffix==='write'){
   const [again]=await Promise.all([p.waitForEvent('download'),box.locator('a')[touch?'tap':'click']()]);assert(buf.equals(readFileSync(await again.path())));
  }
  return sha;
 }
 try{
  await p.goto(embedded?village+'?spot=seongsan&solo':URL0);
  if(embedded){await click('[data-style="0"]');await p.waitForFunction(()=>window.__world?.walker.active);await click('#shop')}
  const root=embedded?'#loom ':'';await click(root+'#dress.on #next');assert.equal(await p.locator(root+'#to').count(),0);
  await p.fill(root+'#from',from);await p.fill(root+'#text',raw);await click(root+'#write .main');await p.waitForSelector(root+'#done.on');
  const link=await p.inputValue(root+'#link');assert(link.startsWith(URL0+'#b'));const data=decode(new URL(link).hash);
  assert(data.to===''&&data.from===from&&data.text===text);await p.locator(root+'#saveLetter').scrollIntoViewIfNeeded();await shot('editor');
  const hash=await download(root+'#saveLetter',data,'write');
  if(embedded){await click('#loom #wearMade');await p.waitForSelector('#studio',{state:'hidden'});await p.waitForFunction(()=>window.__world.walker.active);assert((await p.getAttribute('#worldPlay','title')).includes('30초'))}
  else {await click('#edit');assert.equal(await p.locator('#done .letterExport img').getAttribute('src'),null)}
  await p.goto(link);if(await p.locator('#sealed.on').count())await click('#instantRead');await p.waitForSelector('#read.shown');
  assert((await p.textContent('#spoken')).includes(text));
  assert(await p.locator('#spoken').evaluate(e=>[e,...e.querySelectorAll('em')].every(n=>Number(getComputedStyle(n).fontWeight)>=700)));
  assert.equal(await p.locator('#homigot,#keep,#souvenir,#passage,#returnGift small').count(),0);
  assert.equal(await download('#saveReceived',data,'read'),hash);
  if(id==='sample'&&!embedded){
   const old={...data,to:'오랜 벗',text:'예전 편지도 그대로 열려요.'};await p.goto(URL0+'#'+encode(old));await p.waitForSelector('#sealed.on');await click('#instantRead');await p.waitForSelector('#read.shown');
   assert((await p.textContent('#spoken')).startsWith(old.to+'에게'));await download('#saveReceived',old,'legacy');
   await click('#reply');await click('#next');assert(!await p.locator('#to').count());assert.equal(await p.inputValue('#text'),'');
  }
 }catch(e){await shot('failure');console.error(tag,e.name,e.message.split('\n').slice(0,5).join('\n').slice(0,360));throw e}finally{await p.close()}
}
try{
 for(const embedded of [false,true])for(const input of inputs){if(embedded&&['lines','mixed'].includes(input[0]))continue;await run(input,embedded)}
 assert.deepEqual(errors,[]);console.log('PASS',results.length,b.version());
}finally{writeFileSync(out+'/downloads.json',JSON.stringify({version:b.version(),results,errors},null,2));await b.close()}
