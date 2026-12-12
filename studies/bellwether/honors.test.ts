import test from 'node:test';
import assert from 'node:assert/strict';
import {launch,apply,view,validSave,ended,moves,type Watch} from './watch.ts';
import {score,fresh} from './honors.ts';

function reef(run:number,wins:number){
 let s=launch();
 s.run=run;s.victories=wins;s.boss=14+2*Math.min(2,Math.floor(wins/2));
 for(const name of ['Mara','Finn'] as const)s=apply(s,name,s.rev,{type:'walk',to:'reef'},1,()=>assert.fail());
 assert(validSave(s));
 return s;
}
function round(s:Watch,a:typeof moves[number],b:typeof moves[number]){
 const first=apply(s,'Mara',s.rev,{type:'play',move:a},1,()=>assert.fail());
 return apply(first,'Finn',first.rev,{type:'play',move:b},2,()=>99);
}
test('shared bests require both people, do not regress and never replace personal rewards',()=>{
 const initial=reef(1,0);
 assert.deepEqual(view(initial,'Finn',1).honors,fresh());
 const a=round(initial,'guard','strike');
 assert.equal(view(a,'Mara',2).roles,1);
 const b=round(a,'strike','strike');
 const c=round(b,'tune','tune');
 assert.deepEqual(c.honors,[1,1,1]);
 assert.equal(c.players.Mara.haul.length,1);
 assert.equal(c.players.Finn.haul.length,1);
 assert(validSave(JSON.parse(JSON.stringify(c))));
 assert(!validSave({...c,honors:[3,0,1]}));
 assert(!validSave({...c,honors:[1,0,-1]}));
 assert(!validSave({...c,honors:[1,0,0.5]}));
 const d=apply(c,'Mara',c.rev,{type:'again'},3,()=>assert.fail());
 assert.deepEqual(d.honors,c.honors);
 assert.equal(view(d,'Finn',3).roles,0);
 assert.deepEqual(score([3,2,1],['Mara','Finn'],c.credits,6,1,1),[3,2,1]);
 assert.deepEqual(score(fresh(),['Mara','Finn'],c.credits.filter(m=>m.resident==='Mara'),2,10,1),fresh());
});
test('all three gold honors are attainable without gear on real late-game patterns',()=>{
 const routes=new Map<number,string>();
 for(let run=5;run<=10;run++){
  const stack:[Watch,string[]][]=[[reef(run,4),[]]];
  const seen=new Set<string>();
  for(let i=0;i<stack.length;i++){
   const [s,path]=stack[i];
   if(path.length>=5||ended(s))continue;
   const key=[s.round,s.hull,s.boss,s.players.Mara.braced,s.players.Finn.braced,...new Set(s.credits.map(c=>c.resident+c.credit).sort())].join('|');
   if(seen.has(key))continue;
   seen.add(key);
   for(const a of moves)for(const b of moves){
    const next=round(s,a,b);
    const history=[...path,a+'/'+b];
    if(!ended(next))stack.push([next,history]);
    else next.honors?.forEach((rank,id)=>{
     if(rank===3&&!routes.has(id))routes.set(id,[run,...history].join(' '));
    });
   }
   if(routes.size===3)return;
  }
 }
 assert.equal(routes.size,3,JSON.stringify([...routes]));
});
