// Run after portable-solo.mjs in an isolated browser context. Earn the first
// 24 points through normal commands, then collect the last six by keyboard.
import {chromium} from 'playwright';
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {createWorkshop,applyWorkshop,REGEN_MS} from '../src/game/live-workshop.ts';
const day=REGEN_MS*6,then=Date.now()-5*day;
let state=createWorkshop(then);
for(let i=0;i<4;i++){
 const receipt=applyWorkshop(state,{kind:'gather',resource:'scrap',id:'promotion-'+i,expectedRevision:state.revision},then+i*day);
 assert.ok(receipt.ok,receipt.message);
 state=receipt.state;
}
assert.equal(state.skills.gathering,24);
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,1280]){
  const p=await browser.newPage({viewport:{width,height:width===320?640:800},offline:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(18000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(s=>{if(!localStorage.getItem('ih2:workshop:v2'))localStorage.setItem('ih2:workshop:v2',JSON.stringify(s))},state);
  await p.goto(pathToFileURL('.local/Portable/Play.html').href);
  await p.waitForFunction(()=>window.__pilot?.metrics().ready);
  await p.locator('#journal').click();
  await p.getByText('Skills & town progress',{exact:true}).click();
  const travel=p.locator('[data-discipline="gathering"] button');
  console.log(width,await travel.innerText());
  await travel.press('Enter');
  const collect=p.locator('[data-collect]');
  await collect.waitFor({timeout:13000});
  await collect.press('Enter');
  await p.locator('.collection-promotion').waitFor({timeout:2500});
  await collect.hover();
  assert.equal(await collect.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(225, 219, 200)');
  await collect.press('Enter');
  assert.equal(await p.locator('.collection-promotion').count(),1);
  await p.screenshot({path:'.local/promotion-'+width+'.png'});
  const status=p.locator('.collection-status');
  assert.match(await status.innerText(),/Saved\.[\s\S]*Gathering level 2 · Twig Inspector!/);
  assert.ok(await p.locator('.collection-status-wrap').evaluate(el=>el.scrollHeight<=el.clientHeight+1));
  console.log(width,'saved rank shown once, no receipt overflow');
  await p.reload();
  await p.waitForFunction(()=>window.__pilot?.metrics().ready);
  assert.equal(await p.evaluate(()=>window.__pilot.workshop().skills.gathering),30);
  assert.equal(await p.locator('.collection-promotion').count(),0);
  assert.deepEqual(errors,[]);
  await p.close();
 }
}catch(e){await browser.contexts().at(-1).pages()[0].screenshot({path:'.local/promotion-error.png'});throw e;}finally{await browser.close()}
