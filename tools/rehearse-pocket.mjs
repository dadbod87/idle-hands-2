// Reopen a local synthetic save at real crop deadlines. Never change the clock.
import {mkdirSync,readFileSync,writeFileSync,existsSync,renameSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {createWorkshop,applyWorkshop,loadWorkshop,isCurrentWorkshop} from '../src/game/live-workshop.ts';
import {pocketNote} from '../src/game/maker-pocket.ts';
const root='.local/maker-return';
mkdirSync(root,{recursive:true});
const file=root+'/garden.json';
const save=state=>{
 assert(isCurrentWorkshop(state));
 writeFileSync(file+'.tmp',JSON.stringify(state),{flush:true});
 renameSync(file+'.tmp',file);
};
const command=(s,action,bed)=>({kind:'garden',gardenAction:action==='plant'?{action,bed,crop:bed===2?'marigold':'radish'}:{action,bed},id:'pocket-'+action+'-'+bed,expectedRevision:s.revision});
const read=()=>JSON.parse(readFileSync(file,'utf8'));
if(!existsSync(file)){
 const now=Date.now();
 let s=createWorkshop(now);
 for(let bed=0;bed<3;bed++){
  const result=applyWorkshop(s,command(s,'plant',bed),now);
  assert(result.ok);s=result.state;
  assert.equal(applyWorkshop(s,command(s,'harvest',bed),now).ok,false);
 }
 save(s);
 console.log('Planted',new Date(now),s.garden.beds.map(b=>new Date(b.readyAt)));
}
for(let i=0;i<3;i++){
 const bed=read().garden.beds[i];
 if(!bed)continue;
 const before=Date.now();
 if(before<bed.readyAt){
  assert.equal(pocketNote(read(),'garden',before).readyAt,bed.readyAt);
  assert.equal(applyWorkshop(read(),command(read(),'harvest',i),before).ok,false);
 }
 if(process.argv.includes('--once')&&before<bed.readyAt)break;
 while(Date.now()<bed.readyAt)await delay(Math.min(60000,bed.readyAt-Date.now()));
 const now=Date.now(),s=loadWorkshop(read(),now).state;
 assert(isCurrentWorkshop(s));
 assert.deepEqual(s.garden.beds[i],bed);
 const note=pocketNote(s,'garden',now);
 assert.equal(note.text,'Bed '+(i+1)+' · '+bed.crop+' ready');
 const take=command(s,'harvest',i);
 const result=applyWorkshop(s,take,now);
 assert(result.ok);
 const again=applyWorkshop(result.state,take,now);
 assert.deepEqual(again.state.garden.produce,result.state.garden.produce);
 assert.equal(result.state.garden.harvested[bed.crop],s.garden.harvested[bed.crop]+1);
 save(result.state);
 console.log(JSON.stringify({event:note.text,elapsed:now-bed.plantedAt,deadline:bed.readyAt,observed:now,produce:result.state.garden.produce}));
}
console.log('Current',pocketNote(read(),'garden',Date.now()));
