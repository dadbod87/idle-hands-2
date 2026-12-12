import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {fits} from './coast.ts';
import {order} from './glass.ts';
import {createWorkshop} from '../../src/game/live-workshop.ts';

const address='http://127.0.0.1:4289/';
const root=process.env.IH2_SOLO_EXTRACTED;
assert(root,'Set IH2_SOLO_EXTRACTED to the extracted package');
const server=spawn(process.execPath,['start.mjs','--no-open'],{cwd:root,stdio:['ignore','pipe','inherit']});
let browser;
try{
 await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server did not start')})]);
 browser=await chromium.launch({channel:'chrome'});
 for(const [width,height,look,headwear] of [[1440,900,'bea','clerk'],[390,844,'casey','inkwood'],[320,568,'aster','valve'],[844,390,'devon','brass']]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<1000});
  const errors=[];
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(address))errors.push(r.url())});
  await p.addInitScript(record=>{
   if(window.top!==window)return;
   for(const [k,v] of Object.entries(record))if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v));
  },{
   'ih2:pilot-position:v1':{version:1,room:'square',position:{x:24,y:25}},
   'ih2:workshop:v2':createWorkshop(Date.now()),
   'ih2:browser-resident:v1':{version:3,name:'Avery',look,headwear,story:'maker'}
  });
  await p.goto(address);
  const state=()=>p.evaluate(()=>['ih2:pilot-position:v1','ih2:workshop:v2','ih2:browser-resident:v1'].map(k=>localStorage.getItem(k)));
  const snap=name=>p.screenshot({path:'.local/'+name+width+'.png'});
  await p.waitForFunction(()=>window.__pilot?.metrics().ready);
  await p.click('#places');
  const initial=await state();
  await snap('road');
  const search=p.locator('#panel-body input').first();
  await search.fill('quay');
  await p.locator('[data-coastal-trip]').waitFor();
  await search.fill('timber');
  assert.equal(await p.locator('[data-coastal-trip]').isVisible(),false);
  await search.fill('');
  const enter=()=>p.click('[data-coastal-trip]');
  const back=()=>p.getByRole('button',{name:'Return to Places'}).click();
  const coast=p.frameLocator('iframe');
  await enter();
  await coast.locator('#go').waitFor();
  await snap('arrival');
  assert.deepEqual(await coast.locator('#hero image').evaluateAll(images=>images.map(i=>i.getAttribute('href'))),['/art/travelers/resident-'+look+'.svg','/art/headwear/'+headwear+'.svg']);
  for(let i=0;i<3;i++){
   await coast.locator('#go').click();
   await coast.locator('[data-action="survey"]').click();
   if(i===0){await back();await enter()}
  }
  await back();
  assert.deepEqual(await state(),initial);
  assert.match(await p.locator('[data-coastal-trip]').innerText(),/Chart earned/);
  await p.click('[aria-label="Close panel"]');
  await p.click('#journal');
  await p.click('[data-coastal-journal] summary');
  const chart=p.locator('[data-coastal-journal] img');
  await chart.scrollIntoViewIfNeeded();
  await chart.evaluate(img=>img.decode());
  await snap('survey');
  await p.reload();
  await p.waitForFunction(()=>window.__pilot?.metrics().ready);
  await p.click('#places');
  assert.match(await p.locator('[data-coastal-trip]').innerText(),/Chart earned/);
  await exerciseKiln(p,coast,enter,back,snap);
  assert.deepEqual(errors,[]);
  console.log(width,'passed',look,headwear);
  await p.close();
 }
}finally{
 server.kill();
 await browser?.close();
}
function solve(round,path=[]){
 if(path.length===5)return path;
 for(let i=0;i<9;i++){
  const next=[...path,i];
  if(!fits(round,next))continue;
  const route=solve(round,next);
  if(route)return route;
 }
}
async function exerciseKiln(p,coast,enter,back,snap){
 // Replay legal inputs to reach the artisan tier with dedicated test supplies.
 const commands=[{type:'home',id:0}];
 for(let i=0;i<5;i++)commands.push({type:'weave',path:solve(i)});
 for(let book=0;book<2;book++){
  for(let id=0;id<3;id++)commands.push({type:'make',id},{type:'ship',id});
  commands.push({type:'bind'},{type:'choose',id:book});
 }
 await p.evaluate(cmds=>{
  const key='ih2.study.bellwether.v1';
  localStorage.setItem(key,JSON.stringify([...JSON.parse(localStorage.getItem(key)),...cmds]));
 },commands);
 const action=(name,id)=>coast.locator('[data-action="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]'));
 const open=async()=>{
  await enter();
  await coast.locator('#places').click();
  await action('travel',7).click();
  await action('kiln').click();
 };
 await open();
 assert(await action('fire').isDisabled());
 await coast.locator('#finish').selectOption('1');
 for(const [id,value] of Array.from(order(0).bits).entries())if(value==='1')await action('tile',id).click();
 await snap('kiln');
 assert(await coast.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await action('fire').click();
 await coast.locator('dialog').waitFor({state:'hidden'});
 await back();
 await open();
 assert.match(await coast.locator('.gallery').innerText(),/Displayed/);
 await back();
}
