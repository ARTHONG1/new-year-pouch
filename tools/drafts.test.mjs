import test from 'node:test';
import assert from 'node:assert/strict';
import {drafts,newSlot} from '../src/drafts.js';
import {edition} from '../src/plan.js';
const values=new Map(),key='pkit:handoff:1',sample={room:edition(2),text:['','','test']};
let blocked=false;
Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
 getItem:k=>values.get(k)??null,setItem(k,v){if(blocked)throw Error('blocked');values.set(k,v)},removeItem:k=>values.delete(k)
}});
const h=drafts(true),p=drafts(false);
test('Namespaces, opt-in revision-bound pointer, decline, expiration, legacy read',()=>{
 const a=newSlot();assert.equal(h.save(a,sample),true);assert.equal(p.load(a),undefined);assert.equal(p.incoming(),undefined);
 assert(h.offer(a));assert.deepEqual(Object.keys(JSON.parse(values.get(key))).sort(),['expiresAt','revision','slotId','source']);
 assert.deepEqual(p.incoming().text,sample.text);h.save(a,sample);assert.equal(p.incoming(),undefined);assert(!values.has(key));
 assert(h.offer(a));p.decline();assert.equal(p.incoming(),undefined);
 const b=newSlot();assert(p.save(b,sample));h.remove(a);assert(p.load(b));p.remove(b);
 values.set('new-year-pouch:v1',JSON.stringify(sample));assert(p.entries().includes(''));assert(!h.load(''));p.remove('');assert(p.load(''));
 const c=newSlot(),raw={...sample,schema:1,kind:'p',revision:1,editedAt:Date.now()};
 for(const bad of [{kind:'h'},{revision:0},{text:[]},{room:{}},{excess:'x'.repeat(70000)},{editedAt:Date.now()-86400001}]){
  values.set('pkit:1:p'+c,JSON.stringify({...raw,...bad}));assert(!p.load(c));
 }
 assert(!values.has('pkit:1:p'+c));
});
test('Quota failure and overflow do not displace saved letters or authorize a transfer',()=>{
 const temp=newSlot();blocked=true;assert.equal(h.save(temp,sample),false);assert(!h.offer(temp));assert(drafts(true).entries().includes(temp));blocked=false;h.remove(temp);
 const ids=Array.from({length:11},newSlot);ids.forEach((id,i)=>assert.equal(h.save(id,sample),i<10));
 assert(!h.offer(ids[10]));assert.equal(drafts(true).entries().length,11);h.remove(ids[0]);assert(h.save(ids[10],sample));assert.equal(h.entries().length,10);
 assert(h.entries().every(i=>values.has('pkit:1:h'+i)));assert(!h.save(ids[1],{...sample,text:['','','x'.repeat(4001)]}));assert.deepEqual(h.load(ids[1]).text,sample.text);
});
