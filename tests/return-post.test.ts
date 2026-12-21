import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ReturnPost,besideSkiff,mooring,postmarkKey,postmarked} from '../src/game/return-post.ts';
import {lampKey,micaKey} from '../src/game/moon-mica.ts';
import {lightKey} from '../src/game/moonpool.ts';
import {earnedWorkshopPrints} from '../src/game/workshop-print.ts';

const lens={cut:'lagoon',quality:1} as const;
function visit(){
 const values=new Map([[lampKey,'lagoon/plain'],[micaKey,'1'],[lightKey+'lens:lagoon','1']]);
 const writes:string[]=[];
 const store={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{writes.push(k);values.set(k,v);}};
 return {values,writes,store,post:new ReturnPost()};
}
test('a full pause beside the boat adds one print right without changing the existing frame or display',()=>{
 const {post,store,writes}=visit();
 assert.ok(besideSkiff(mooring));assert.ok(!besideSkiff({x:25.5,y:12.5}));
 post.follow(1,lens,store);post.follow(800,lens,store);post.reset();
 post.follow(801,lens,store);post.follow(1649,lens,store);assert.deepEqual(writes,[]);
 assert.equal(post.follow(1651,lens,store),'found');
 post.reset();post.follow(1800,lens,store);post.follow(2700,lens,store);
 assert.deepEqual(writes,[postmarkKey]);
 assert.deepEqual(earnedWorkshopPrints(null,{marigold:false,woodland:false,pond:false,postmark:postmarked(store)}),['post-boat']);
});
test('a stale light, unknown mark and storage error cannot unlock or overwrite the post',()=>{
 for(const key of [micaKey,lampKey,lightKey+'lens:lagoon',postmarkKey]){
  const {values,post,writes,store}=visit();
  post.follow(1,lens,store);values.set(key,'newer');
  post.follow(900,lens,store);
  assert.equal(postmarked(store),false);assert.deepEqual(writes,[]);assert.equal(values.get(key),'newer');
 }
 const {post,store}=visit();store.setItem=()=>{throw Error('blocked');};
 post.follow(1,lens,store);assert.equal(post.follow(900,lens,store),'retry');
 assert.equal(post.follow(1000,lens,store),undefined);
});
