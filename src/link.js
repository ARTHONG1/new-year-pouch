import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate';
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

// No wishes: original v1 bytes. Version 2 inserts a counted, ordered list before the decorations. Keep the message entirely in the fragment. Bound both the raw and inflated sizes.
export function encode({to,from,text,room}){
 const fields={to:tidy(to),from:tidy(from),text:letter(text)};
 const warning=problem(fields);if(warning)throw RangeError(warning);
 const r=tidyRoom(room),note=strToU8(Object.values(fields).join('\n'));
 const raw=Uint8Array.from([r.wishes?2:1,r.silk,r.sky,r.lights,...(r.wishes?[r.wishes.length,...r.wishes]:[]),...[r.marks,r.items,r.paths].flatMap(l=>[l.length,...l.flatMap(a=>[a.length,...a])]),...note]);
 if(raw.length>=LIMIT)throw RangeError('장식이나 글을 조금 줄여 주세요.');
 const zipped=deflateSync(raw,{level:9}), body='b'+b64(zipped);
 if(body.length+2>9000)throw RangeError('주소가 너무 길어요. 장식이나 글을 조금 줄여 주세요.');
 return body+sum(body);
}
export function decode(hash){try{
 const h=hash.replace(/^#/,''),body=h.slice(0,-2);if(h.length>9000||!/^b[\w-]+$/.test(body)||sum(body)!==h.slice(-2))return null;
 const raw=inflateSync(un64(body.slice(1)),{out:new Uint8Array(LIMIT)});if(raw.length>=LIMIT||![1,2].includes(raw[0]))return null;
 let i=4,wishes;
 if(raw[0]===2){const n=raw[i++];if(!n||n>3||i+n+3>raw.length)return null;wishes=Array.from(raw.subarray(i,i+n));i+=n}
 const many=()=>Array.from({length:raw[i++]},()=>{const n=raw[i++];if(i+n>raw.length)throw Error();return Array.from(raw.subarray(i,i+=n))});
 const room=tidyRoom({wishes,silk:raw[1],sky:raw[2],lights:raw[3],marks:many(),items:many(),paths:many()});
 const [to,from,...lines]=strFromU8(raw.subarray(i)).split('\n'),text=letter(lines.join('\n'));return visible(text)&&text.length<=4000&&to.length<=240&&from.length<=240?{to:tidy(to),from:tidy(from),text,room}:null;
}catch{return null}}
