import {departure,fromVillage} from './bridge.js';
import {chooser,printer} from './wishes.js';
import {stationery,reveal} from './newyear.js';
import {phrases} from './greeting.js';
import {miniature} from './keepsake.js';
import {tile,stitch,TAU} from './art.js';
import {drafts,newSlot} from './drafts.js';
import {ornament} from './emblem.js';
import {tidy,letter,chars,encode,decode,problem} from './link.js';
import {silk,thread,patterns,lines,fabrics,goods,skies,blank,tidyRoom,scale,edition,editions,wishes} from './plan.js';
export function compose({root=document,sound,homigot,host,scene}){
const lifetime=new AbortController(),signal=lifetime.signal,store=drafts(!!host);
const giftRoot=['localhost','127.0.0.1'].includes(location.hostname)?`http://${location.hostname}:5186/`:'https://arthong1.github.io/new-year-pouch/';
const $=id=>root.getElementById(id),app=$('app'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stage,mode,room={...blank(),wishes:[5]},zone='tree',selection=null,line=-1,preview=false,got,shared='',cancelReveal,box;
stationery(root);
const imprint=printer($);
const resetPhrases=phrases($);
let preset=5,replay=false,tooling=false,flat=false,replying=false;
const hero=()=>mode==='home'?edition(preset):mode==='sealed'?got.room:room;
function display(){
 const r=hero();
 if(!stage)miniature($('mini'),r);else stage.load(r,mode);
}
let explicitPreset=false;
function choose(id){
 preset=id;
 for(const b of $('presets').children)b.setAttribute('aria-pressed',+b.dataset.design===id);
 if(mode==='home')display();
}
for(const id of [2,5,10]){
 const b=document.createElement('button'),g=tile(112);g.translate(56,56);g.fillStyle=silk[edition(id).silk];g.fillRect(-56,-56,112,112);g.strokeStyle='#e1b067';g.lineWidth=3;g.beginPath();g.arc(0,0,52,0,TAU);g.stroke();stitch(g,id,'#ffe4a6');
 b.dataset.design=id;b.append(g.canvas,wishes[id][0]);b.setAttribute('aria-label',wishes[id].join(' · '));b.onclick=()=>{explicitPreset=true;choose(id)};$('presets').append(b);
}
choose(5);
const fields=['to','from','text'],clamp=(x,a=0,b=255)=>Math.min(b,Math.max(a,Math.round(x)));
let slot,separate=false,undo=null,composing=false,ro;
function listDrafts(){
 const picker=$('drafts'),ids=store.entries();picker.replaceChildren();
 // A reply or a village import must never supersede the writer's own draft.
 if(!host)ids.sort((a,b)=>Number(!!store.load(a).separate)-Number(!!store.load(b).separate));
 for(const [i,k] of ids.entries()){
   const v=store.load(k),text=v.text[2];
   const when=v.editedAt?new Date(v.editedAt).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}):'이전';
   picker.add(new Option(`${v.separate?'별도 편지':'편지'} ${ids.length-i} · ${when} · ${text?chars(text).length+'자':'작성 전'}`,k));
 }
 picker.hidden=!ids.length;$('resume').hidden=!ids.length;
 picker.onchange=()=>{$('eraseDraft').hidden=!store.current(picker.value)};picker.onchange();
 $('eraseDraft').onclick=()=>{if(confirm('선택한 초안을 삭제할까요? 이미 보낸 선물은 그대로예요.')){store.remove(picker.value);listDrafts()}};
}
const updateChooser=chooser(room,()=>{if(stage)stage.paint(room,null);else display();save();queueFit()},$);
function save(){
 if(!store.current(slot))slot=newSlot();
 const saved=store.save(slot,{room,text:fields.map(i=>$(i).value),undo,replying,separate});
 $('draftWarning').hidden=!!saved;return saved;
}
function setRoom(r){delete room.wishes;Object.assign(room,r);updateChooser()}
function loadSlot(id,data=store.load(id)){
 slot=store.current(id)?id:newSlot();
 separate=!!data?.separate;replying=!!data?.replying;resetPhrases();undo=data?.undo||null;zone='tree';selection=null;line=-1;
 setRoom(data?.room||{...blank(),wishes:[5]});fields.forEach((k,i)=>$(k).value=data?.text[i]||'');
}
loadSlot(host?host.initial?.slot:history.state?.slot);
function fresh(reply){
 if(mode!=='read'||preview)return;
 const id=got.room.wishes?.[0];loadSlot(newSlot());separate=true;
 if(reply){replying=true;$('to').value=got.from;setRoom(edition(id===5?2:id===2?10:5))}
 save();go(reply||!stage?'write':'dress');
}
const draft=()=>({to:tidy($('to').value),from:tidy($('from').value),text:letter($('text').value),room});
function readMore(){
 const note=$('note'),read=$('read'),active=read.classList.contains('shown');
 const long=active&&note.scrollHeight-note.clientHeight>3;
 $('further').hidden=!long;
 $('further').disabled=long&&note.scrollHeight-note.scrollTop-note.clientHeight<=3;
}
$('note').addEventListener('scroll',readMore,{passive:true});
$('further').onclick=()=>$('note').scrollBy({top:Math.max(80,$('note').clientHeight*.68),behavior:calm?'auto':'smooth'});
function fit(){
 if(signal.aborted||!mode)return;
 const v=window.visualViewport,height=Math.round(v?.height||innerHeight);
 app.style.height=height+'px';app.style.top=(v?.offsetTop||0)+'px';app.style.setProperty('--available',height+'px');
 const w=app.clientWidth,h=app.clientHeight,entry=mode==='write'&&(h<435||innerHeight-h>105||w<600&&h<515);
 app.classList.toggle('full',entry);app.classList.toggle('typing',entry&&(h<300||innerHeight-h>105||root.activeElement?.matches('#write input,#write textarea')));app.classList.toggle('compact',entry&&h<245&&w>510);
 const sheet=$(mode)?.querySelector('.sheet'),b=sheet?.getBoundingClientRect(),wide=b&&b.left>1;
 if(b){app.style.setProperty('--panel',b.width+'px');box={x:0,y:0,w:wide?b.left:w,h:wide?h:b.top-app.getBoundingClientRect().top};$('look').style.bottom=(wide?10:b.height+8)+'px';
   if(entry&&sheet.contains(root.activeElement)){
     const target=root.activeElement.getBoundingClientRect();if(target.bottom>b.bottom-4)sheet.scrollTop+=target.bottom-b.bottom+4;else if(target.top<b.top+4)sheet.scrollTop+=target.top-b.top-4
   }
 }else if(mode==='home')box=w>=h?{x:w*.36,y:0,w:w*.63,h}:{x:0,y:0,w,h:Math.max(h*.37,h-$('start').closest('.foot').offsetHeight+42)};
 else box={x:0,y:0,w,h:Math.max(h*.64,h-$('hello').parentElement.offsetHeight+42)};
 if(mode==='read')readMore();
 if(!stage){const m=$('mini').style;m.left=box.x+box.w/2+'px';m.top=box.y+box.h/2+'px';m.width=Math.max(0,Math.min(box.h*.87,box.w*.83,510))+'px'}
 stage?.fit(box)
}
let resizeId;
function queueFit(){if(signal.aborted)return;cancelAnimationFrame(resizeId);resizeId=requestAnimationFrame(fit)}
$('write').addEventListener('focusin',queueFit);$('write').addEventListener('focusout',queueFit);
addEventListener('resize',queueFit,{signal});window.visualViewport?.addEventListener('resize',queueFit,{signal});window.visualViewport?.addEventListener('scroll',queueFit,{signal});
if(window.ResizeObserver){ro=new ResizeObserver(queueFit);for(const el of root.querySelectorAll('.sheet,#note,#spoken'))ro.observe(el)}
for(const [id,next] of [['to','from'],['from','text']])$(id).onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$(next).focus()}};
function show(id){
 if(id==='dress'&&!stage)id='write';
 resetPhrases();
 if(id==='dress'&&!tooling){tools();tooling=true}
 if(id==='done'){
   try{
     const data=draft(),code=encode(data),check=decode(code);
     if(!check||fields.some(k=>check[k]!==data[k]))throw Error('일부 문자를 확인해 주세요.');
     shared=giftRoot+'#'+code;
   }catch(err){show('write');$('warn').textContent=err.message;return}
 }
 cancelReveal?.();cancelReveal=null;mode=id;app.dataset.at=id;
 for(const l of root.querySelectorAll('.layer')){l.classList.toggle('on',l.id===id);l.inert=l.id!==id}
 $('read').classList.remove('unfold','glow','shown');$('after').classList.remove('on');$('spoken').replaceChildren();$('further').hidden=true;
 if(id!=='read'){imprint();display()}
 if(id==='home'){
   listDrafts();
   $('home').querySelector('.foot').scrollTop=0;
 }
 const sheet=$(id).querySelector('.sheet');if(sheet)sheet.scrollTop=0;
 if(id==='home')$('home').classList.add('landed');if(id==='dress')tab(zone);
 if(id==='write'){count();if(flat)Array.from($('simple').children).forEach((el,i)=>el.value=[room.silk,(room.marks[0]?.[0]??-1)+1,room.marks[0]?.[3]??0][i])}if(id==='done'){
 const data=draft();$('review').open=false;
 $('addressee').textContent=(data.to?data.to+'에게':'새해 편지')+(data.from?' · '+data.from+' 드림':'')+'  ·  내용 확인';
 $('reviewText').textContent=data.text;
 $('link').value=shared;$('link').hidden=true;$('said').textContent=(replying?'답장은 받았던 대화방을 골라 보내세요. ':'')+'링크를 가진 사람은 누구나 읽을 수 있어요.'}
 fit();document.fonts?.ready.then(fit)
}
function state(){return {id:['read','sealed'].includes(mode)?(preview==='demo'?'home':'done'):mode,slot}}
function go(id){if(host){show(id);host.step(state());return}history.pushState({id,slot,internal:true},'',location.href.split('#')[0]);show(id)}
// Do not replace the writer with the studio once the visitor has started working.
function keepWriter(){
 if(!host&&mode==='write'&&history.state?.id==='dress'){
   try{history.replaceState({...history.state,id:'write'},'',location.href)}catch{}
 }
}
for(const event of ['pointerdown','focusin','input'])$('write').addEventListener(event,keepWriter,true);
function sealed(data,test=false,again=false){replay=again;got=data;preview=test;$('hello').textContent=data.from?`${data.from}${data.from.endsWith('님')?'':'님'}이 보낸 복주머니`:'새해 복주머니가 도착했어요';show('sealed');if(flat)open()}
$('instantRead').onclick=()=>open(true);
function open(instant=false){if(mode!=='sealed')return;show('read');stage?.open();const {to,from,text}=got;
 imprint(got.room.wishes);$('returnGift').hidden=!!preview;
 $('mine').textContent=preview==='demo'?'처음으로':preview?'돌아가기':'나도 만들기';$('note').scrollTop=0;
 const note=$('spoken');note.classList.toggle('long',chars(text).length>78);if(to){let n=document.createElement('b');n.textContent=to+'에게';note.append(n)}note.append(document.createTextNode(text));if(from){let n=document.createElement('em');n.textContent=from+' 드림';note.append(n)}
 $('note').setAttribute('aria-hidden','true');$('again').hidden=false;
 cancelReveal=reveal(stage,sound,instant||calm||!stage,readMore,got.room.wishes?.[0],replay,root);
}
const intro=$('home').querySelector('p'),normalIntro=Array.from(intro.childNodes);
function route(){intro.replaceChildren(...normalIntro);$('receiveDraft').hidden=true;if(location.hash){
 const gift=fromVillage(location.hash);
 if(gift){
   loadSlot(newSlot());separate=true;setRoom(gift);save();
   const id=flat?'write':'dress';
   // Consume only the bridge entry, not the received letter or the previous editor.
   try{history.replaceState({id,slot},'',location.pathname)}catch{}
   show(id);if(stage)$('tip').textContent='새해마을에서 담아 온 복 · 자유롭게 꾸며 보세요';
   return;
 }
 const d=decode(location.hash);if(d)return sealed(d);intro.textContent='지원하지 않는 형식이거나 링크가 잘렸어요. 보낸 분에게 전체 링크를 다시 받아 주세요.';return show('home')}
 if(!history.state?.id&&store.incoming())$('receiveDraft').hidden=false;
 if(slot!==(history.state?.slot||''))loadSlot(history.state?.slot);
 let id=history.state?.id;if(id==='done'&&!draft().text)id='write';show(id==='dress'&&!stage?'write':['dress','write','done'].includes(id)?id:'home')}
