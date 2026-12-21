import {chromium} from 'playwright';
import {sponsorLog} from './orders-fixture.ts';
import {layout} from './procession.ts';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[1440,900],[320,568],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:'reduce',offline:true});
  const errors=[];
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url().slice(0,160)));
  const log=sponsorLog(4).moves;
  await page.addInitScript(moves=>{
   const key='ih2.study.bellwether.v1';
   if(window===top&&localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(moves));
  },log);
  await page.goto(pathToFileURL(resolve(process.argv[2]??'.local/Portable/Play.html')).href);
  const c=page.frameLocator('iframe');
  const snap=name=>page.screenshot({path:'.local/fleet-'+name+width+'.png'});
  const a=(type,id)=>c.locator('[data-action="'+type+'"]'+(id==null?'':'[data-id="'+id+'"]'));
  const click=async(type,id)=>a(type,id).click();
  const open=async()=>{
   await page.waitForFunction(()=>window.__pilot?.metrics().ready);
   await page.click('#places');
   await page.click('[data-coastal-trip]');
  };
  const dock=async()=>{
   await c.locator('#places').click();
   await click('travel',7);
   await click('fleet');
  };
  try{
   await open();await dock();
   assert(await a('launch').isDisabled());
   await click('assist');
   await click('clearhold');
   await c.locator('.hold').evaluate(e=>e.scrollIntoView({block:'center'}));
   await snap('hold');
   const {answer,clues}=layout(0);
   for(let group=0;group<4;group++){
    await click('paint',group);
    for(let i=0;i<16;i++)if(clues[i]===-1&&answer[i]===group)await click('stow',i);
   }
   await click('cargo',2);
   await click('launch');
   await c.locator('[data-procession="0"]').waitFor({state:'attached'});
   assert(await c.locator('[data-procession="0"]').evaluate(e=>{
    const r=e.getBoundingClientRect(),w=document.querySelector('#window').getBoundingClientRect();
    return r.top>=w.top&&r.left>=w.left&&r.right<=w.right&&r.bottom<=w.bottom;
   }));
   await snap('boat');
   await page.reload();await open();
   await c.locator('[data-procession="0"]').waitFor({state:'attached'});
   await dock();
   await click('assist');
   await click('stow',layout(1).clues.indexOf(-1));
   await click('launch');
   await c.locator('[data-procession="1"]').waitFor({state:'attached'});
   await dock();
   assert.equal(await a('launch').count(),0);
   await a('moor',0).scrollIntoViewIfNeeded();
   assert(await c.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await snap('sails');
   await click('moor',0);
   await c.locator('[data-procession="0"]').waitFor({state:'attached'});
   assert.deepEqual(errors,[]);
   console.log(width,'manual, assisted, reload, depleted credits, mooring passed');
  }catch(e){await snap('failed');console.error(errors);throw e}
  finally{await page.close()}
 }
}finally{await browser.close()}
