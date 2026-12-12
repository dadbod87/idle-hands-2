import {achieved} from './charter.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {act,empty,board,canStep,fits,type State,type Move} from './coast.ts';
import {relocate,settle,type Registry,type Contribution} from './policy.ts';
import {points,links,route} from './geography.ts';
const start=()=>[0,1,2].reduce((s,id)=>act(s,{type:'survey',id}),empty());
function solve(s:State,path:number[]=[]):number[]|null{
 const d=s.dive!;
 if(d.room===3)return d.haul.some(Boolean)?path:null;
 for(const id of [d.room+1,d.room-4]){
  if(!canStep(d,id))continue;
  const solved=solve(act(s,{type:'step',id}),[...path,id]);
  if(solved)return solved;
 }
 return null;
}
function rack(round:number,path:number[]=[]):number[]|null{
 if(path.length===5)return path;
 for(let i=0;i<9;i++){
  const next=[...path,i];
  if(!fits(round,next))continue;
  const solved=rack(round,next);
  if(solved)return solved;
 }
 return null;
}
test('all routes follow roads, even when circling back',()=>{
 for(const a of points.keys())for(const b of points.keys()){
  let from=a;
  for(const to of route(a,b)){
   assert(links.some(l=>l.includes(from)&&l.includes(to)));
   from=to;
  }
  assert.equal(from,b);
 }
});
test('1,500 dives have a viable route with seals and salvage',()=>{
 for(let depth=0;depth<3;depth++)for(let n=0;n<500;n++){
  const s=start();s.dives=n;s.wins=[2,2,2];
  let current=act(s,{type:'dive',id:depth});
  assert.equal(board(current.dive!.seed,depth).filter(k=>k==='seal').length,2);
  const path=solve(current);
  assert(path);
  for(const id of path)current=act(current,{type:'step',id});
  assert.equal(act(current,{type:'abort'}),current);
  const result=act(current,{type:'leave',roll:99});
  assert.equal(result.wins[depth],3);
  assert(result.stock.reduce((a,b)=>a+b)>=10+depth);
  assert.equal(act(result,{type:'leave',roll:99}),result);
 }
});
test('locked depths, duplicate commands, aborted dives and revisits',()=>{
 const s=start();
 assert.equal(act(s,{type:'dive',id:1}),s);
 assert.equal(act(s,{type:'survey',id:0}),s);
 const d=act(s,{type:'dive',id:0});
 assert.equal(act(d,{type:'step',id:8},s.rev),d);
 const [a,b,c]=solve(d)!;
 let next=d;
 for(const id of [a,b,c,b,c])next=act(next,{type:'step',id});
 assert.equal(next.dive!.keys,1);
 assert.equal(next.dive!.haul.reduce((a,b)=>a+b),1);
 assert.deepEqual(act(next,{type:'abort'}).stock,s.stock);
});
test('twelve ledgers, every design, all three works without a dive',()=>{
 let s=start();
 const doMove=(move:Move)=>{
  const next=act(s,move);assert.notEqual(next,s);s=next;
 };
 for(let book=0;book<12;book++){
  while(Math.min(...s.stock)<3)doMove({type:'weave',path:rack(s.gathers)!});
  for(const id of [0,1,2]){
   doMove({type:'make',id});
   doMove({type:'ship',id});
   assert.equal(act(s,{type:'ship',id}),s);
  }
  doMove({type:'bind'});
  if(book<6)doMove({type:'choose',id:book});
 }
 for(let i=0;i<3;i++)doMove({type:'restore'});
 assert.equal(s.relics,6);assert.equal(s.restored,3);
 doMove({type:'home',id:1});doMove({type:'home',id:2});
 assert.deepEqual(s.display,[0,1,2,3,4,5]);
});
test('damage, support and guard get private rolls once each, proximity receives none',()=>{
 const roster:Contribution[]=['damage','guard','aid','nearby','objective'].map((credit,i)=>({resident:String(i),credit:credit as Contribution['credit'],active:i!==4}));
 const rolls=[9,10,0];
 const history=settle(new Map(),'e1',0,[...roster,roster[0]],()=>rolls.shift()!);
 assert.deepEqual(history.get('e1')?.map(r=>[r.resident,r.pearl]),[['0',true],['1',false],['2',true]]);
 assert.equal(settle(history,'e1',2,[],()=>assert.fail()),history);
 assert.equal(rolls.length,0);
});
test('two residents race for one plot, one moves, old deed stays valid on failure',()=>{
 let reg:Registry={lots:new Map(),rooms:new Map(),revision:0};
 const cities=new Set(['A','B','C']),catalog=new Map([['a','A'],['b','B']]);
 const move=(owner:string,city:string,lot:string|null,rev=reg.revision)=>relocate(reg,rev,owner,city,cities,lot,catalog);
 reg=move('nick','A','a');
 assert.equal(move('sam','A','a',0),reg);
 assert.equal(move('sam','A','a'),reg);
 reg=move('sam','B','b');
 assert.equal(move('nick','B','b'),reg);
 assert.equal(reg.lots.get('a'),'nick');
 reg=move('nick','B',null);
 assert.equal(move('nick','B',null),reg);
 assert.equal(move('nick','D',null),reg);
 reg=move('nick','C',null);
 assert.equal(move('nick','A',null),reg);
});
test('a pearl lights the estate, duplicates convert, failed escapes never roll',()=>{
 let s=start();
 for(const roll of [9,0,10]){
  s=act(s,{type:'dive',id:0});
  assert.equal(act(s,{type:'leave',roll}),s);
  for(const id of solve(s)!)s=act(s,{type:'step',id});
  const stars=s.relics+Number(s.dive!.relic)+Number(achieved(s.dive!,board(s.dive!.seed,0)));
  s=act(s,{type:'leave',roll});
  assert.equal(s.glow,0);
  assert.equal(s.relics,stars+(roll===0?2:0));
 }
 assert.deepEqual(s.pearls,[2,0,0]);
 s.relics=5;
 s=act(s,{type:'exchange',id:2});
 assert.equal(s.glow,2);assert.equal(s.relics,0);
});
test('each issued charter can be completed through normal movement',()=>{
 const seen=new Set<number>();
 for(let i=0;i<150;i++){
  const s=start();s.wins=[2,2,2];s.dives=i;
  const first=act(s,{type:'dive',id:i%3});
  seen.add(first.dive!.charter);
  const queue=[first],visited=new Set<string>();
  let won=false;
  for(const current of queue){
   const d=current.dive!;
   if(d.room===3){
    if(act(current,{type:'leave',roll:99}).medals[d.depth]===1){won=true;break}
    continue;
   }
   for(const id of [d.room+1,d.room-4,d.room-1,d.room+4]){
    if(!canStep(d,id))continue;
    const next=act(current,{type:'step',id}),step=next.dive!;
    const key=[id,step.air,...[...step.visited].sort()].join(',');
    if(!visited.has(key)){visited.add(key);queue.push(next)}
   }
  }
  assert(won,'No route on dive '+i);
 }
 assert.equal(seen.size,7);
});