if(!host){
 addEventListener('popstate',route);addEventListener('hashchange',route);
 homigot($,()=>mode==='read'&&!preview?got?.room:null);
 $('receiveDraft').onclick=()=>{
   const data=store.incoming();if(!data){$('receiveDraft').hidden=true;return}
   loadSlot(newSlot(),data);separate=true;if(save())store.decline();go('write');
 };
}
function freshSlot(){if(!host)store.decline();loadSlot(newSlot())}
$('quick').onclick=()=>{
 freshSlot();setRoom(edition(preset));save();go('write');
};
$('resume').onclick=()=>{loadSlot($('drafts').value);save();go('write')};
$('reuse').onclick=()=>{const design=tidyRoom(draft().room);loadSlot(newSlot());separate=true;setRoom(design);save();go('write')};
$('demo').onclick=()=>sealed({to:'우리 반 친구들',from:'선생님',text:'발표가 끝날 때마다 가장 먼저 박수를 쳐 주던 너희가 생각나.\n\n덕분에 작은 목소리도 교실 끝까지 닿을 수 있었어. 새해에도 서로에게 그런 친구가 되어 주자.',room:edition(preset)},'demo');
$('start').onclick=()=>{
 freshSlot();
 if(preset!==5||explicitPreset)setRoom(edition(preset));
 save();go(stage?'dress':'write');
};$('next').onclick=()=>go('write');
$('prev').onclick=()=>{
 if(host)return host.back();
 if(history.state?.internal&&history.length>1)history.back();
 else go(stage?'dress':'home');
};
function count(){
 const raw=$('text').value,n=raw.length>4000?'4000+':chars(raw).length;
 $('count').textContent=n+' / 200';
 const msg=problem({to:tidy($('to').value),from:tidy($('from').value),text:raw});
 $('warn').textContent=msg==='편지를 써 주세요'?'':msg;
 return !$('warn').textContent;
}
fields.forEach(k=>{
 const field=$(k);
 field.oncompositionstart=()=>composing=true;
 field.oncompositionend=()=>{composing=false;count();save()};
 field.oninput=()=>{if(!composing){count();save()}};
});
$('write').querySelector('form').onsubmit=e=>{
 e.preventDefault();if(composing||!count())return;
 try{encode(draft())}catch(err){$('warn').textContent=err.message;return}
 save();go('done');
};
$('edit').onclick=()=>go('write');$('redo').onclick=()=>go('dress');$('preview').onclick=()=>{sealed(decode(shared.split('#')[1]),true);host?.step({id:'preview',slot})};$('again').onclick=()=>sealed(got,preview,true);$('mine').onclick=()=>preview==='demo'?show('home'):preview?(host?host.back():show('done')):fresh(false);
$('reply').onclick=()=>fresh(true);
$('village').onclick=()=>{
 if(mode!=='read'||preview||!got)return;
 const root=['localhost','127.0.0.1'].includes(location.hostname)?`http://${location.hostname}:5182/`:'https://arthong1.github.io/new-year-village/';
 location.assign(root+departure(got.room));
};
$('copy').onclick=()=>send(true);$('share').onclick=()=>send(false);
async function send(copyOnly){
 const url=shared,button=$(copyOnly?'copy':'share');if(button.disabled||mode!=='done')return;button.disabled=true;
 try{
   if(!copyOnly&&navigator.share&&matchMedia('(pointer:coarse)').matches)try{
     await navigator.share({title:'2027 정미년 · 붉은 양의 해, 새해 복 많이 받으세요!',url});if(!signal.aborted&&url===shared)$('said').textContent='공유창을 닫았어요. 대화방에서 전송을 확인하세요.';return
   }catch(e){if(signal.aborted||url!==shared||mode!=='done')return;if(e.name==='AbortError'){$('said').textContent='다시 공유하거나 링크를 복사해 보내세요.';return}}
   try{await navigator.clipboard.writeText(url);if(!signal.aborted&&url===shared)$('said').textContent='링크를 복사했어요. 카카오톡에 붙여넣으세요.'}
   catch{if(signal.aborted||url!==shared||mode!=='done')return;$('said').textContent='아래 주소를 길게 눌러 복사한 뒤 대화방에 붙여넣으세요.';$('link').hidden=false;$('link').select();fit()}
 }finally{button.disabled=false}
};
$('mute').onclick=()=>sound.toggle();sound.changed=()=>{app.classList.toggle('singing',sound.playing);$('mute').setAttribute('aria-label',sound.playing?'노래 끄기':'노래 켜기')};sound.changed();
const list=a=>room.items.includes(a)?room.items:room.marks.includes(a)?room.marks:room.paths;
function refresh(a,objects=false){selection=a;stage.paint(room,a);if(objects)stage.objects();save();
 const changed=$('tool').classList.contains('on')!==!!a;$('tool').classList.toggle('on',!!a);if(changed)queueFit();app.classList.toggle('holding',!!a);
 if(a){$('name').textContent=(list(a)===room.items?goods:list(a)===room.paths?lines:patterns)[a[0]];$('big').textContent=Math.round(scale(a[4])*100)+'%';$('less').disabled=!a[4];$('more').disabled=a[4]===8;
 Array.from($('hues').children).forEach((b,i)=>b.setAttribute('aria-pressed',a[3]===(room.items.includes(a)?i+1:i)))}
 $('left').textContent={tree:`자수 ${room.marks.length}/60 · 줄 ${room.paths.length}/24`,fire:`등불 ${room.lights}/6`,yard:`소품 ${room.items.length}/20`,sky:skies[room.sky],sets:'추천 세트'}[zone];
 $('tip').textContent=line>=0?'비단을 톡 눌러 두르거나, 끌어서 그리세요':{tree:'장식을 눌러 달고, 끌어서 옮기세요',fire:'등불을 하나씩 밝혀 보세요',yard:'소품을 놓고 자리를 옮겨 보세요',sky:'마음에 드는 하늘을 골라 보세요',sets:'한 번에 꾸미고, 내 취향대로 바꿔 보세요'}[zone];
 $('restore').hidden=zone!=='sets'||!undo;
 if(zone==='sets')editions.forEach(({name,id},i)=>{
   const same=JSON.stringify(tidyRoom(room))===JSON.stringify(edition(id));
   $('sets').children[i].setAttribute('aria-pressed',same);if(same)$('left').textContent=name+' · '+wishes[id][0];
 });
 for(let [id,i] of [['silk',room.silk],['sky',room.sky]])Array.from($(id).children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 root.querySelectorAll('[data-stitch]').forEach((b,i)=>b.setAttribute('aria-pressed',line===i));$('fire').firstChild.disabled=room.lights>=6;$('fire').lastChild.disabled=!room.lights
}
function tab(id){zone=id;line=-1;root.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.for===id));
 for(let l of root.querySelectorAll('.shelf'))l.classList.toggle('on',l.id===zone);$('silk').hidden=zone!=='tree';stage.zone(id);refresh(null,true);fit()}
