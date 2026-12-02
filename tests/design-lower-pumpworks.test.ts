import assert from 'node:assert/strict';
import {test} from 'node:test';
import {canStand,clearSegment,routeTo,type Point} from '../src/game/world.ts';
import {LOWER_ENEMIES,insideTerritory} from '../src/game/lower-pumpworks.ts';
import {LOWER_ROOMS,LOWER_WORLDS} from '../src/game/lower-pumpworks-room.ts';
import {routeToLowerSluice} from '../src/game/lower-sluice-route.ts';
import {DRILL_ITEMS,DRILL_WINDOW_MS,pickUpPouch,pouchSite,startRecoveryDrill,stowDrillSupplies} from '../tools/lower-pumpworks-study/recovery-drill.ts';
import {DUNGEON,LANDING_RETURN,LOWER_START,START,type Floor} from '../tools/lower-pumpworks-study/plan.ts';

function distance(floor:Floor,...stops:Point[]){
 const geometry=DUNGEON[floor].world;
 let total=0;
 for(let i=1;i<stops.length;i++){
  let previous=stops[i-1]!;
  const path=routeTo('pumpworks',previous,stops[i]!,geometry);
  assert.ok(path.length>0,'The route must reach its destination on '+floor+'.');
  for(const point of path){
   assert.ok(clearSegment('pumpworks',previous,point,geometry));
   total+=Math.hypot(point.x-previous.x,point.y-previous.y);
   previous=point;
  }
 }
 return total;
}

test('Both Lower Pumpworks floors have reachable landmarks, a side-chest loop, and a meaningful return shortcut',()=>{
 const named=(floor:Floor,id:string)=>DUNGEON[floor].markers.find(marker=>marker.id===id)!.point;
 for(const [floor,arrival] of [['upper',START],['lower',LOWER_START]] as const){
  const level=DUNGEON[floor];
  assert.ok(canStand('pumpworks',arrival,level.world));
  for(const marker of level.markers)assert.ok(distance(floor,arrival,marker.point)>0);
 }
 const down=named('upper','stairs-down'),up=named('lower','stairs-up');
 const chamber=named('lower','collector'),kiln=named('lower','kiln-chest'),lift=named('lower','lift-bottom');
 const main=distance('upper',START,named('upper','mite'),down);
 const stores=distance('upper',START,named('upper','store-chest'),named('upper','crawler'),down);
 assert.ok(stores>main,'The side route should be a detour that rejoins at the stairs.');
 const oldReturn=distance('lower',chamber,up)+distance('upper',down,named('upper','exit'));
 const shortReturn=distance('lower',chamber,lift)+distance('upper',LANDING_RETURN,named('upper','exit'));
 assert.ok(shortReturn<oldReturn*.7,'Exploration should unlock a visibly shorter route home.');
 const lower=DUNGEON.lower;
 const bossRoom=lower.spaces.find(space=>space.kind==='danger')!;
 const withoutBoss={...lower.world,blocked:[...lower.world.blocked,bossRoom.bounds]};
 assert.ok(routeTo('pumpworks',LOWER_START,kiln,withoutBoss).length>0,'The kiln remains reachable when the boss chamber is closed.');
 assert.ok(routeTo('pumpworks',kiln,lift,withoutBoss).length>0,'The freight lift remains reachable when the boss chamber is closed.');
});

test('The guided stairs route passes south of both active upper-floor encounters',()=>{
 const room=LOWER_ROOMS[0],world=LOWER_WORLDS[room];
 const at=(id:string)=>world.stops.find(stop=>stop.id===id)!.point;
 const stairs=at('depths-stairs-down');
 for(const start of [START,at('depths-bench'),at('depths-tool-chest'),at('depths-archive')]){
  const path=routeToLowerSluice(start,stairs,undefined);
  assert.ok(path.length);
  assert.deepEqual(path.at(-1),stairs);
  let prior=start;
  for(const end of path){
   assert.equal(clearSegment(room,prior,end,world),true);
   const samples=Math.ceil(Math.hypot(end.x-prior.x,end.y-prior.y)*10);
   for(let i=0;i<=samples;i++){
    const point={x:prior.x+(end.x-prior.x)*i/samples,y:prior.y+(end.y-prior.y)*i/samples};
    assert.equal(insideTerritory('mite',point)||insideTerritory('crawler',point),false);
   }
   prior=end;
  }
 }
 assert.deepEqual(routeToLowerSluice(LOWER_ENEMIES.mite.origin,stairs,undefined),[]);
 const bothCleared={miteCleared:true,crawlerCleared:true};
 assert.deepEqual(routeToLowerSluice(START,stairs,bothCleared),routeTo(room,START,stairs,world));
});

test('The fictional recovery drill moves an unclaimed pouch once and keeps the pickup explicit',()=>{
 const now=12_000,held=startRecoveryDrill(now),deadline=now+DRILL_WINDOW_MS;
 assert.equal(held.deadline,deadline);
 assert.equal(pouchSite(held,deadline),'stores');
 assert.equal(pouchSite(held,deadline+1),'shelf');
 assert.equal(pickUpPouch(held,'stores',deadline+1),held);
 assert.equal(pickUpPouch(held,'shelf',deadline),held);
 const recovered=pickUpPouch(held,'shelf',deadline+1);
 assert.equal(recovered.recoveredAt,'shelf');
 assert.equal(pouchSite(recovered,deadline+8),null);
 assert.equal(pickUpPouch(recovered,'shelf',deadline+8),recovered);
 assert.equal(pouchSite(startRecoveryDrill(deadline+5),deadline+6),'stores');
});

test('Full practice Bag leaves the remaining pouch intact when the deadline passes',()=>{
 const start=startRecoveryDrill(50,1);
 const first=pickUpPouch(start,'stores',51);
 assert.equal(first.remaining,2);
 assert.equal(first.carried,1);
 assert.equal(pickUpPouch(first,'stores',52),first);
 const expired=start.deadline+1;
 assert.equal(pouchSite(first,expired),'shelf');
 assert.equal(pickUpPouch(first,'shelf',expired),first);
 const stowed=stowDrillSupplies(first);
 const next=pickUpPouch(stowed,'shelf',expired);
 assert.equal(next.remaining,1);
 const done=pickUpPouch(stowDrillSupplies(next),'shelf',expired);
 assert.equal(done.recoveredAt,'shelf');
 assert.equal(done.remaining,0);
 for(const state of [start,first,stowed,next,done]){
  assert.equal(state.carried+state.remaining+state.stowed,DRILL_ITEMS);
  assert.ok(state.carried<=state.capacity);
 }
});
