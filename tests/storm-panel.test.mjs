import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stormPanel} from '../src/ui/storm-panel.ts';
import {BEAT,MEADOW,emptyStorm,fightStorm,stormView} from '../src/game/stormhart.ts';

class El{
 style={};children=[];dataset={};isConnected=true;
 append(...items){this.children.push(...items);}
 setAttribute(){} closest(){return this.isConnected?this:null;}
 querySelector(){return null;} scrollIntoView(){}
 *all(){yield this;for(const c of this.children)yield* c.all();}
}
test('two panels share a beat, update and collect different loot, then release their subscriptions',async()=>{
 const events=new Set(),ticks=new Set();
 let now=0,s=emptyStorm(),player='A',posts=0;
 const loc={room:'square',position:MEADOW.point};
 const forPlayer=id=>stormView(s,id,now,key=>key);
 const old=new Map();
 const mocks={
  document:{createElement:()=>new El(),addEventListener:(k,f)=>events.add(f),removeEventListener:(k,f)=>events.delete(f)},
  performance:{now:()=>now},requestAnimationFrame:f=>f(),
  window:{setInterval:f=>{ticks.add(f);return f;},clearInterval:f=>ticks.delete(f)},
  fetch:async(path,options)=>{
   assert.equal(path,'/api/town/storm');posts++;
   const next=fightStorm(s,player,loc,now,JSON.parse(options.body),id=>id==='A'?0:.8);
   assert(next);s=next;
   const own=forPlayer(player);
   [...events].forEach((listener,i)=>listener({detail:forPlayer(i?'B':'A')}));
   return {ok:true,json:async()=>own};
  }
 };
 try{
  for(const [key,value] of Object.entries(mocks)){
   old.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
   Object.defineProperty(globalThis,key,{value,configurable:true});
  }
  const panels=['A','B'].map(id=>{
   const root=new El();stormPanel(root,forPlayer(id),loc,()=>assert.fail('unexpected walk'));
   return root.children[0];
  });
  const find=(n,str)=>[...panels[n].all()].find(el=>el.textContent?.includes(str));
  assert.equal(events.size,2);
  for(let round=0;round<12&&!s.restUntil;round++){
   for(let j=0;j<2;j++){
    player=j?'B':'A';
    const button=find(j,round%3===2?'Shelter ·':j?'Spark ·':'Echo ·');
    assert(button&&!button.disabled);
    const before=posts;
    await Promise.all([button.onclick(),button.onclick()]);
    await Promise.resolve();await Promise.resolve();
    assert.equal(posts,before+1);
    assert(find(0,'Stormhart ·').textContent===find(1,'Stormhart ·').textContent);
    if(s.restUntil)break;
   }
   now+=BEAT;for(const tick of ticks)tick();
  }
  assert(s.restUntil>0);assert(find(0,'rare prism!'));assert(!find(1,'rare prism!'));
  assert(find(1,'Your reward'));
  panels.forEach(p=>p.isConnected=false);for(const tick of ticks)tick();
  assert.equal(events.size,0);assert.equal(ticks.size,0);
 }finally{
  for(const [key,desc] of old)if(desc)Object.defineProperty(globalThis,key,desc);else Reflect.deleteProperty(globalThis,key);
 }
});
