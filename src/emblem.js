// Single authority for the tiny, deliberately lossy Homigot representation.
import {fabrics,patterns} from './plan.js';
import {miniature} from './keepsake.js';
export {silk,thread,patterns} from './plan.js';
export {stitch} from './art.js';
const colors=['금색','미색','산호색','민트','다홍','하늘색','자주','남색'];
export function representative({marks,wishes}){
 const weight=m=>m[4]+(m[0]===wishes?.[0]?3:0)-Math.abs(m[1]-128)/16;
 return marks.reduce((best,m)=>!best||weight(m)>weight(best)?m:best,null);
}
export function ornament({silk,marks,wishes}){
 const m=representative({marks,wishes});
 return m?1+((silk*21+m[0])*8+m[3]):1345+silk;
}
export function unpack(n){
 if(!Number.isInteger(n)||n<1||n>1352)return null;
 return n>=1345?{silk:n-1345,mark:21,tint:0}:{silk:Math.floor((n-1)/168),mark:Math.floor((n-1)/8)%21,tint:(n-1)%8};
}
export function handoff(n){
 const {silk,mark,tint}=unpack(n);
 return `#h1.${silk}${mark.toString(36)}${tint}z`;
}
export function readHandoff(hash){
 if(typeof hash!=='string'||hash.length!==8||!/^#h1\.[0-7](?:[0-9a-k][0-7]|l0)z$/.test(hash))return 0;
 const silk=Number(hash[4]);
 return hash[5]==='l'?1345+silk:1+(silk*21+parseInt(hash[5],36))*8+Number(hash[6]);
}
export function swatch(canvas,n){
 const {silk,mark,tint}=unpack(n);
 canvas.width=canvas.height=640;
 miniature(canvas,{silk,marks:mark===21?[]:[[mark,128,95,tint,7,0]]});
 return fabrics[silk]+' 비단 · '+(mark===21?'자수 없음':patterns[mark]+' 자수 하나 · '+colors[tint]+' 실');
}
