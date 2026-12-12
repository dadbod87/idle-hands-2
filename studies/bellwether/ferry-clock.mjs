import {writeFileSync,readFileSync,mkdirSync,existsSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {strict as assert} from 'node:assert';
import {newPier,contribute,phase,boardFerry,BUILD_MS} from './ferry.ts';

const dir='.local/ferry-rehearsal';
mkdirSync(dir,{recursive:true});
const path=dir+'/funding.json';
const last={owner:'sorrel',request:'two',material:'brass',count:4};
if(!existsSync(path)){
 const start=newPier({iona:{timber:7,brass:0},sorrel:{timber:0,brass:5}});
 const timber=contribute(start,{owner:'iona',request:'one',material:'timber',count:6},true,Date.now());
 const funded=contribute(timber.project,last,true,Date.now());
 assert.equal(funded.status,'paid');
 writeFileSync(path,JSON.stringify(funded.project),{flag:'wx'});
}
const read=()=>JSON.parse(readFileSync(path,'utf8'));
const deadline=read().deadline;
function observe(){
 const p=read(),now=Date.now(),ready=now>=deadline;
 assert.equal(p.receipts.length,2);
 assert.equal(p.deadline,p.receipts[1].at+BUILD_MS);
 assert.equal(contribute(p,last,true,now).status,'replay');
 assert.equal(boardFerry(p,now,'steps',true),ready?'landing':null);
 assert.equal(boardFerry(p,now,'landing',true),ready?'steps':null);
 assert.equal(boardFerry(p,now,'away',true),null);
 assert.equal(boardFerry(p,now,'steps',false),null);
 assert.equal(p.stock.iona.timber,1);assert.equal(p.stock.sorrel.brass,1);
 const event={checkedAt:new Date(now),opens:new Date(deadline),elapsed:now-p.receipts[1].at,phase:phase(p,now)};
 console.log(JSON.stringify(event));
 writeFileSync(dir+'/last.json',JSON.stringify(event));
}
observe();
if(!process.argv.includes('--once')){
 for(const offset of [-5*3600000,-2*3600000,-60000,0]){
  const target=deadline+offset;
  if(Date.now()>=target)continue;
  while(Date.now()<target)await delay(Math.min(60000,target-Date.now()));
  observe();
 }
}
