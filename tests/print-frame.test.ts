import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFrame,fitFrame,FRAME_KEY,frameAvailable,frames,type Frame} from '../src/game/print-frame.ts';
import {skillLevel} from '../src/game/workshop.ts';

test('each frame follows its own existing achievement, with no material or print writes',()=>{
 for(const postmark of [true,false])for(const bailiff of [true,false])for(const nightShift of [true,false])for(const xp of [0,29,30,160]){
  const rights={postmark,bailiff,nightShift,making:skillLevel(xp)};
  const expected={post:postmark,walnut:true,briar:bailiff,midnight:nightShift,guild:xp>=30};
  for(const id of Object.keys(frames) as Frame[]){
   const data=new Map<string,string>();
   const store={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value)};
   assert.equal(frameAvailable(id,rights),expected[id]);
   assert.equal(fitFrame(store,rights,id),expected[id]);
   assert.equal(currentFrame(store,rights),expected[id]?id:'walnut');
   assert.deepEqual([...data.keys()],expected[id]?[FRAME_KEY]:[]);
   assert.equal(currentFrame(store,{making:1}),'walnut');
   assert.equal(currentFrame(store,rights),expected[id]?id:'walnut');
  }
 }
});
test('unavailable and newer frame saves are preserved',()=>{
 const rights={making:5,bailiff:true,nightShift:true};
 for(const getItem of [()=>'',()=>'future-finish',()=>{throw Error('denied');}]){
  let writes=0;
  const store={getItem,setItem:()=>{writes++;}};
  assert.equal(currentFrame(store,rights),'walnut');
  assert.equal(fitFrame(store,rights,'guild'),false);
  assert.equal(writes,0);
 }
});
