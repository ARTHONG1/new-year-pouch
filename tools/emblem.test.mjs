import test from 'node:test';
import assert from 'node:assert/strict';
import {representative,unpack,ornament,handoff,readHandoff} from '../src/emblem.js';
import {departure,fromVillage} from '../src/bridge.js';
import {encode,decode} from '../src/link.js';
import {blank} from '../src/plan.js';
test('all 1352 h1 devices round-trip and old v1 output stays distinct',()=>{
 const seen=new Set();
 for(let n=1;n<=1352;n++){
   const {silk,mark,tint}=unpack(n),hash=handoff(n);
   const r={...blank(),silk,marks:mark===21?[]:[[mark,128,95,tint,5,0]],wishes:[2,10]};
   assert.equal(ornament(r),n);assert.equal(readHandoff(hash),n);seen.add(hash);
   assert.equal(departure(r),`#v1.${silk}${mark===21?'00':mark.toString(36)+tint}hsz`);
   assert.equal(ornament(decode(encode({to:'',from:'',text:'검증',room:r})).room),n);
   for(let i=0;i<hash.length;i++)assert.equal(readHandoff(hash.slice(0,i)),0);
 }
 assert.equal(seen.size,1352);assert.equal(readHandoff('#h1.221z'),354);
 for(const h of ['#h1.221z&public=1','#h1.2l1z','#h1.2K1z','#h1.821z','#h1.221z\n','#v1.221z','#b','#h1.221z#h1.221z',null])assert.equal(readHandoff(h),0);
});
test('one representative only, old village still supplies 32 valid templates',()=>{
 const a=[2,128,95,1,4,0],b=[3,128,95,3,7,0];
 assert.equal(representative({marks:[a,b],wishes:[2]}),a);
 let count=0;for(let mask=0;mask<128;mask++)for(let i=0;i<4;i++)if(fromVillage('#p1.'+mask.toString(16).padStart(2,'0')+i+'z'))count++;
 assert.equal(count,32);
});
