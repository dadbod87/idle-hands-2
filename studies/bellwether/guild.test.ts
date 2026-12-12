import test from 'node:test';
import assert from 'node:assert/strict';
import {act,empty,type State,type Move} from './coast.ts';
import {sponsorLog} from './orders-fixture.ts';
import {banner,dyes,cuts,emblems,permits,seals,guildJobs} from './guild.ts';
const claim=(id:number,order:number,bonus=1):Move=>({type:'sign',id,order,bonus});
test('trade credits work done before joining, never from a duplicate delivery',()=>{
 const {s,moves}=sponsorLog(4);
 let state=s;
 for(let n=0;n<3;n++){
  const move=claim(0,n);
  const after=act(state,move);
  assert.equal(act(after,move),after);
  assert.equal(act(state,move,state.rev-1),state);
  assert.equal(after.stock[1],state.stock[1]+1);
  assert.equal(seals(after),n+1);
  state=after;moves.push(move);
 }
 assert.equal(guildJobs(state)[0].need,5);
 assert.equal(act(state,claim(0,3)),state);
 assert.equal(act(state,claim(1,0)),state);
 const style={mark:3,dye:2,cut:1};
 const fly:Move={type:'fly',style};
 const dressed=act(state,fly);
 assert.deepEqual(dressed.livery,style);
 assert.equal(act(dressed,fly),dressed);
 const move:Move={type:'home',id:2};
 const relocated=act(dressed,move);
 assert.deepEqual(relocated.livery,style);
 assert.deepEqual(relocated.guild,[3,0,0]);
 assert.deepEqual([...moves,fly,move].reduce((a:State,m)=>act(a,m),empty()),relocated);
 assert.equal(act(relocated,{type:'fly',style:null}).livery,null);
});
test('independent guild routes can each reach the final milestone and keep earning',()=>{
 for(let i=0;i<3;i++){
  let s=empty();
  for(let k=0;k<40;k++){
   const target=guildJobs(s)[i].need;
   if(i===0)s.book=target;
   if(i===1)s.glass.completed=target;
   if(i===2){s.wins[0]=Math.ceil(target/2);s.medals[0]=Math.floor(target/2)}
   assert.equal(act(s,claim(i,k,3)),s);
   s=act(s,claim(i,k));
   assert.equal(seals(s),k+1);
   assert(!guildJobs(s)[i].ready);
  }
 }
});
test('all 192 designs are distinct, invalid, locked and homeless requests fail',()=>{
 const marks=new Set();
 const s=empty();
 for(const dye of dyes.keys())for(const mark of emblems.keys())for(const cut of cuts.keys()){
  const l={dye,mark,cut};
  assert(permits(l,18));
  assert.equal(act(s,{type:'fly',style:l}),s);
  marks.add(banner(l));
 }
 assert.equal(marks.size,192);
 s.home=0;
 for(const n of [-1,0.5,NaN,undefined,999,7]){
  assert.equal(act(s,{type:'fly',style:{dye:n as number,cut:0,mark:0}}),s);
 }
});
