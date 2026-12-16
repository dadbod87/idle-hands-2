import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nextWeave,weaves,finishWeave,threadQuality,weaving,lessonLock,startWeave,shiftBand,solved} from '../src/game/loom.ts';
import {currentRug,saveRug} from '../src/game/workshop-rugs.ts';

function fixture(){
 const data=new Map([['ih2:workshop:v2','unchanged']]);
 const store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
 return {store,data};
}
const all={planter:true,rootglass:true},none={planter:false,rootglass:false};
const routes=weaves.map(w=>w.bands.flatMap((v,i)=>Array(Math.abs(v)).fill(-Math.sign(v)*(i+1)) as number[]));

test('new hands practise before Windfall, and need a planted design and Rootglass for the last lesson',()=>{
 const {store,data}=fixture();
 const [a,b,c]=routes;
 assert.equal(finishWeave(store,'burrow',all,c),0);
 assert.equal(finishWeave(store,'orchard',all,b),0);
 assert.equal(finishWeave(store,'shuttle',none,a),2);
 assert.match(lessonLock(store,'orchard',none),/planter/);
 assert.equal(finishWeave(store,'orchard',none,b),0);
 assert.equal(finishWeave(store,'orchard',all,b),2);
 assert.match(lessonLock(store,'burrow',none),/Rootglass/);
 assert.equal(finishWeave(store,'burrow',all,c),2);
 assert.deepEqual(weaving(store),{rank:3,perfect:3,title:'Master of Loose Ends'});
 assert.equal(data.get('ih2:workshop:v2'),'unchanged');
 assert.equal(data.size,4);
});
test('practice improves quality once, and a slower repeat cannot downgrade another tab',()=>{
 const {store,data}=fixture();
 const longer=[1,-1,...routes[0]];
 assert.equal(finishWeave(store,'shuttle',none,longer),1);
 assert.equal(weaving(store).rank,1);
 assert.equal(finishWeave(store,'shuttle',none,routes[0]),2);
 assert.equal(finishWeave(store,'shuttle',none,longer),1);
 assert.equal(threadQuality(store,'shuttle'),2);
 assert.equal(weaving(store).rank,1);
 assert.equal(data.size,3);
 const rights={stamp:false,planter:false};
 assert(!saveRug(store,rights,'shuttle'));
 const unlocked={...rights,woven:{shuttle:threadQuality(store,'shuttle')}};
 assert(saveRug(store,unlocked,'shuttle'));
 assert.equal(currentRug(store,unlocked),'shuttle');
 assert.equal(currentRug(store,rights),'hearth');
});
test('invalid moves, incomplete records, unavailable storage and attempts after completion cannot mark a pattern',()=>{
 const {store,data}=fixture();
 for(const route of [[],[0],[1.5],[-9],[...routes[0],1],Array(129).fill(1)]){
  assert.equal(finishWeave(store,'shuttle',none,route),0);
 }
 assert.equal(data.size,1);
 const broken={...store,setItem:()=>{throw Error('blocked')}};
 assert.equal(finishWeave(broken,'shuttle',none,routes[0]),0);
 data.set('ih2:solo:loom:v1:shuttle:2','future');
 assert.equal(finishWeave(store,'shuttle',none,routes[0]),0);
 assert.equal(data.get('ih2:solo:loom:v1:shuttle:2'),'future');
 assert.equal(threadQuality(store,'shuttle'),0);
});
test('each band wraps both ways and targets the same shortest solution shown in the loom',()=>{
 for(const [index,pattern] of weaves.entries()){
  let work=startWeave(pattern);
  for(const dir of [-1,1] as const){
   for(let i=0;i<5;i++)work=shiftBand(work,0,dir);
   assert.deepEqual(work.offsets,pattern.bands);
  }
  for(const n of routes[index])work=shiftBand(work,Math.abs(n)-1,n>0?1:-1);
  assert(solved(work));
 }
});

import {shuttleCues,shuttleSound} from '../src/audio/shuttle.ts';
import {effectChannel} from '../src/audio/world-sounds.ts';
test('the shuttle clack and tightened warp are distinct and respect the activity mix',()=>{
 for(const cue of shuttleCues){
  const clip=shuttleSound(cue,24000);
  assert.equal(effectChannel(cue),'activity');
  assert.equal(clip.length,Math.round(24000*(cue==='warp-set'?.353:.158)));
  assert(clip.every(v=>Math.abs(v)<.2));
  assert(clip.some(v=>Math.abs(v)>.03));
  assert(Math.abs(clip[0])+Math.abs(clip.at(-1)!)===0);
 }
});

