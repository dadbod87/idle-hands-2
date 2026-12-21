import {test} from 'node:test';
import assert from 'node:assert/strict';
import {finishWeave} from '../src/game/loom.ts';
import {readSash,sashKey,wearSash} from '../src/game/rootglass-sash.ts';

function legacy(){
 const data=new Map<string,string>();
 for(const id of ['pass','trailhead','lookout','delivered','receipt'])data.set('ih2:solo:unclaimed:v1:'+id,'1');
 data.set('ih2:solo:rootglass:v1','1');
 for(const id of ['shuttle','orchard','burrow'])data.set('ih2:solo:loom:v1:'+id+':1','1');
 return {data,getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
}

test('old weaves unlock a sash without writing, and a better weave upgrades it in place',()=>{
 const store=legacy(),before=new Map(store.data);
 const first=readSash(store)!;
 assert.deepEqual(first,{quality:1,state:'stored'});
 assert.deepEqual(store.data,before);
 assert.ok(wearSash(store,first));
 assert.ok(!wearSash(store,first));
 const access={rootglass:true,planter:true},best=[-1,-1,2,3,3,-4,-5,-5];
 const stale=readSash(store)!;
 assert.equal(finishWeave(store,'burrow',access,best),2);
 assert.ok(!wearSash(store,stale));
 assert.equal(finishWeave(store,'burrow',access,[1,-1,...best]),1);
 assert.deepEqual(readSash(store),{quality:2,state:'worn'});
 for(const [key,value] of before)assert.equal(store.getItem(key),value);
});

test('incomplete receipts, unknown values and blocked writes cannot grant a guard',()=>{
 const store=legacy(),first=readSash(store)!;
 for(const key of store.data.keys()){
  store.setItem(key,'0');
  assert.equal(readSash(store),null);
  store.setItem(key,'1');
 }
 assert.equal(wearSash({...store,setItem(){}},first),false);
 assert.equal(wearSash({...store,setItem(){throw Error('full');}},first),false);
 store.setItem(sashKey,'future');
 assert.equal(readSash(store),null);
 assert.equal(wearSash(store,first),false);
 assert.equal(store.getItem(sashKey),'future');
});
