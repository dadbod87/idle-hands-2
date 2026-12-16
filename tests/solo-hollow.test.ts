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

import {hampers,throwCake} from '../src/game/hollow-picnic.ts';
function picnic(rank:number,glaze=false){
 const store=storage();
 for(const id of ['berry','plum','both'] as const){
  if(!rank--)break;
  if(id!=='both')gatherFruit(store,id);
  assert.ok(makePreserve(store,id,batches[id].steps));
 }
 if(glaze){
  store.setItem('ih2:solo:willow-spring:v1','flow');
  store.setItem('ih2:solo:willow-spring:v1:roof','lantern');
  store.setItem('ih2:solo:willow-spring:v1:glaze','1');
 }
 const round=new SoloHollow(store);
 round.enter(HOLLOW_START);
 let now=0;
 while(now<2200&&round.view!.field.foe.phase!=='warning'){
  round.tick(now,{x:12.5,y:Math.max(10.5,HOLLOW_START.y-now*.00425)},false);now+=50;
 }
 assert.equal(round.view!.field.foe.phase,'warning');
 return {round,store,tick:(p=round.view!.field.player)=>{round.tick(now,p,false);now+=50;}};
}

test('one real ration can lead the judge to either basket, then stick for one opening',()=>{
 for(const side of [0,1] as const)for(const rank of [1,3]){
  const {round,store,tick}=picnic(rank);
  const saved=[...store.stamps];
  for(let i=0;i<13;i++)tick();
  assert.equal(round.offer(side),true);
  assert.equal(round.toss(side),true);
  assert.equal(round.view!.field.snack,false);
  assert.deepEqual(round.view!.field.foe.warning?.target,hampers[side]);
  assert.equal(round.toss(side?0:1),false);
  const left=round.view!.field.foe.until-round.view!.serverAt;
  assert.equal(left,935);
  for(let i=0;i<19;i++)tick();
  const {field,serverAt}=round.view!;
  assert.equal(field.health,6);assert.equal(field.foe.health,7);
  assert.equal(field.foe.phase,'opening');
  assert.deepEqual(field.foe.position,hampers[side]);
  assert.equal(field.foe.until-serverAt,1650+(rank===3?850:520));
  tick();assert.equal(round.view!.field.foe.until,field.foe.until);
  assert.deepEqual([...store.stamps],saved);
  round.leave();assert.equal(round.picnic,undefined);assert.equal(round.toss(side),false);
 }
});

test('a hungry bear still hits on the new line and a spent ration cannot heal',()=>{
 const {round,tick}=picnic(3);
 assert.ok(round.toss(0));
 for(let i=0;i<24;i++)tick(hampers[0]);
 assert.equal(round.view!.field.health,4);
 assert.equal(round.picnic,undefined);
 round.act({action:'eat',encounter:round.view!.encounter,id:crypto.randomUUID()});
 assert.equal(round.view!.field.health,4);
 assert.equal(round.view!.field.snack,false);
 const cancel=picnic(2);
 assert.ok(cancel.round.toss(1));cancel.tick(HOLLOW_START);
 assert.equal(cancel.round.picnic,undefined);assert.equal(cancel.round.view!.field.snack,false);
});

test('no free diversion from unearned food, late taps, drills or an invalid target',()=>{
 assert.equal(picnic(0).round.toss(0),false);
 const late=picnic(1);
 for(let i=0;i<18;i++)late.tick();
 assert.equal(late.round.toss(0),false);
 assert.ok(late.round.view!.field.snack);
 const s=startHollow(),from={x:12.5,y:8},target={x:12.5,y:10};
 s.player=target;s.foe={...s.foe,phase:'warning',warning:{kind:'lunge',from,target},until:1000,position:from};
 assert.ok(throwCake(s,3,1));
 for(const blocked of [{health:0},{snack:false},{rematch:'lunge' as const},{pairStep:1 as const},
  {foe:{...s.foe,variant:'mossward' as const}},{player:HOLLOW_START},{at:711}])
  assert.equal(throwCake({...s,...blocked},4,1),undefined);
});

import {wildComb} from '../src/game/hollow-hive.ts';

function underHive(store=storage()){
 const bout=new SoloHollow(store);
 const edge={x:8.34,y:8.6},away={x:8.34,y:10.14};
 bout.enter(edge);
 let now=0;
 const step=(point=edge,paused=false)=>{bout.tick(now,point,paused);now+=50;};
 while(now<4200&&!bout.view!.field.foe.warning)step();
 assert.equal(bout.hiveLinedUp,true);
 return {bout,step,away,store};
}

