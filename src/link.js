import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate';
import { tidyRoom } from './plan.js';

export const MAX = { name: 12, text: 200 };
const seg = globalThis.Intl?.Segmenter && new Intl.Segmenter('ko', { granularity: 'grapheme' });
export const chars = s => seg ? Array.from(seg.segment(s), x => x.segment) : Array.from(s);
const clean = s => String(s ?? '').normalize('NFC').replace(/\r\n?|[\u2028\u2029]/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, ' ');
const cut = (s, max) => { let out = '', n = 0; for (const c of chars(s)) { if (++n > max || out.length + c.length > max * 5) break; out += c; } return out; };
/** 한 줄짜리 이름 */
export const tidy = s => cut(clean(s).replace(/\s+/g, ' ').trim(), MAX.name).trim();
/** 메시지. 줄바꿈은 살리되 열 줄까지, 빈 줄은 하나까지만 */
export const letter = s => { let n = 0; return cut(clean(s).replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().replace(/\n/g, () => ++n > 9 ? ' ' : '\n'), MAX.text).trim(); };

const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const sum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1296; return h.toString(36).padStart(2, '0'); };

// No wishes: original v1 bytes. Version 2 inserts a counted, ordered list before the decorations. Keep the message entirely in the fragment. Bound both the raw and inflated sizes.
export function encode({to,from,text,room}){
 const r=tidyRoom(room), note=strToU8([tidy(to),tidy(from),letter(text)].join('\n'));
 const raw=Uint8Array.from([r.wishes?2:1,r.silk,r.sky,r.lights,...(r.wishes?[r.wishes.length,...r.wishes]:[]),...[r.marks,r.items,r.paths].flatMap(l=>[l.length,...l.flatMap(a=>[a.length,...a])]),...note]);
 const zipped=deflateSync(raw,{level:9}), body='b'+b64(zipped);return body+sum(body);
}
export function decode(hash){try{
 const h=hash.replace(/^#/,''),body=h.slice(0,-2);if(h.length>9000||!/^b[\w-]+$/.test(body)||sum(body)!==h.slice(-2))return null;
 const raw=inflateSync(un64(body.slice(1)),{out:new Uint8Array(7000)});if(raw.length>=7000||![1,2].includes(raw[0]))return null;
 let i=4,wishes;
 if(raw[0]===2){const n=raw[i++];if(!n||n>3||i+n+3>raw.length)return null;wishes=Array.from(raw.subarray(i,i+n));i+=n}
 const many=()=>Array.from({length:raw[i++]},()=>{const n=raw[i++];if(i+n>raw.length)throw Error();return Array.from(raw.subarray(i,i+=n))});
 const room=tidyRoom({wishes,silk:raw[1],sky:raw[2],lights:raw[3],marks:many(),items:many(),paths:many()});
 const [to,from,...lines]=strFromU8(raw.subarray(i)).split('\n'),text=letter(lines.join('\n'));return text?{to:tidy(to),from:tidy(from),text,room}:null;
}catch{return null}}