function add(kind,i,hit){line=-1;const obj=kind==='items',l=room[kind];if(l.length>=(obj?20:60)){$('tip').textContent='먼저 장식을 하나 빼 주세요';return}
 const angle=stage.angle+(l.length%2?1:-1)*Math.ceil(l.length%5/2)*.48;
 let pos=obj?[128+Math.round(99*Math.sin(angle+.5)),128+Math.round(99*Math.cos(angle+.5))]:hit?.uv??[Math.round((angle/TAU+1.5)%1*255),[95,116,71][Math.floor(l.length/5)%3]];
 const a=[i,...pos,0,(obj?4:i===0?6:4),0];l.push(a);if(obj&&hit?.p)moveTo(a,hit);refresh(a,obj)
}
function control(parent,label,fn,c){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;if(c)b.append(c.canvas);if(!['hues','silk'].includes(parent))b.append(label);$(parent).append(b);return b}
function icon(code,i){const g=tile(144);g.fillStyle=code==='sky'?['#ffb369','#18365a','#391d41'][i]:code==='mark'?'#842431':'#ebd9bc';g.fillRect(0,0,144,144);g.translate(72,72);
 if(code==='mark')stitch(g,i,'#ffe5a4');else if(code==='goods'){
 stage.thumbnail(g,i)
 }else if(code==='silk'){g.lineWidth=i===2?13:8;g.strokeStyle=['#be7823','#ae1a4c','#085c58'][i];g.beginPath();g.moveTo(-52,10);g.bezierCurveTo(-10,-70,10,70,52,-10);if(i===2)g.setLineDash([9,6]);g.stroke()}
 else if(code==='sky'){if(i===2){g.strokeStyle='#ffd774';g.lineWidth=3;for(let j=0;j<20;j++){g.rotate(Math.PI/10);g.strokeRect(0,12,1,28+j%3*5)}}else stitch(g,10+i,'#ffefb1')}
 else{g.fillStyle=i?'#775155':'#c92c1b';g.fillRect(-31,-44,62,88);g.fillStyle='#402025';for(let y of [-49,39])g.fillRect(-24,y,48,10);g.fillStyle='#fff1b8';g.fillRect(-14,-3,28,6);if(!i)g.fillRect(-3,-14,6,28)}return g}
