import {wishes} from './plan.js';
import {tile,stitch,circle} from './art.js';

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

export function wishBadges($,ids=[]){
 $('wishes').replaceChildren();$('wishes').hidden=!ids.length;
 for(const id of ids){const mark=document.createElement('span');mark.append(badge(id),wishes[id][0]);$('wishes').append(mark)}
}
