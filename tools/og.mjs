import {launch,URL0} from './pw.mjs';import {encode} from '../src/link.js';import {sample} from '../src/plan.js';import {writeFileSync,mkdirSync} from 'node:fs';
const b=await launch();mkdirSync('.shots',{recursive:true});try{
const p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});p.on('pageerror',console.error);p.on('console',m=>console.log(m.type(),m.text().slice(0,130)));
await p.goto(URL0);await p.waitForFunction(()=>window.card?.stage?.canvas);await p.evaluate(()=>document.fonts.ready);await p.addStyleTag({content:'#mute,#start{display:none!important}'});await p.screenshot({path:'og.jpg',quality:94});
const code=encode({to:'',from:'',text:'한 해 동안 정말 수고 많았어요.\n새해에는 마음껏 웃을 일이\n더 많아지길 바라요.\n\n새해 복 많이 받으세요!',room:sample()});writeFileSync('.shots/example.txt',code);console.log('Sample',code);
}finally{await b.close()}
