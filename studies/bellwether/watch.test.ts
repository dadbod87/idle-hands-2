import assert from 'node:assert/strict';
import test from 'node:test';
import {apply,cue,ended,launch,view,validSave,type Name,type Action,type Watch,tier} from './watch.ts';
import {BUILD_MS,boardFerry,contribute} from './ferry.ts';
const step=(s:Watch,n:Name,a:Action,at=1000,draw=()=>90)=>apply(s,n,s.rev,a,at,draw);
test('one shared opening, separate crew stock, duplicate and stale funding',()=>{
 let s=launch();
 const pay={type:'fund',count:3,material:'timber'} as const;
 assert.equal(step(s,'Mara',pay),s);
 for(const who of ['Mara','Finn'] as const){
  s=step(s,who,{type:'walk',to:'pier'});
  const rev=s.rev;
  s=step(s,who,pay);
  assert.equal(apply(s,who,rev,pay,1000,()=>0),s);
  s=step(s,who,{type:'fund',material:'brass',count:2});
  s=step(s,who,{type:'walk',to:'steps'});
 }
 const open=1000+BUILD_MS;
 assert.equal(s.project.deadline,open);
 assert(validSave(JSON.parse(JSON.stringify(s))));
 assert.equal(s.project.stock.Mara.timber,1);
 const q=s.project.receipts[0];
 assert.equal(contribute(s.project,q,true,open).status,'replay');
 assert.equal(contribute(s.project,{...q,count:2},true,open).status,'conflict');
 assert.equal(boardFerry(s.project,open,'steps',false),null);
 assert.equal(boardFerry(s.project,open,'away',true),null);
 assert.equal(step(s,'Mara',{type:'board'},open-1),s);
 s=step(s,'Mara',{type:'board'},open);
 s=step(s,'Mara',{type:'survey'},open);
 assert.equal(s.players.Mara.charts,1);
 assert.equal(s.players.Finn.charts,0);
 assert.equal(step(s,'Mara',{type:'walk',to:'steps'},open),s);
 s=step(s,'Mara',{type:'board'},open+100);
 assert.equal(s.players.Mara.site,'steps');
 assert.equal(view(s,'Finn',open+1e7).phase,'open');
});
function reef(){
 let s=launch();
 for(const who of ['Mara','Finn'] as const)s=step(s,who,{type:'walk',to:'reef'});
 return s;
}
test('moves stay private, waiting resident can leave and all failed fights pay nothing',()=>{
 let s=reef();
 s=step(s,'Mara',{type:'play',move:'tune'});
 assert(!JSON.stringify(view(s,'Finn',0)).includes('tune'));
 assert.equal(step(s,'Mara',{type:'play',move:'guard'}),s);
 s=step(s,'Mara',{type:'withdraw'});
 while(!ended(s)){
  for(const n of ['Mara','Finn'] as const)s=step(s,n,{type:'play',move:'aid'},0,()=>assert.fail());
 }
 assert.equal(s.hull,0);
 assert.equal(s.players.Mara.haul.length,0);
});
test('separate personal finds survive rematch, reload, missed claim and repeated collection',()=>{
 let s=reef(),draws=0;
 for(let run=0;run<9;run++){
  while(!ended(s)){
   const signal=cue(s);
   s=step(s,'Mara',{type:'play',move:signal===1?'strike':signal===2?'tune':'guard'});
   s=step(s,'Finn',{type:'play',move:'strike'},1000,()=>++draws%2?0:99);
  }
  assert.equal(s.boss,0);
  assert.equal(tier(s),Math.min(2,Math.floor(run/2)));
  assert.equal(draws,2*(run+1));
  assert.equal(view(s,'Mara',0).me.haul.length,1);
  assert.equal(view(s,'Mara',0).me.haul[0].pearl,false);
  assert.equal(view(s,'Finn',0).me.haul[0].pearl,true);
  s=step(s,'Mara',{type:'collect'});
  assert.equal(step(s,'Mara',{type:'collect'}),s);
  s=step(s,'Mara',{type:'again'});
  s=JSON.parse(JSON.stringify(s));
 }
 assert.equal(s.players.Finn.haul.length,9);
 const rev=s.rev;
 s=step(s,'Finn',{type:'collect'});
 assert.equal(apply(s,'Finn',rev,{type:'collect'},0,()=>0),s);
 assert.equal(s.players.Finn.pearls,1);
 assert.equal(s.players.Mara.cargo,27);
});
test('one active fitting per seat, no duplicate charge and cosmetic prices checked',()=>{
 let s=step(launch(),'Finn',{type:'walk',to:'pier'});
 const fit={type:'fit',item:'wind'} as const;
 assert.equal(step(s,'Finn',fit),s);
 s.players.Finn.cargo=21;
 s.players.Finn.pearls=1;
 s=step(s,'Finn',fit);
 assert.equal(step(s,'Finn',fit),s);
 s=step(s,'Finn',{type:'fit',item:'oak'});
 s=step(s,'Finn',fit);
 assert.equal(s.players.Finn.cargo,15);
 assert.equal(s.players.Mara.fitting,null);
 assert.equal(view(s,'Mara',0).peerFitting,'wind');
 assert.equal(step(s,'Finn',{type:'dye',id:1,payment:'free'}),s);
 s=step(s,'Finn',{type:'dye',id:1,payment:'cargo'});
 s=step(s,'Finn',{type:'dye',id:2,payment:'pearl'});
 s=step(s,'Finn',{type:'dye',id:1,payment:'free'});
 assert.equal(s.players.Finn.cargo+s.players.Finn.pearls,0);
 assert.equal(s.players.Finn.sail,1);
});
test('modifiers actually change the expected round, support earns a roll',()=>{
 let s=reef();
 s.victories=2;
 s.players.Mara.fitting='oak';
 s.players.Finn.fitting='wind';
 s=step(step(s,'Mara',{type:'play',move:'guard'}),'Finn',{type:'play',move:'strike'});
 assert.equal(s.hull,10);
 s=step(step(s,'Mara',{type:'play',move:'guard'}),'Finn',{type:'play',move:'strike'});
 assert.equal(s.boss,7);
 s.hull=5;s.players.Mara.fitting='chime';
 s=step(step(s,'Mara',{type:'play',move:'tune'}),'Finn',{type:'play',move:'guard'});
 assert.equal(s.hull,6);
 s.players.Mara.fitting='kit';
 s=step(step(s,'Mara',{type:'play',move:'aid'}),'Finn',{type:'play',move:'guard'});
 // Repair restores 6 to 10 before a fatigued block stops 2 of 5.
 assert.equal(s.hull,7);
 assert.equal(view(s,'Finn',0).block,2);
 assert.equal(view(s,'Mara',0).block,6);
 s=step(step(s,'Mara',{type:'play',move:'guard'}),'Finn',{type:'play',move:'strike'});
 assert.equal(s.players.Mara.haul.length,1);
});
test('simultaneous choices resolve once, delayed packets cannot cross a turn or withdrawal',()=>{
 const s=reef(),a={type:'play',move:'guard',run:1,round:0,actions:1} as const;
 const b={...a,move:'strike'} as const;
 const first=step(s,'Mara',a);
 const round=apply(first,'Finn',s.rev,b,0,()=>0);
 assert.equal(round.round,1);
 assert.equal(apply(round,'Finn',s.rev,b,0,()=>0),round);
 const canceled=step(first,'Mara',{type:'withdraw'});
 assert.equal(apply(canceled,'Mara',s.rev,a,0,()=>0),canceled);
});
test('invalid ferry deadlines or inconsistent cargo cannot overwrite a local save',()=>{
 const s=launch();
 assert(validSave(s));
 assert(!validSave({...s,project:{...s.project,deadline:1}}));
 assert(!validSave({...s,rev:1}));
 s.players.Finn.cargo=-1;
 assert(!validSave(s));
});
test('one primary home across shores, no remote or stale purchases, upgrades follow relocation',()=>{
 let s=launch();
 s.players.Mara.cargo=s.players.Finn.cargo=12;
 const settle={type:'settle',lot:0,release:null} as const;
 assert.equal(step(s,'Mara',{...settle,lot:4}),s);
 assert.equal(step(s,'Mara',{type:'room',town:'isle'}),s);
 s=step(s,'Mara',settle);
 assert.equal(apply(s,'Finn',0,settle,1000,()=>0),s);
 assert.equal(step(s,'Finn',settle),s);
 assert.equal(s.players.Finn.cargo,12);
 s=step(s,'Finn',{...settle,lot:1});
 s=step(s,'Mara',{type:'landscape',feature:'trees'});
 s=step(s,'Mara',{type:'landscape',feature:'lights'});
 assert.equal(step(s,'Mara',{...settle,lot:1,release:0}),s);
 assert.equal(step(s,'Mara',{...settle,lot:2}),s);
 s=step(s,'Mara',{type:'room',town:'quay'});
 assert.equal(step(s,'Mara',{type:'room',town:'quay'}),s);
 s.players.Mara.site='landing';
 assert.equal(step(s,'Mara',{...settle,lot:4,release:0}),s);
 s=step(s,'Mara',{type:'survey'});
 s=step(s,'Mara',{type:'room',town:'isle'});
 s=step(s,'Mara',{...settle,lot:4,release:0});
 assert.deepEqual(s.players.Mara.home,{lot:4,trees:true,lights:true,rooms:['quay','isle']});
 assert.equal(s.players.Mara.cargo,0);
 assert.equal(s.players.Finn.home?.lot,1);
 assert(validSave(s));
 s=step(s,'Finn',{...settle,release:1});
 assert.equal(s.players.Finn.home?.lot,0);
 assert(!Object.hasOwn(view(s,'Finn',0).neighbor,'rooms'));
});
