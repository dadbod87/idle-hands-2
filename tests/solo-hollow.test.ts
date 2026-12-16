import assert from 'node:assert/strict';
import {test} from 'node:test';
import {SoloHollow} from '../src/game/solo-hollow.ts';
import {HOLLOW_START} from '../src/game/briar-hollow-room.ts';

function storage(){
 const stamps=new Map<string,string>();
 return {stamps,getItem:(k:string)=>stamps.get(k)??null,setItem:(k:string,v:string)=>{stamps.set(k,v);}};
}
test('Solo Hollow pauses without spending the warning, rejects retired controls and resets on exit',()=>{
 const spar=new SoloHollow(storage());
 spar.enter(HOLLOW_START);
 const view=()=>spar.view!;
 for(let at=0;at<=1800&&view().field.foe.phase!=='warning';at+=50){
  spar.tick(at,{x:12.5,y:Math.max(9.4,HOLLOW_START.y-at*.00425)},false);
 }
 const rush=view();
 assert.equal(rush.field.foe.phase,'warning');
 spar.tick(2000,rush.field.player,true);
 spar.tick(72000,rush.field.player,false);
 assert.equal(view().serverAt,rush.serverAt);
 assert.equal(view().field.foe.phase,'warning');
 spar.tick(80000,rush.field.player,false);
 assert.equal(view().serverAt,rush.serverAt+50);
 assert.equal(spar.press(),false);
 assert.match(spar.restart(HOLLOW_START,true),/Win a Bailiff/);
 spar.leave();
 assert.equal(spar.view,null);
 spar.enter(HOLLOW_START);
 assert.equal(spar.act({id:crypto.randomUUID(),encounter:rush.encounter,action:'strike'}).ok,false);
 assert.equal(view().field.foe.phase,'patrol');
});
test('The press respects a victory from another tab, survives reentry and stores a single print',()=>{
 const data=storage(),spar=new SoloHollow(data);
 spar.enter(HOLLOW_START);
 data.setItem('ih2:solo:briar:v1:won','1');
 assert.equal(spar.press(),true);
 assert.equal(spar.press(),true);
 assert.equal(data.stamps.size,2);
 const back=new SoloHollow(data);
 assert.equal(back.printed,true);
 assert.equal(back.press(),false);
 back.enter(HOLLOW_START);
 assert.match(back.restart(HOLLOW_START,true),/Mossward drill/);
 assert.equal(back.view?.field.foe.variant,'mossward');
});
test('A broken stamp or denied storage cannot manufacture a trophy or erase the original',()=>{
 const data=storage();
 data.setItem('ih2:solo:briar:v1:print','1');
 data.setItem('ih2:solo:briar:v1:won','future');
 for(const store of [data,{...data,getItem:()=>{throw Error('unavailable');}}]){
  const spar=new SoloHollow(store);
  spar.enter(HOLLOW_START);
  assert.equal(spar.printed,false);
  assert.equal(spar.press(),false);
 }
 assert.equal(data.getItem('ih2:solo:briar:v1:won'),'future');
});

import {catchLight,flashMoss} from '../src/game/moss-light.ts';
import {startHollow,strikeHollow} from '../src/game/briar-hollow.ts';

test('Lampworking gives the Mossward flank more reach and a longer window, never a free win',()=>{
 const s=startHollow(1000,'mossward'),from={x:12,y:9},target={x:12,y:11};
 s.foe={...s.foe,phase:'warning',position:from,warning:{kind:'sweep',from,target},until:2200};
 const plain={quality:1,cut:'lagoon'} as const,precise={quality:2,cut:'lagoon'} as const;
 s.player={x:14,y:9};
 assert.equal(flashMoss(s,null),s);
 assert(!catchLight(s,plain));assert(catchLight(s,precise));
 s.at=1200;
 assert(catchLight(s,plain));
 const distant={...s,player:{x:9.1,y:9}};
 assert(!catchLight(distant,plain));assert(catchLight(distant,precise));
 for(const player of [target,{x:12,y:6.5},{x:12,y:12.75},from,{x:8,y:9}]){
  assert.equal(flashMoss({...s,player},precise).foe,s.foe);
 }
 assert(!catchLight({...s,at:2010},precise));
 assert(!catchLight({...s,health:0},precise));
 assert(!catchLight({...s,attackAt:1280},precise));
 assert(!catchLight({...s,foe:{...s.foe,variant:undefined}},precise));
 const opened=flashMoss(s,plain);
 assert.equal(opened.foe.health,3);assert.equal(opened.foe.warning,null);
 assert.equal(opened.wins,0);assert.equal(opened.foe.phase,'opening');
 assert.equal(flashMoss(opened,plain),opened);assert.equal(strikeHollow(opened),opened);
 assert.equal(strikeHollow({...opened,at:opened.attackAt+1,player:{x:13,y:9}}).wins,1);
});

import {Session} from '../src/game/session.ts';
import {patches,pantry,gatherFruit,makePreserve,batches,preservesKey} from '../src/game/hollow-preserves.ts';
import {inHollow} from '../src/game/briar-hollow.ts';
import {BRIAR_HOLLOW,HOLLOW_EXIT} from '../src/game/briar-hollow-room.ts';

test('Forage from either side and carry both fruits home without crossing the ring',()=>{
 for(const side of [0,1]){
  const s=new Session(undefined,undefined,true);s.enter(BRIAR_HOLLOW);
  for(const stop of [patches[side],patches[1-side],HOLLOW_EXIT]){
   assert.ok(s.approach(stop.id));
   for(let i=0;i<300&&s.path.length;i++){
    s.tick(45);assert.equal(inHollow(s.position),false,JSON.stringify(s.position));
   }
   assert.equal(s.takeArrival()?.id,stop.id);
  }
 }
 const shared=new Session();shared.enter(BRIAR_HOLLOW);
 assert.ok(!shared.approach(patches[0].id));
});
test('Each jar requires its fruit, the full method and the prior recipes once',()=>{
 const s=storage(),batch=(id:keyof typeof batches)=>makePreserve(s,id,batches[id].steps);
 assert.equal(pantry(s).healing,2);
 assert.ok(!batch('both')&&!batch('berry'));
 assert.ok(gatherFruit(s,'plum')&&!gatherFruit(s,'plum'));
 assert.ok(!makePreserve(s,'plum',['seal']));
 assert.ok(batch('plum')&&!batch('plum'));
 assert.equal(pantry(s).healing,3);
 assert.ok(gatherFruit(s,'berry')&&!batch('both')&&batch('berry'));
 assert.equal(pantry(s).rank,2);
 assert.ok(batch('both')&&!batch('both'));
 assert.equal(pantry(s).rank,3);assert.equal(pantry(s).healing,4);
 const next=new SoloHollow(s);next.enter(HOLLOW_START);
 assert.equal(next.healing,4);
 for(let t=0;t<16000&&next.view!.field.health>2;t+=40)next.tick(t,{x:12.5,y:9});
 const view=next.view!;
 assert.equal(view.field.health,2);
 next.act({encounter:view.encounter,action:'eat',id:crypto.randomUUID()});
 assert.equal(next.view!.field.health,6);assert.equal(next.view!.field.snack,false);
 s.stamps.set(preservesKey+'picked:plum','invalid');
 assert.equal(pantry(s).rank,1);assert.ok(!gatherFruit(s,'plum'));
 assert.equal(s.getItem(preservesKey+'picked:plum'),'invalid');
});
