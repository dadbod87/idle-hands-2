import {launch,apply,tier,ended,cue} from './watch.ts';
import assert from 'node:assert/strict';
const choices=['guard','strike','aid','tune'];
const policies={
 rush:()=>['strike','strike'],
 defend:()=>['guard','strike'],
 alert:s=>cue(s)===1?['strike','strike']:cue(s)===2?['tune','strike']:
    s.players.Mara.braced?['strike','guard']:['guard','strike'],
 rotate:s=>cue(s)===1?['strike','strike']:cue(s)===2?['tune','guard']:
    s.players.Mara.braced?['strike','guard']:['guard','strike'],
 improvise:(_,roll)=>[choices[roll()%4],choices[roll()%4]]
};
function simulate(strategy,depth,run){
 let seed=run*7297+depth;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};
 let s=launch();
 s.run=run;s.victories=2*depth;s.boss=14+depth*2;
 s.players.Mara.site=s.players.Finn.site='reef';
 assert.equal(tier(s),depth);
 while(!ended(s)){
  const [a,b]=strategy(s,rand);
  for(const [who,move] of [['Mara',a],['Finn',b]]){
   s=apply(s,who,s.rev,{type:'play',move},0,()=>rand()%100);
  }
 }
 assert(s.round<=20);
 return {win:s.boss===0,turns:s.round,hull:s.hull};
}
for(let depth=0;depth<3;depth++)for(const [name,fn] of Object.entries(policies)){
 const data=Array.from({length:100},(_,i)=>simulate(fn,depth,i+1));
 const average=k=>data.reduce((n,d)=>n+d[k],0)/data.length;
 if(name==='alert'||name==='rotate')assert.equal(average('win'),1);
 if(name==='defend'&&depth===2)assert.equal(average('win'),0);
 console.log(depth+1,name,average('win')*100+'%',average('turns'),average('hull'));
}
