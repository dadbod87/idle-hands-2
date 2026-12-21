// Exercise two file kits at exactly the same file URL and a disposable browser
// profile. Never open a user's profile. The legacy planter is a synthetic fixture.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {cp,mkdtemp,rm,stat,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createWorkshop,applyWorkshop,RESOURCE_IDS} from '../src/game/live-workshop.ts';

const [oldKit,newKit]=process.argv.slice(2);
assert(oldKit&&newKit&&resolve(oldKit)!==resolve(newKit));
for(const folder of [oldKit,newKit])assert((await stat(join(folder,'Play.html'))).isFile());
await mkdir('.local',{recursive:true});
const scratch=await mkdtemp(resolve('.local/upgrade-'));
const installed=join(scratch,'installed');
const profile=join(scratch,'profile');
const game=pathToFileURL(join(installed,'Play.html')).href;
const hour=3600000;
let time=Date.now()-10000,stock=createWorkshop(time);
function stage(action){
 const next=applyWorkshop(stock,{...action,expectedRevision:stock.revision,id:'old-'+stock.revision},time);
 assert(next.ok,next.message);stock=next.state;
}
for(const resource of RESOURCE_IDS)stage({kind:'gather',resource});
stage({kind:'craft',recipe:'planter'});time+=5000;stage({kind:'claim'});
stage({kind:'place',slot:'north-west',prop:'planter'});

async function visit(label,work){
 const browser=await chromium.launchPersistentContext(profile,{channel:'chrome',offline:true,
  viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'});
 const p=browser.pages()[0]??await browser.newPage(),errors=[];
 p.setDefaultTimeout(15000);
 p.on('pageerror',error=>errors.push(error.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
 try{
  if(label==='before')await p.addInitScript(s=>{
   if(localStorage.getItem('ih2:workshop:v2'))throw Error('Expected new profile');
   localStorage.setItem('ih2:workshop:v2',JSON.stringify(s));
  },stock);
  await p.goto(game);
  await p.waitForFunction(()=>window.__pilot?.metrics().ready);
  const read=async()=>{
   const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('ih2:workshop:v2')));
   const {job,inventory,stats,placements,revision,owned}=state;
   return {job,inventory,stats,placements,revision,owned};
  };
  const open=async()=>{await p.tap('#journal');await p.tap('[data-activity-open=bench]');};
  await work(p,read,open);
  await p.screenshot({path:join(scratch,label+'.png')});
  assert.deepEqual(errors,[]);
  console.log(label,'checked');
 }catch(e){await p.screenshot({path:join(scratch,label+'-error.png')});throw e;}
 finally{await browser.close();}
}
console.log(scratch);
let before;
await cp(oldKit,installed,{recursive:true});
await visit('before',async(p,read,open)=>{
 await open();
 await p.tap('[data-craft=planter]');
 await p.waitForFunction(()=>!!window.__pilot.workshop().job);
 before=await read();
 assert.equal(before.job.readyAt-before.job.startedAt,8*hour);
 assert.equal(before.placements['north-west'],'planter');
 assert.equal(before.revision,stock.revision+1);
});
// Remove only this invocation's generated copy, leaving its Chrome profile.
await rm(installed,{recursive:true});
await cp(newKit,installed,{recursive:true});
await visit('after',async(p,read,open)=>{
 assert.deepEqual(await read(),before);await open();await p.tap('[data-lunch-break]');
 await p.tap('[data-swim=up]');await p.waitForTimeout(300);await p.tap('[data-swim=left]');
 await p.getByRole('button',{name:'Next pool',exact:true}).tap();
 await p.locator('[data-round="2"]').waitFor();
 assert.deepEqual(await read(),before);
 await p.reload();await p.waitForFunction(()=>window.__pilot?.metrics().ready);
 await open();await p.tap('[data-lunch-break]');
 await p.locator('[data-round="2"]').waitFor();
 assert.deepEqual(await read(),before);
});
// Lunch break is explicitly scoped to a tab. A reload keeps the pool, a
// new browser starts at pool one. Neither may change persistent holdings.
await visit('return',async(p,read,open)=>{
 await open();await p.tap('[data-lunch-break]');
 await p.locator('[data-round="1"]').waitFor();
 assert.deepEqual(await read(),before);
});
console.log('Same eight-hour job, stock, furniture, stats and revision across cold visits. Puzzle restarts in a new tab.');
