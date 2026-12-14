import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fitLamp,hasMica,lampKey,liftMica,micaKey,permitsLamp,readLamp} from '../src/game/moon-mica.ts';
import {directions,lightKey} from '../src/game/moonpool.ts';

function storage(){
 const values=new Map<string,string>();
 return {values,getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v)};
}
const novice={making:0,gathering:0},expert={making:30,gathering:30};
const plain={cut:'lagoon',filigree:false} as const;
test('A facing pair of mirrors reveals exactly one reusable flake',()=>{
 for(const west of directions)for(const east of directions){
  const s=storage();
  s.setItem(lightKey+'west',west);s.setItem(lightKey+'east',east);
  const found=west==='east'&&east==='west';
  assert.equal(liftMica(s),found);
  assert.equal(liftMica(s),false);
  assert.equal(hasMica(s),found);
  assert.equal(fitLamp(s,novice,plain,null),found);
 }
});
test('Gathering unlocks opal and Making unlocks vines independently on the established skill curve',()=>{
 for(const gathering of [29,30])for(const making of [29,30]){
  const skills={gathering,making};
  assert.equal(permitsLamp(plain,skills),true);
  assert.equal(permitsLamp({...plain,cut:'opal'},skills),gathering===30);
  assert.equal(permitsLamp({...plain,filigree:true},skills),making===30);
  assert.equal(permitsLamp({cut:'opal',filigree:true},skills),making===30&&gathering===30);
 }
});
test('Storage failures and stale previews cannot erase or spend another finish',()=>{
 const s=storage();s.setItem(micaKey,'1');
 assert.ok(fitLamp(s,novice,plain,null));
 const old=s.getItem(lampKey);
 const opal={cut:'opal',filigree:true} as const;
 assert.equal(fitLamp(s,novice,opal,old),false);
 assert.ok(fitLamp(s,expert,opal,old));
 assert.equal(fitLamp(s,novice,null,old),false);
 assert.deepEqual(readLamp(s),opal);
 assert.ok(fitLamp(s,expert,null,s.getItem(lampKey)));
 assert.equal(readLamp(s),null);
 assert.ok(hasMica(s));
 assert.ok(fitLamp(s,novice,plain,'stored'));
 s.setItem(lampKey,'future-cut');
 assert.equal(fitLamp(s,expert,plain,'future-cut'),false);
 assert.equal(s.getItem(lampKey),'future-cut');
 assert.equal(fitLamp({...s,getItem(){throw Error();}},expert,plain,null),false);
});
