import {launch,URL0} from './pw.mjs';import {encode} from '../src/link.js';import {sample} from '../src/plan.js';import {writeFileSync,mkdirSync} from 'node:fs';
const b=await launch();mkdirSync('.shots',{recursive:true});try{
const p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});p.on('pageerror',console.error);p.on('console',m=>console.log(m.type(),m.text().slice(0,130)));
await p.goto(URL0);await p.waitForFunction(()=>window.card?.stage?.canvas);await p.evaluate(()=>document.fonts.ready);await p.waitForFunction(()=>['#stage','#home .foot'].every(s=>getComputedStyle(document.querySelector(s)).opacity==='1'));await p.addStyleTag({content:'#mute,.selection{display:none!important}'});await p.evaluate(()=>{document.querySelector('#home h1').innerHTML='새해 복주머니<br><strong>편지가 왔어요</strong>';document.querySelector('#home p').textContent='매듭을 풀고 새해 인사를 받아 보세요.'});await p.screenshot({path:'og.jpg',quality:94});
const code=encode({to:'소중한 친구',from:'늘 네 편인 친구',text:'포근한 양털처럼 따뜻한 날들이\n네 곁에 오래 머물면 좋겠어.\n\n올해도 자주 만나고, 많이 웃자.',room:{...sample(),wishes:[5,2,10],sky:1}});writeFileSync('.shots/example.txt',code);console.log('Sample',code);
}finally{await b.close()}