test('The skep stuns a charging Bailiff once and keeps just one comb across bouts',()=>{
 const {bout,step,away,store}=underHive();
 for(let n=0;n<45;n++)step(away,true);
 assert.equal(bout.comb,false);
 while(bout.hiveLinedUp)step(away);
 const v=bout.view!;
 assert.equal(v.field.foe.phase,'opening');
 assert.ok(v.field.foe.until-v.serverAt>=2500);
 assert.equal(v.field.foe.health,7);
 assert.equal(v.field.snack,true);
 assert.equal(v.field.health,6);
 assert.equal(bout.hiveOpen,true);
 assert.equal(store.getItem(wildComb),'1');
 assert.equal(new SoloHollow(store).comb,true);
 for(let n=0;n<55;n++)step(away);
 assert.equal(bout.hiveOpen,false);
 bout.leave();assert.equal(bout.crashAt,-Infinity);
 const second=underHive(store);
 while(second.bout.hiveLinedUp)second.step(second.away);
 assert.deepEqual([...store.stamps],[[wildComb,'1']]);
});
test('Hits, retreats, interrupted approaches and broken storage never issue a comb',()=>{
 for(const target of [undefined,{x:7.1,y:10.1}]){
  const {bout,step,store}=underHive();
  for(let n=0;n<30;n++)step(target);
  assert.equal(bout.comb,false);
  assert.equal(store.stamps.size,0);
  assert.equal(bout.crashAt,-Infinity);
 }
 const broken=storage();
 broken.setItem=()=>{throw Error('full')};
 const {bout,step,away}=underHive(broken);
 while(bout.hiveLinedUp)step(away);
 assert.equal(bout.hiveOpen,true);
 assert.equal(bout.comb,false);
 const invalid=storage();invalid.stamps.set(wildComb,'0');
 const retry=underHive(invalid);
 while(retry.bout.hiveLinedUp)retry.step(away);
 assert.equal(retry.bout.comb,false);
 assert.equal(invalid.getItem(wildComb),'0');
});

import {lightTaper,taperKey,candleState} from '../src/game/hive-candle.ts';
test('The candle needs earned comb and a complete roll. Stale lighting controls leave one candle.',()=>{
 const s=storage();
 assert.equal(lightTaper(s,'comb',6),false);
 s.setItem(wildComb,'1');
 for(const n of [0,5,6.5,7,NaN])assert.equal(lightTaper(s,'comb',n),false);
 assert.equal(candleState(s),'comb');
 assert.equal(lightTaper(s,'comb',6),true);
 assert.equal(lightTaper(s,'comb',6),false);
 assert.equal(pantry(s).candle,'lit');
 assert.equal(lightTaper(s,'lit'),true);
 assert.equal(lightTaper(s,'lit'),false);
 assert.equal(candleState(s),'cool');
 assert.equal(lightTaper(s,'cool'),true);
 assert.equal(s.stamps.size,2);
 s.stamps.set(taperKey,'future');
 assert.equal(candleState(s),null);
 assert.equal(lightTaper(s,'comb',6),false);
 assert.equal(s.getItem(taperKey),'future');
 s.stamps.delete(taperKey);
 s.setItem=()=>{throw Error('full')};
 assert.equal(lightTaper(s,'comb',6),false);
 assert.equal(candleState(s),'comb');
});

import {hiveLookout,scoutPath} from '../src/game/hollow-verge.ts';
test('The gate scout can be followed from either fruit patch without enrolling in a bout',()=>{
 for(const start of [HOLLOW_START,...patches.map(p=>p.point)]){
  const s=new Session(undefined,undefined,true);
  s.enter(BRIAR_HOLLOW);
  s.position={...start};
  assert.ok(s.walkPath(scoutPath(start)));
  assert.ok(s.walkingTo(hiveLookout));
  for(let i=0;i<1000&&s.path.length;i++){
   s.tick(24);
   assert.equal(inHollow(s.position),false,JSON.stringify(s.position));
  }
  assert.deepEqual(s.position,hiveLookout);
  assert.equal(s.walkingTo(hiveLookout),false);
  assert.equal(s.takeArrival(),undefined);
 }
 assert.deepEqual(scoutPath({x:10,y:9}),[]);
});

test('Miri’s glaze extends only a successful basket diversion and keeps the single-ration trade',()=>{
 for(const rank of [1,3]){
  const {round,tick}=picnic(rank,true);
  assert.equal(round.glazed,true);
  for(let i=0;i<13;i++)tick();
  assert.equal(round.toss(0),true);
  for(let i=0;i<19;i++)tick();
  const {field,serverAt}=round.view!;
  assert.equal(field.foe.until-serverAt,1650+(rank===3?850:520)+450);
  assert.equal(field.snack,false);
  assert.equal(round.toss(1),false);
 }
 assert.equal(picnic(0,true).round.glazed,false);
});
