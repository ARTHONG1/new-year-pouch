import {edition,tidyRoom} from './plan.js';

// Never serialize a card, freehand path or URL here. Send one emblem and ordered blessings.
export function departure({silk,marks,wishes}) {
 const primary=wishes?.[0];
 const weight=m=>m[4] + (m[0]===primary?3:0) - Math.abs(m[1]-128)/16;
 const [mark,,,tint]=marks.reduce((best,m)=>!best||weight(m)>weight(best)?m:best,null)||[0,0,0,0];
 const signs=(wishes?.length?wishes:[5]).map(id=>({2:'h',5:'p',10:'s'})[id]).join('');
 return `#v1.${silk}${mark.toString(36)}${tint}${signs}z`;
}
// Seven village boons in collection order. Each earns one independently editable stitch.
const tokens=[2,5,1,10,7,19,3], kinds=[2,5,5,10,5,10,2];
export function fromVillage(hash){
 if(!/^#p1\.[0-7][0-9a-f][0-3]z$/.test(hash))return null;
 const mask=parseInt(hash.slice(4,6),16), accent=Number(hash[6]);
 if(mask & (mask+1))return null; // only the eight collection milestones exist
 const count=kinds.filter((_,i)=>mask>>i&1).length;
 const wishes=[...new Set([accent&2?10:0,accent&1?5:0,...kinds.slice(0,count)].filter(Boolean))];
 const r=edition(wishes[0]||5);
 if(wishes.length)r.wishes=wishes;
 if(accent&1){ // One plum vase for the wish tree; never import the actual wish.
   r.items=r.items.filter(item=>item[0]!==13);
   r.items.unshift([13,18,147,0,3,1]);
 }
 if(accent&2)r.sky=0;
 if(count){
   r.lights=Math.min(6,count+1);
   r.marks=[[0,128,104,0,7,0],[20,0,94,0,7,0]];
   tokens.forEach((k,i)=>{if(mask>>i&1){const a=i*Math.PI*2/7;
     r.marks.push([k,128+Math.round(39*Math.sin(a)),102+Math.round(31*Math.cos(a)),[1,2,0,0,2,0,3][i],3,0]);
   }});
   if(count===7){r.silk=6;r.sky=accent&2?0:2}
 }
 return tidyRoom(r);
}
