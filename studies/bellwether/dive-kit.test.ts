import test from 'node:test';
import assert from 'node:assert/strict';
import {act,board,canStep,empty,type State} from './coast.ts';
import {airAt,kits,contents,kitAccess} from './dive-kit.ts';

const coast=()=>[0,1,2].reduce((s,id)=>act(s,{type:'survey',id}),empty());
test('access has both craft and dive paths and changing a loadout never spends resources',()=>{
 const s=coast();
 assert.deepEqual(kitAccess(s),[true,false,false,false]);
 for(const id of [0,1,2,3,4,NaN,-1,0.5])assert.equal(act(s,{type:'kit',id}),s);
 s.guild[0]=7;
 assert(kitAccess(s).every(Boolean));
 s.guild[0]=0;s.wins[1]=2;s.medals[1]=2;
 assert(kitAccess(s).every(Boolean));
 const suited=act(s,{type:'kit',id:3});
 assert.deepEqual(suited,{...s,kit:3,rev:s.rev+1});
 const dive=act(suited,{type:'dive',id:0});
 assert.equal(dive.dive!.air,9);
 assert.equal(act(dive,{type:'kit',id:1}),dive);
 const returned=act(dive,{type:'abort'});
 assert.equal(returned.kit,3);
 assert.deepEqual(returned.stock,s.stock);
 assert.deepEqual(returned.pearls,s.pearls);
});
test('each kit can actually finish the offered charter at every depth',()=>{
 for(const kit of kits.keys())for(let depth=0;depth<3;depth++)for(let round=0;round<20;round++){
  const s=coast();s.dives=round;s.guild=[7,0,0];s.wins=[2,2,2];
  const first=act(act(s,{type:'kit',id:kit}),{type:'dive',id:depth});
  assert.equal(first.dive!.air,airAt(kit,depth));
  const rooms=board(first.dive!.seed,depth);
  const seen=new Map<string,number>();
  function visit(current:State):boolean{
   const d=current.dive!;
   if(d.room===3){
    const result=act(current,{type:'leave',roll:99});
    assert.deepEqual(result.pearls,[0,0,0]);
    return result.medals[depth]===1;
   }
   const key=d.room+':'+d.visited.filter(i=>['cache','air','seal','relic'].includes(rooms[i])).sort().join(',');
   if((seen.get(key)??-1)>=d.air)return false;
   seen.set(key,d.air);
   for(const id of [d.room-4,d.room+1,d.room+4,d.room-1]){
    if(!canStep(d,id))continue;
    const next=act(current,{type:'step',id}),after=next.dive!;
    const fresh=!d.visited.includes(id);
    const cost=rooms[id]==='surge'&&kit!==2?2:1;
    const vent=rooms[id]==='air'&&fresh?(kit===2?1:3):0;
    assert.equal(after.air,d.air-cost+vent);
    const total=(a:number[])=>a.reduce((x,y)=>x+y,0);
    assert.equal(total(after.haul)-total(d.haul),rooms[id]==='cache'&&fresh?contents(kit,depth,!total(d.haul)):0);
    if(visit(next))return true;
   }
   return false;
  }
  assert(visit(first),'Unreachable kit '+kit+' depth '+depth+' round '+round);
 }
});
test('cache bonuses are bounded and never apply twice',()=>{
 for(let depth=0;depth<3;depth++){
  assert.equal(contents(1,depth,true),1);
  assert.equal(contents(3,depth,true),depth+3);
  assert.equal(contents(3,depth,false),depth+1);
  assert.equal(contents(2,depth,true),depth+1);
 }
});
