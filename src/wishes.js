import {wishes} from './plan.js';
import {tile,stitch,circle} from './art.js';
import {landscape} from './dawn.js';

function badge(id){
 const g=tile(128);g.translate(64,64);circle(g,0,0,63,'#86291c');g.lineWidth=2;g.strokeStyle='#eac172';circle(g,0,0,56);
 stitch(g,id,'#ffedbb');g.canvas.setAttribute('aria-hidden','true');return g.canvas;
}
export function chooser(room,changed,$){
 const buttons=[2,5,10].map(id=>{
   const button=document.createElement('button');button.type='button';button.dataset.wish=id;
   button.append(badge(id),wishes[id][0],document.createElement('small'));
   button.onclick=()=>{
     const list=room.wishes||[];
     const ids=list.includes(id)?list.filter(i=>i!==id):[...list,id];
     if(ids.length)room.wishes=ids;else delete room.wishes;
     update();changed();
   };
   $('choices').append(button);return button;
 });
 function update(){
   const ids=room.wishes||[];
   for(const b of buttons){
     const id=+b.dataset.wish,pos=ids.indexOf(id);
     b.setAttribute('aria-pressed',pos>=0);b.lastChild.textContent=pos<0?'＋':pos+1;
     b.setAttribute('aria-label',wishes[id].join(' · ')+(pos===0?' · 대표 복':pos>0?' · '+(pos+1)+'번째':''));
   }
   $('sceneName').textContent=ids.length?`처음 보일 장면: ${wishes[ids[0]][1]}`:'편지가 바로 열려요';
 }
 update();return update;
}
// A postcard has no access to the message, URL or either name.
function postcard(ids){
 const g=tile(1080,1440),scene=landscape(g.canvas);scene.resize(1080,1440,true);scene.frame(4.18,ids[0],[540,700],true);
 g.strokeStyle='#ffe5a8';g.lineWidth=3;g.strokeRect(38,38,1004,1364);g.lineWidth=1;g.strokeRect(47,47,986,1346);
 g.fillStyle='#fff0c6';g.textAlign='center';g.font='36px "Gowun Batang",serif';g.fillText('2027　·　정미년',540,173);
 g.font='bold 73px "Gowun Batang",serif';g.fillText('새해 복 많이 받으세요',540,1078);
 g.font='39px "Gowun Batang",serif';
 ids.forEach((id,i)=>{const x=540+(i-(ids.length-1)/2)*222;g.drawImage(badge(id),x-54,1154,108,108);g.fillText(wishes[id][0],x,1321)});
 return g.canvas;
}
export function printer($){
let clearPrint;
return function imprint(ids=[]){
 clearPrint?.();clearPrint=null;
 const img=$('print'),keep=$('keep'),send=$('sendPrint'),status=$('privacy');
 $('wishes').replaceChildren();$('souvenir').hidden=$('wishes').hidden=!ids.length;
 for(const id of ids){const mark=document.createElement('span');mark.append(badge(id),wishes[id][0]);$('wishes').append(mark)}
 if(!ids.length)return;
 let active=true,url,file;
 const fonts=Promise.all([
   document.fonts?.load?.('36px "Gowun Batang"','2027　·　정미년건강행복도전'),
   document.fonts?.load?.('bold 73px "Gowun Batang"','새해 복 많이 받으세요')
 ]).catch(()=>{});
 const name='2027-첫빛-'+wishes[ids[0]][0]+'.png';
 const ready='저장되지 않으면 그림을 길게 눌러 보세요.';
 keep.textContent='첫빛 그림 저장';status.textContent='첫빛 그림에는 이름과 편지가 없어요. 글을 담으려면 ‘편지 이미지 저장’을 눌러 주세요.';
 clearPrint=()=>{
   active=false;keep.onclick=send.onclick=img.onload=img.onerror=null;keep.disabled=send.disabled=false;
   img.hidden=send.hidden=true;img.removeAttribute('src');if(url)URL.revokeObjectURL(url);
 };
 const display=()=>{
   img.hidden=false;status.textContent=ready;keep.textContent='그림 다시 저장';
   const link=document.createElement('a');link.href=url;link.download=name;
   if('download' in link){document.body.append(link);try{link.click()}catch{status.textContent=ready}finally{link.remove()}}
 };
 keep.onclick=async()=>{
   if(keep.disabled||!active)return;
   if(url){display();return}
   keep.disabled=true;keep.textContent='그림 만드는 중…';status.textContent='첫빛과 인장을 한 장에 담고 있어요.';
   let card;
   try{
     // Give the label a paint and the fonts a bounded chance on slow connections.
     let timeout;
     await Promise.race([fonts,new Promise(resolve=>{timeout=setTimeout(resolve,1500)})]);clearTimeout(timeout);
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     if(!active)return;card=postcard(ids);keep.textContent='PNG 준비 중…';
     const blob=await new Promise(resolve=>card.toBlob(resolve,'image/png'));
     if(!active)return;if(!blob?.size)throw Error('PNG');
     url=URL.createObjectURL(blob);
     img.onload=()=>{if(active)$('note').scrollTop=$('note').scrollHeight};
     img.onerror=()=>{if(active){status.textContent='그림을 표시할 수 없어요. 다시 저장해 주세요.';img.hidden=true;URL.revokeObjectURL(url);url=null;send.hidden=true}};
     img.src=url;
     try{file=new File([blob],name,{type:blob.type});send.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))}catch{send.hidden=true}
     display();
   }catch{if(active){keep.textContent='그림 다시 저장';status.textContent='그림을 만들지 못했어요. 다시 시도해 주세요.'}}
   finally{if(card)card.width=card.height=1;if(active)keep.disabled=false}
 };
 send.onclick=async()=>{
   if(!active||send.disabled||!file)return;send.disabled=true;
   try{await navigator.share({files:[file]})}catch(e){if(active&&e.name!=='AbortError')status.textContent='그림을 길게 눌러 저장하거나 공유해 주세요.'}
   finally{if(active)send.disabled=false}
 };
}
}
