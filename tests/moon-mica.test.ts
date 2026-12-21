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

import {DaceTrail,daceKey,foundDace,glints} from '../src/game/lantern-dace.ts';
import {CAVE,CAVE_START,MOONPOOL} from '../src/game/moonpool.ts';
import {canStand,routeTo} from '../src/game/world.ts';
import {DACE_CUES,caveSound} from '../src/audio/moonpool.ts';

const sun={cut:'sunscale',filigree:false} as const;
test('the south shore is walkable, waiting is deliberate and the lamp reuses the original flake',()=>{
 const s=storage(),trail=new DaceTrail();
 s.setItem(micaKey,'1');
 assert.equal(fitLamp(s,expert,sun,null),false);
 let from=CAVE_START;
 for(const [i,p] of glints.entries()){
  assert.ok(canStand(MOONPOOL,p,CAVE));
  assert.ok(routeTo(MOONPOOL,from,p,CAVE).length);
  from=p;
  trail.follow(p,10000,s);
  trail.follow(p,10000,s);
  assert.equal(trail.step,i);
  trail.pause();
  for(let j=0;j<8;j++)trail.follow(p,100,s);
  assert.equal(trail.step,i);
  assert.equal(trail.follow(p,100,s),i===2?'found':'follow');
 }
 assert.equal(foundDace(s),true);
 assert.ok(fitLamp(s,novice,sun,null));
 assert.deepEqual(readLamp(s),sun);
 assert.equal(fitLamp(s,novice,plain,null),false);
 s.values.delete(daceKey);
 assert.equal(readLamp(s),null);
 assert.equal(fitLamp(s,expert,plain,'sunscale/plain'),false);
 assert.equal(s.getItem(lampKey),'sunscale/plain');
});
test('drifting, interrupted and failed glints do not duplicate saves or overwrite newer discoveries',()=>{
 const s=storage(),trail=new DaceTrail();
 const first=glints[0],last=glints[2];
 for(let i=0;i<25;i++)trail.follow({...first,x:first.x+(i%2)*.18},100,s);
 assert.equal(trail.step,0);
 let writes=0;
 const blocked={...s,setItem(){writes++;throw Error();}};
 s.setItem(micaKey,'1');
 trail.step=2;
 for(let i=0;i<30;i++)trail.follow(last,100,blocked);
 assert.equal(writes,1);
 assert.equal(foundDace(s),false);
 trail.follow(first,100,s);s.setItem(daceKey,'v2');
 for(let i=0;i<30;i++)trail.follow(last,100,s);
 assert.equal(s.getItem(daceKey),'v2');
 s.setItem(daceKey,'1');trail.follow(first,100,s);
 for(let i=0;i<30;i++)trail.follow(last,100,blocked);
 assert.equal(writes,1);
 assert.equal(trail.step,3);
 trail.reset();assert.equal(trail.step,0);
});
test('the three dace calls are distinct and fade to silence',()=>{
 for(const rate of [22050,44100,48000]){
  const sounds=DACE_CUES.map(id=>caveSound(id,rate));
  assert.equal(new Set(sounds.map(s=>s.length)).size,3);
  for(const s of sounds){
   assert.ok(s.every(v=>Number.isFinite(v)&&Math.abs(v)<.24));
   assert.ok(s.some(v=>Math.abs(v)>.035));
   assert.ok(s[0]===0&&s.at(-1)===0);
  }
 }
});