function dragButton(b,kind,i){let src;b.onpointerdown=e=>{src=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)};b.onpointercancel=()=>src=null;
 b.onpointerup=e=>{if(!src||Math.hypot(src[0]-e.clientX,src[1]-e.clientY)<12)return;src=null;if(e.clientX<box.w&&e.clientY<box.h){add(kind,i,stage.point(e.clientX,e.clientY));b.dataset.drag='1';setTimeout(()=>delete b.dataset.drag,350)}}}
function tools(){
 editions.forEach(({name,id,silk:color})=>{
   const g=tile(144);g.translate(72,72);g.scale(1.36,1.36);stitch(g,id,'#ffe0a2');
   const button=control('sets',name,()=>{
     undo??=tidyRoom(room);setRoom(edition(id));stage.load(room,'dress');refresh(null);sound.bloom(id);
   },g);
   button.style.setProperty('--fabric',silk[color]);button.setAttribute('aria-label',name+' · '+wishes[id][0]+' 세트 적용');
 });
 $('restore').onclick=()=>{if(undo){setRoom(undo);undo=null;stage.load(room,'dress');refresh(null)}};
 root.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.for));
 silk.forEach((c,i)=>control('silk',fabrics[i],()=>{room.silk=i;refresh(null,true)}).style.setProperty('--silk',c));
 thread.forEach((c,i)=>{const b=control('hues',['금색','미색','산호색','민트','다홍','하늘색','자주','남색'][i],()=>{if(selection){const obj=room.items.includes(selection);selection[3]=obj?(selection[3]===i+1?0:i+1):i;refresh(selection,obj)}});const dot=document.createElement('i');dot.style.backgroundColor=c;b.append(dot)});
 for(const [names,tab,kind] of [[patterns,'tree','marks'],[goods,'yard','items']])names.forEach((n,i)=>{let b=control(tab,n,()=>{if(!b.dataset.drag)add(kind,i)},icon(tab==='tree'?'mark':'goods',i));dragButton(b,kind,i)});
 const tree=$('tree');tree.insertBefore(tree.children[patterns.indexOf('양')],tree.children[1]);
 lines.forEach((n,i)=>{const b=control('tree',n,()=>{line=line===i?-1:i;refresh(null,true)},icon('silk',i));b.dataset.stitch=i});
 for(const b of tree.querySelectorAll('[data-stitch]'))tree.insertBefore(b,tree.children[+b.dataset.stitch+2]);
 ['등불 켜기','하나 끄기'].forEach((n,i)=>control('fire',n,()=>{room.lights=clamp(room.lights+(i?-1:1),0,6);refresh(null)},icon('lamp',i)));
 skies.forEach((name,i)=>control('sky',name,()=>{room.sky=i;refresh(null)},icon('sky',i)));
 for(let [id,d] of [['more',1],['less',-1],['turn',0],['drop',0]])$(id).onclick=()=>{let a=selection;if(!a)return;const l=list(a);if(d)a[4]=clamp(a[4]+d,0,8);else if(id==='turn')a[5]=(a[5]+1)%16;else{l.splice(l.indexOf(a),1);a=null}refresh(a,l===room.items)};
 $('confirm').onclick=()=>refresh(null,true);
 $('west').onclick=()=>stage.move(-Math.PI/4);$('east').onclick=()=>stage.move(Math.PI/4)
}
const delta=(u,v)=>(u-v+384)%256-128;
function pick(hit){if(hit.item)return hit.item;if(!hit.uv)return null;let [u,v]=hit.uv;
 return room.marks.slice().reverse().find(a=>Math.hypot(delta(u,a[1])*1.64,v-a[2])<(a[0]===0?31:21)*scale(a[4]))||room.paths.slice().reverse().find(a=>{
 const t=a[5]*TAU/16,c=Math.cos(t),s=Math.sin(t),ratio=2*255/256;
 let x0,y0;for(let j=6;j<a.length;j+=2){
 const dx=(a[j]-128)*ratio,dy=a[j+1]-128,x=dx*c+dy*s,y=dy*c-dx*s;
 if(j>6){const X=x-x0,Y=y-y0,U=delta(u,a[1]+x0/ratio)*ratio,V=v-a[2]-y0;
 const f=Math.min(1,Math.max(0,(U*X+V*Y)/(X*X+Y*Y||1)));
 if(Math.hypot(U-f*X,V-f*Y)<9)return true}x0=x;y0=y
 }})}