test('the physical loom offers new work before refinements and retires finished lessons',()=>{
 const {store}=fixture();
 assert.equal(nextWeave(store,none)?.id,'shuttle');
 assert.equal(finishWeave(store,'shuttle',none,[1,-1,...routes[0]]),1);
 assert.equal(nextWeave(store,none)?.id,'shuttle');
 assert.equal(nextWeave(store,all)?.id,'orchard');
 assert.equal(finishWeave(store,'shuttle',none,routes[0]),2);
 assert.equal(nextWeave(store,none),undefined);
 assert.equal(finishWeave(store,'orchard',all,routes[1]),2);
 assert.equal(nextWeave(store,all)?.id,'burrow');
 assert.equal(finishWeave(store,'burrow',all,routes[2]),2);
 assert.equal(nextWeave(store,all),undefined);
});

test('a paid wrapper teaches Windfall after practice without awarding a rug or skipping Rootglass',()=>{
 const {store,data}=fixture(),cart={...none,packedApples:true};
 assert.equal(finishWeave(store,'orchard',cart,routes[1]),0);
 assert.equal(finishWeave(store,'shuttle',cart,routes[0]),2);
 assert.equal(nextWeave(store,cart)?.id,'orchard');
 assert.equal(threadQuality(store,'orchard'),0);
 assert.equal(finishWeave(store,'orchard',cart,[]),0);
 assert.equal(finishWeave(store,'orchard',cart,routes[1]),2);
 assert.equal(finishWeave(store,'burrow',cart,routes[2]),0);
 assert.equal(data.get('ih2:workshop:v2'),'unchanged');
});

import {changeCuff,cuffGrade,cuffKey,cuffPattern,drawFit,readCuff,sewCuff} from '../src/game/waxed-cuff.ts';
import {wildComb} from '../src/game/hollow-hive.ts';
import {lightTaper,taperKey} from '../src/game/hive-candle.ts';
test('one reversible cuff needs both skills and keeps its face when Nell improves the offcut',()=>{
 const {store,data}=fixture(),route=routes[0]!;
 assert.equal(sewCuff(store,2,cuffPattern,'swift'),false);
 assert.equal(finishWeave(store,'shuttle',none,[1,-1,...route]),1);
 data.set(wildComb,'1');
 assert.equal(cuffGrade(store),0);
 assert.ok(lightTaper(store,'comb',6));
 assert.equal(cuffGrade(store),1);
 assert.equal(sewCuff(store,1,['amber','teal'],'swift'),false);
 assert.equal(sewCuff(store,1,['amber','teal','amber','teal'],'swift'),false);
 assert.equal(sewCuff(store,2,cuffPattern,'swift'),false);
 assert.equal(data.has(cuffKey),false);
 assert.ok(sewCuff(store,1,cuffPattern,'swift'));
 const first=readCuff(store)!;
 assert.deepEqual(drawFit(first),{seconds:.30,radius:.18});
 assert.ok(changeCuff(store,first,'turn'));
 assert.equal(changeCuff(store,first,'wear'),false);
 assert.equal(sewCuff(store,1,cuffPattern,'swift'),false);
 const loose=readCuff(store)!;
 assert.deepEqual(drawFit(loose),{seconds:.38,radius:1.25});
 assert.equal(finishWeave(store,'shuttle',none,route),2);
 assert.equal(changeCuff(store,loose,'turn'),false);
 assert.ok(lightTaper(store,'lit'));
 assert.equal(data.get(taperKey),'cool');
 assert.deepEqual(drawFit(readCuff(store)),{seconds:.38,radius:2.2});
 assert.ok(changeCuff(store,readCuff(store)!,'turn'));
 assert.deepEqual(drawFit(readCuff(store)),{seconds:.25,radius:.18});
 assert.ok(changeCuff(store,readCuff(store)!,'wear'));
 assert.deepEqual(drawFit(readCuff(store)),{seconds:.38,radius:.18});
 assert.equal(data.get(wildComb),'1');
 assert.equal(data.get(cuffKey),'swift/stored');
 data.set(cuffKey,'swift/worn/unknown');
 assert.equal(readCuff(store),null);
 assert.equal(sewCuff(store,2,cuffPattern,'stride'),false);
 assert.equal(data.get(cuffKey),'swift/worn/unknown');
 data.delete(cuffKey);
 assert.equal(sewCuff({...store,setItem(){throw Error('full');}},2,cuffPattern,'swift'),false);
 assert.equal(readCuff(store),null);
});
