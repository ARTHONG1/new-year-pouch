import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encode,decode,candidates} from '../src/link.js';
import {edition,blank,sample,editions} from '../src/plan.js';
import {deflateSync} from 'fflate';
const note={to:'',from:'새봄',text:'새해 복 많이 받으세요!\n🧧',room:edition(5)};
function round(data){
 const options=candidates(data),best=encode(data);
 assert(options.length);assert.equal(best,options.slice().sort((a,b)=>a.length-b.length)[0]);
 for(const code of options){
  assert.match(code,/^b(?:\.[rz])?[\w-]+$/);assert(code.length<=9000);
  assert.deepEqual(decode('#'+code),data);assert.equal(decode(code.slice(0,-1)+(code.endsWith('0')?'1':'0')),null);
 }
 return best;
}
test('fixed design ids are independent of future recommendations',()=>{
 const fixtures=['b.rUbfkBAoBIQoAAfnnte','b.rUrfkBAoBIQoAAfnngi','b.rU7fkBAoBIQoAAfnn5j'];
 for(const [i,id] of [5,2,10].entries())assert.equal(round({...note,room:edition(id)}),fixtures[i]);
 const a=editions[0].marks[0],x=a[1];try{a[1]++;assert.deepEqual(decode(fixtures[0]),note);assert.notEqual(round({...note,room:edition(5)}),fixtures[0])}finally{a[1]=x}
 for(const room of [blank(),sample(),...[2,5,10].map(id=>({...blank(),wishes:[id]}))])round({...note,room});
});
test('one changed byte, ordered wishes, personal drawing and dense room',()=>{
 for(const field of ['silk','sky','lights','marks','items','paths','wishes']){
  const room=edition(2);
  if(['marks','items'].includes(field))room[field][0][1]++;
  else if(field==='wishes')room.wishes=[10,2,5];
  else if(field==='paths')room.paths=[[1,255,1,7,8,15,251,10,252,211]];
  else room[field]++;
  round({...note,room});
  const raw=candidates({...note,room}).find(v=>v.startsWith('b.r'));assert.equal(Buffer.from(raw.slice(3,-2),'base64url')[0]&15,0);
 }
 const room={...edition(5),marks:Array(60).fill([0,1,2,3,4,5]),items:Array(20).fill([1,2,3,8,5,6]),paths:Array(24).fill([2,86,122,3,6,0,...Array.from({length:50},(_,i)=>i*5)])};
 round({...note,text:'👨‍👩‍👧‍👦'.repeat(200),room});assert.throws(()=>encode({...note,room:{...room,paths:[...room.paths,room.paths[0]]}}));
});
test('all Hangul syllables, graphemes, blank lines, punctuation and historic names',()=>{
 for(let i=0xac00;i<=0xd7a3;i+=200)round({...note,text:String.fromCharCode(...Array.from({length:Math.min(200,0xd7a4-i)},(_,j)=>i+j))});
 for(const text of ['가\n\n끝','👩🏽‍🚀'.repeat(200),'가\n'.repeat(99)+'끝!', '⛄ ☃️  새해에도 🧧\n🫶🏽 #+/ &?%. 😁 🇰🇷', '힣🐏'.repeat(100),'한'.repeat(200),'漢字  Καλή χρονιά! Æ ḗ 2027'])round({...note,to:'옛 친구',text});
 for(const text of ['', '가'.repeat(201),'👨‍👩‍👧‍👦'.repeat(201),'\u200b'])assert.throws(()=>encode({...note,text}));
});
test('legacy ties, raw, zipped, and large invalid raw fallback',()=>{
 const options=candidates(note);assert.equal(options.length,3);assert.equal(round(note),options[1]);
 assert.match(round({...note,text:'행복'.repeat(100)}),/^b\.z/);
 const tiny={room:{...edition(2),sky:1},text:'a',from:'',to:''};assert.equal(round(tiny),candidates(tiny)[0]);
 const large={...note,text:'👨‍👩‍👧‍👦'.repeat(200),room:{...sample(),paths:Array(24).fill([1,1,1,1,1,1,...Array(50).fill(2)])}};
 assert(!candidates(large).some(v=>v.startsWith('b.r')));round(large);
});
test('checksum, revision, truncated scalars, unknown tokens, palette, size bounds',()=>{
 const frame=(bytes,prefix='b.r')=>{const body=prefix+Buffer.from(bytes).toString('base64url');let h=7;for(const c of body)h=(31*h+c.charCodeAt(0))%1296;return body+h.toString(36).padStart(2,'0')};
 for(const a of [[1,1],[79,1],[65,255],[65,255,255],[65,211],[65,254,255],[65,0,0,216,0],[65,0,17,0,0],[65,0,1],[64,2,0],[64,1,99,1,1,0,0,0,33],[81,33],[65,...Array(1000).fill(1)]])assert.equal(decode(frame(a)),null);
 for(const tag of ['b','b.z'])assert.equal(decode(frame(deflateSync(new Uint8Array(18000).fill(65)),tag)),null);
 for(const h of ['#b',encode(note).slice(0,-3),'b.r%23','b.x','b'+'a'.repeat(9001),null])assert.equal(decode(h),null);
});
