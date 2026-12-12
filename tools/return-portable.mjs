// Separate disposable Chrome profile. Close the whole browser between real deadlines.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdtempSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const profile=resolve(mkdtempSync('.local/return-chrome-'));
const url=pathToFileURL(resolve(process.argv[2]??'.local/Portable/Play.html')).href;
async function visit(label,action){
 const ctx=await chromium.launchPersistentContext(profile,{channel:'chrome',viewport:{width:360,height:720},hasTouch:true,reducedMotion:'reduce',offline:true});
 const page=ctx.pages()[0]??await ctx.newPage();
 page.setDefaultTimeout(24000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
 try{
  await page.goto(url);
  await page.waitForFunction(()=>window.__pilot?.metrics().ready);
  const garden=()=>page.evaluate(()=>window.__pilot.workshop().garden);
  const travel=async()=>{
   await page.tap('#journal');
   console.log(label,await page.locator('[data-pocket-route]').innerText());
   await page.tap('[data-pocket-route] button');
   await page.waitForSelector('[data-garden-facts]');
  };
  await action(page,travel,garden);
  await page.screenshot({path:profile+'-'+label+'.png'});
  assert.deepEqual(errors,[]);
 }catch(e){
  console.log(errors,await page.locator('body').innerText().then(t=>t.slice(-900)));
  throw e;
 }finally{await ctx.close()}
}
let beds;
await visit('start',async(p,travel,garden)=>{
 await p.tap('#bag');
 await p.tap('[data-bag-pocket=equipment]');
 await p.tap('.maker-pocket summary');
 await p.tap('[data-pocket=garden]');
 await p.tap('[aria-label="Close panel"]');
 await travel();
 for(let i=0;i<3;i++){
  await p.tap('[data-garden-bed="'+i+'"]');
  if(i===2)await p.getByLabel(/Out-of-office marigold/).check();
  await p.tap('[data-garden-action=preview-plant]');
  await p.tap('[data-garden-action=plant]');
  await p.waitForFunction(i=>!!window.__pilot.workshop().garden.beds[i],i);
  assert(await p.locator('[data-garden-action=harvest]').isDisabled());
 }
 beds=(await garden()).beds;
 console.log(profile,beds);
 assert.deepEqual(beds.map(b=>b.readyAt-b.plantedAt),[300000,1800000,14400000]);
});
for(const [i,bed] of beds.entries()){
 while(Date.now()<bed.readyAt)await wait(Math.min(60000,bed.readyAt-Date.now()));
 await visit('return'+i,async(p,travel,garden)=>{
  assert.deepEqual((await garden()).beds[i],bed);
  await travel();
  await p.tap('[data-garden-bed="'+i+'"]');
  await p.tap('[data-garden-action=harvest]');
  await p.waitForFunction(i=>!window.__pilot.workshop().garden.beds[i],i);
  const state=await garden();
  assert.equal(state.produce[bed.crop],i===1?2:1);
  console.log(new Date(),state.produce);
 });
}
await visit('finish',async(p,travel,garden)=>{
 const state=await garden();
 assert.deepEqual(state.produce,{radish:2,marigold:1});
 assert(state.beds.every(b=>!b));
 console.log('PASS after final restart',state.produce);
});