function moveTo(a,h){if(room.items.includes(a)){if(h.p){a[1]=clamp(h.p.x*59+128);a[2]=clamp(h.p.z*59+128)}}else if(h.uv){a[1]=h.uv[0];a[2]=h.uv[1]}}
function touch(el){let pts=new Map(),drag,dist=0,moved=false,multi=false;
 const gap=()=>{let [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 el.onpointerdown=e=>{if(!['dress','sealed'].includes(mode))return;const x=e.clientX,y=e.clientY;pts.set(e.pointerId,{x,y});el.setPointerCapture(e.pointerId);
 if(pts.size>1){dist=gap();moved=multi=true;return}multi=false;
 const hit=stage.point(x,y),a=mode==='dress'&&line===-1?pick(hit):null;moved=false;
 drag={x,y,a,offset:a&&a.length>6?[delta(a[1],hit.uv[0]),a[2]-hit.uv[1]]:null,path:mode==='dress'&&line>=0&&hit.uv?[line,...hit.uv,[0,4,3][line],4,0,128,128]:null};
 };
 el.onpointermove=e=>{if(!stage||!pts.has(e.pointerId)||!drag)return;const {clientX:x,clientY:y}=e;pts.set(e.pointerId,{x,y});if(pts.size>1){const next=gap();if(dist&&next)stage.magnify(next/dist);dist=next;return}
 if(multi)return;let dx=x-drag.x,dy=y-drag.y;if(!moved&&Math.hypot(dx,dy)<(mode==='sealed'?10:6))return;moved=true;drag.x=x;drag.y=y;let a=drag.a,p=drag.path;
 if(a){$('tool').classList.add('away');const h=stage.point(x,y);if(drag.offset&&h.uv)h.uv=[(h.uv[0]+drag.offset[0]+256)%256,clamp(h.uv[1]+drag.offset[1],28,164)];moveTo(a,h);if(room.items.includes(a))stage.objects();else stage.paint(room,a)}
 else if(p){const h=stage.point(x,y);if(h.uv&&p.length<166){let u=128+delta(h.uv[0],p[1]),v=clamp(h.uv[1]-p[2]+128);if(Math.hypot(u-p.at(-2),v-p.at(-1))>1){p.push(u,v);stage.paint({...room,paths:[...room.paths,p]},null)}}}
 else stage.move(-dx*.009,dy*.004)
 };
 el.onpointerup=el.onpointercancel=e=>{pts.delete(e.pointerId);$('tool').classList.remove('away');if(!drag||!stage)return;
 if(pts.size)return;
 if(!multi&&e.type==='pointerup'){
 if(mode==='sealed'){if(!moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<10)open()}
 else if(mode==='dress'){
 let p=drag.path;if(p){if(!moved){p.splice(6);for(let i=0;i<=255;i+=15)p.push(i,128)}
 if(p.length>=10&&room.paths.length<24&&room.paths.reduce((s,a)=>s+a.length,0)+p.length<=1344){room.paths.push(p);line=-1;refresh(p)}else{refresh(null);$('tip').textContent='줄을 더 그리려면 기존 줄을 빼 주세요'}}
 else refresh(drag.a||null,true)
 }}else if(mode==='dress')refresh(null,true);drag=null
 };
 el.onwheel=e=>{if(mode==='dress'||mode==='sealed'){e.preventDefault();stage.magnify(Math.exp(-e.deltaY*.001))}}
}
$('hit').onclick=e=>{if((!e.detail||!stage)&&mode==='sealed')open()};
function fallback(){
 stage?.stop();stage=null;flat=true;app.classList.add('flat');app.classList.remove('ready');app.classList.add('flat');$('stage').replaceChildren();
 $('start').hidden=$('redo').hidden=true;
 if(!$('simple')){
   const row=document.createElement('div');row.id='simple';
   for(const [label,options,set] of [['비단',fabrics,i=>room.silk=i],['자수',['없음',...patterns],i=>room.marks=i?[[i-1,128,95,room.marks[0]?.[3]||0,6,0]]:[]],['실',['금색','미색','산호','민트','다홍','하늘','자주','남색'],i=>{if(room.marks[0])room.marks[0][3]=i}]]){
     const menu=document.createElement('select');menu.setAttribute('aria-label',label);
     options.forEach((v,i)=>menu.add(new Option(label+' · '+v,i)));
     menu.onchange=()=>{set(+menu.value);save();display()};row.append(menu);
   }
   $('bless').after(row);
 }

 if(mode==='sealed')open();else if(mode==='read'){if(!$('skip').hidden)$('skip').click();else cancelReveal?.()}
 else if(mode==='dress')go('write');else{display();fit()}
}
function upgrade(){
 try{
   stage=(scene||window.PouchStudio.scene)($('stage'),calm,host?.renderer);
   touch($('stage'));touch($('hit'));stage.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true,signal});
   if(mode==='read'){stage.load(got.room,'sealed');stage.finish();$('again').hidden=false;fit()}
   else if(!host&&mode==='write'&&history.state?.id==='dress'){
     show('dress');$('tip').textContent='모아 온 복을 자유롭게 꾸며 보세요';
   }else{display();fit()}
   $('stage').classList.add('on');app.classList.add('ready');$('start').disabled=false;$('redo').hidden=false;
 }catch{fallback()}
}
$('start').disabled=true;$('redo').hidden=true;
$('wait').classList.add('off');
if(host){
 $('mute').hidden=true;$('wearMade').hidden=false;
 $('wearMade').onclick=()=>{if(mode==='done'){save();host.wear(ornament(room))}};
 $('reuse').hidden=true;
 function restore(s){
   if(!s||s.id==='home')return show('home');
   if(!store.load(s.slot)){show('home');intro.textContent='이 탭에서 초안을 찾지 못했어요. 새 선물을 만들 수 있어요.';return}
   if(slot!==s.slot)loadSlot(s.slot);
   if(s.id==='preview'){show('done');if(mode==='done')sealed(decode(shared.split('#')[1]),true)}
   else show(['dress','write','done'].includes(s.id)?s.id:'home');
 }
 const api={state,restore,back(){
   if(!$('suggestions').hidden){$('cancelPhrase').click();return true}
   if(mode==='dress'&&(selection||line>=0)){line=-1;refresh(null,true);return true}
   if(preview==='demo'&&['read','sealed'].includes(mode)){show('home');return true}
   return false;
 },offer(){return mode!=='home'&&save()&&store.offer(slot)},dispose(){
   if(signal.aborted)return;lifetime.abort();ro?.disconnect();cancelAnimationFrame(resizeId);cancelReveal?.();imprint();stage?.stop();stage=null;
 }};
 try{
   show('home');
   if(navigator.connection?.saveData)fallback();else upgrade();
   if(host.initial)restore(host.initial);
   else if(host.preset||!store.entries().length){
     loadSlot(newSlot());setRoom(edition(host.preset||5));save();show(stage?'dress':'write');
   }
   return api;
 }catch(err){api.dispose();throw err}
}
route();
if(navigator.webdriver&&['127.0.0.1','localhost'].includes(location.hostname))window.card={get stage(){return stage},get screen(){return mode},get draft(){return draft()},sound,decode,encode};
// Independent classic bundle: a blocked, corrupt or very slow GPU module cannot block opening a letter.
const script=document.createElement('script');script.src=STUDIO;script.async=true;script.onload=upgrade;script.onerror=fallback;
if(!window.WebGL2RenderingContext||navigator.connection?.saveData)fallback();else document.head.append(script);
}
