import {launch,URL0} from './pw.mjs';import {encode} from '../src/link.js';import {sample} from '../src/plan.js';import {writeFileSync,mkdirSync} from 'node:fs';
const b=await launch();mkdirSync('.shots',{recursive:true});try{
const p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});p.on('pageerror',console.error);p.on('console',m=>console.log(m.type(),m.text().slice(0,130)));
// The social preview has its own static title; do not add a landing screen to the editor.
await p.goto(URL0);await p.waitForSelector('#dress.on #tree button');
await p.click('[data-for=sets]');await p.click('#sets button:first-child');
await p.evaluate(async()=>{
 const title=document.createElement('div');title.className='cover';
 title.innerHTML='<span>2027 정미년 · 붉은 양의 해</span><h1>새해 복주머니<br><strong>편지가 왔어요</strong></h1><p>매듭을 풀고 새해 인사를 받아 보세요.</p>';
 document.querySelector('#app').append(title);
 await document.fonts.ready;
 card.stage.load(card.draft.room,'home');card.stage.fit({x:430,y:0,w:760,h:630});
});
await p.addStyleTag({content:`#mute,#dress{visibility:hidden!important}.cover{position:absolute;inset:0;padding:13% 7%;background:linear-gradient(90deg,#11080afb,#190909bb 33%,transparent 58%);font-size:18px;color:#f4d7a6}.cover h1{margin:24px 0;color:#fff7e4;font-size:62px;line-height:1.24}.cover strong{color:#f2bc72}`});
await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await p.screenshot({path:'og.jpg',quality:94});
const code=encode({to:'소중한 친구',from:'늘 네 편인 친구',text:'포근한 양털처럼 따뜻한 날들이\n네 곁에 오래 머물면 좋겠어.\n\n올해도 자주 만나고, 많이 웃자.',room:{...sample(),wishes:[5,2,10],sky:1}});writeFileSync('.shots/example.txt',code);console.log('Sample',code);
}finally{await b.close()}
