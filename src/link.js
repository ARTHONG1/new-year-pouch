import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate';
import { compact, expand } from './compact.js';
import { tidyRoom } from './plan.js';

export const MAX = { name: 12, text: 200 };
const seg = globalThis.Intl?.Segmenter && new Intl.Segmenter('ko', { granularity: 'grapheme' });
export const chars = s => seg ? Array.from(seg.segment(s), x => x.segment) : Array.from(s);
const clean = s => String(s ?? '').normalize('NFC').replace(/\r\n?|[\u2028\u2029]/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, ' ');
// Never slice a composed character or re-count a sender's graphemes on another OS.
export const tidy = s => clean(s).replace(/\s+/g, ' ').trim();
export const letter = s => clean(s).trim();
const visible = s => s.replace(/[\s\u200b-\u200f\u2060\ufeff\ufe00-\ufe0f]/g,'');
export function problem({to,from,text}){
 if(text.length>4000||to.length>240||from.length>240)return '복합 문자나 기호를 조금 줄여 주세요.';
 if(chars(text).length>MAX.text)return '200자까지 써 주세요';
 if([to,from].some(v=>chars(v).length>MAX.name))return '이름은 12자까지';
 if(!visible(text))return '편지를 써 주세요';
 return '';
}
const LIMIT=16384;
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const sum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1296; return h.toString(36).padStart(2, '0'); };

// The custom representation is exactly the old v1/v2 room, including order.
function decoration(r){
 return Uint8Array.from([r.wishes?2:1,r.silk,r.sky,r.lights,...(r.wishes?[r.wishes.length,...r.wishes]:[]),
  ...[r.marks,r.items,r.paths].flatMap(l=>[l.length,...l.flatMap(a=>[a.length,...a])])]);
}
function readRoom(raw,start=0){
 let i=start;
 const byte=()=>{if(i>=raw.length)throw Error('truncated');return raw[i++]};
 const take=n=>{if(i+n>raw.length)throw Error('length');return Array.from(raw.subarray(i,i+=n))};
 const version=byte(),silk=byte(),sky=byte(),lights=byte();let wishes;
 if(version===2){const n=byte();if(!n||n>3)throw Error('wishes');wishes=take(n)}
 else if(version!==1)throw Error('version');
 const many=max=>{const length=byte();if(length>max)throw Error('count');return Array.from({length},()=>take(byte()))};
 return {room:tidyRoom({wishes,silk,sky,lights,marks:many(60),items:many(20),paths:many(24)}),next:i};
}
const zip=raw=>deflateSync(raw,{level:9});
const frame=(prefix,bytes)=>{const body=prefix+b64(bytes);return body+sum(body)};
// Only a fully verified round trip may win. A tie keeps the older format.
export function candidates({to,from,text,room}){
 const fields={to:tidy(to),from:tidy(from),text:letter(text)};
 const warning=problem(fields);if(warning)throw RangeError(warning);
 const r=tidyRoom(room),decor=decoration(r),note=strToU8(Object.values(fields).join('\n'));
 const legacy=Uint8Array.from([...decor,...note]),small=compact(fields,decor,b64);
 const options=[];
 if(legacy.length<LIMIT)options.push(frame('b',zip(legacy)));
 if(small.length<LIMIT)options.push(frame('b.r',small),frame('b.z',zip(small)));
 const expected=JSON.stringify(r);
 return options.filter(code=>{
  const copy=decode(code);
  return copy&&copy.to===fields.to&&copy.from===fields.from&&copy.text===fields.text&&JSON.stringify(copy.room)===expected;
 });
}
export function encode(data){
 const best=candidates(data).reduce((a,b)=>!a||b.length<a.length?b:a,null);
 if(!best)throw RangeError('주소가 너무 길거나 일부 문자를 읽을 수 없어요. 장식이나 글을 확인해 주세요.');
 return best;
}
export function decode(hash){try{
 const h=hash.replace(/^#/,''),body=h.slice(0,-2);
 if(h.length>9000||!/^b(?:\.[rz])?[\w-]+$/.test(body)||sum(body)!==h.slice(-2))return null;
 const modern=body[1]==='.',payload=body.slice(modern?3:1),bytes=un64(payload);
 if(b64(bytes)!==payload)return null;
 const raw=modern&&body[2]==='r'?bytes:inflateSync(bytes,{out:new Uint8Array(LIMIT)});
 if(raw.length>=LIMIT)return null;
 let data;
 if(modern)data=expand(raw,un64,readRoom);
 else {
  const {room,next}=readRoom(raw),[to,from,...lines]=strFromU8(raw.subarray(next)).split('\n');
  if(from===undefined||!lines.length)return null;
  data={to,from,text:lines.join('\n'),room};
 }
 const {to,from,room}=data,text=letter(data.text);
 return visible(text)&&text.length<=4000&&to.length<=240&&from.length<=240?{to:tidy(to),from:tidy(from),text,room}:null;
}catch{return null}}
