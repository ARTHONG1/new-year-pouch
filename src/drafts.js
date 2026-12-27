import {tidyRoom} from './plan.js';

// One tab only. Neither the index nor a route contains the writer's name or message.
const tab=new Map(),temporary=new Map(),old='new-year-pouch:v1',pass='pkit:handoff:1';
const valid=id=>typeof id==='string'&&/^:[a-z0-9-]{1,44}$/.test(id);
const current=id=>valid(id)&&id.startsWith(':n-');
export const newSlot=()=>':n-'+Array.from(crypto.getRandomValues(new Uint32Array(3)),x=>x.toString(36)).join('-');
function get(k){try{return tab.get(k)??sessionStorage.getItem(k)}catch{return tab.get(k)}}
function put(k,v){tab.set(k,v);try{sessionStorage.setItem(k,v);return true}catch{return false}}
function drop(k){tab.delete(k);try{sessionStorage.removeItem(k)}catch{}}
function json(k){try{return JSON.parse(get(k))}catch{return null}}
function read(k,legacy=false){
 const raw=get(k);
 if(!raw||raw.length>65536||new TextEncoder().encode(raw).length>65536)return;
 let v;try{v=JSON.parse(raw)}catch{return}
 if(!v||!Array.isArray(v.text)||v.text.length!==3||!v.text.every((x,i)=>typeof x==='string'&&x.length<=(i===2?4000:240)))return;
 if(!legacy){
   if(v.schema!==1||!['p','h'].includes(v.kind)||!k.startsWith('pkit:1:'+v.kind+':n-')||!Number.isSafeInteger(v.revision)||v.revision<1||!Number.isSafeInteger(v.editedAt)||v.editedAt>Date.now()+60000)return;
   if(Date.now()-v.editedAt>86400000){drop(k);return}
 }
 try{return {...v,room:tidyRoom(v.room),undo:v.undo?tidyRoom(v.undo):null}}catch{}
}
export function drafts(embedded){
 const base='pkit:1:'+(embedded?'h':'p'),index=base+':list';
 const list=k=>{const a=json(k);return Array.isArray(a)?a.slice(0,32):[]};
 const entries=()=>[...new Set([temporary.get(base),...list(index).filter(current),...embedded?[]:[get(old+':latest'),...list(old+':manual'),''].filter(i=>i===''||valid(i)&&!current(i))])].filter(id=>load(id));
 function load(id){if(current(id))return read(base+id);if(!embedded&&(id===''||valid(id)))return read(old+id,true)}
 function save(id,value){
   if(!current(id))return false;
   const ids=list(index).filter(i=>current(i)&&i!==id&&load(i));
   const v={...value,schema:1,kind:embedded?'h':'p',revision:(load(id)?.revision||0)+1,editedAt:Date.now()};
   const data=JSON.stringify(v);
   if(!v.text.every((t,i)=>t.length<=(i===2?4000:240))||new TextEncoder().encode(data).length>65536)return false;
   if(ids.length>=10){
     // Keep one overflow draft across editor remounts without evicting a saved letter.
     const last=temporary.get(base);if(last&&last!==id)tab.delete(base+last);
     temporary.set(base,id);tab.set(base+id,data);return false;
   }
   if(temporary.get(base)===id)temporary.delete(base);
   const stored=put(base+id,data),order=JSON.stringify([id,...ids]);
   if(!stored){tab.set(index,order);return false}
   return put(index,order);
 }
 function remove(id){if(current(id)){if(temporary.get(base)===id)temporary.delete(base);drop(base+id);put(index,JSON.stringify(list(index).filter(i=>i!==id)))}}
 // Only after an explicit hand-off and only across paths of the same origin.
 function offer(id){
   if(!embedded||!current(id))return false;
   const v=load(id);if(!v)return false;
   try{if(sessionStorage.getItem(base+id)!==get(base+id))return false;
     sessionStorage.setItem(pass,JSON.stringify({source:'h',slotId:id,revision:v.revision,expiresAt:Date.now()+300000}));return true
   }catch{return false}
 }
 function incoming(){
   if(embedded)return;
   const m=json(pass);if(!m)return;
   if(m.source==='h'&&current(m.slotId)&&Number.isSafeInteger(m.expiresAt)&&m.expiresAt>=Date.now()&&m.expiresAt<=Date.now()+300000){
     const v=read('pkit:1:h'+m.slotId);if(v&&v.revision===m.revision)return v;
   }
   drop(pass);
 }
 return {entries,load,save,remove,current,offer,incoming,decline:()=>drop(pass)};
}
