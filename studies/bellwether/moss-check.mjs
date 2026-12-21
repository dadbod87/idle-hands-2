import {chromium} from 'playwright';
import {route} from './moss.ts';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});

try{
 for(const [width,height] of [[320,568],[1440,900],[844,390],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce',hasTouch:width<900});
  p.setDefaultTimeout(7000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('requestfailed',r=>errors.push(r.url().slice(0,90)));
  const c=p.frameLocator('iframe');
  const shot=label=>p.screenshot({path:'.local/moss-'+label+width+'.png'});
  const tap=(type,id)=>c.locator('[data-action="'+type+'"]'+(id==null?'':'[data-id="'+id+'"]')).first().click();
  const job=(name,id)=>c.locator('[data-job="'+name+'"][data-id="'+id+'"]').click();
  const enter=async(fresh=false)=>{
   await p.waitForFunction(()=>window.__pilot?.metrics().ready);
   await p.click('#places');await p.click('[data-coastal-trip]');
   if(fresh){
    const click=id=>c.locator('#'+id).click();
    await click('journal');
    assert(await c.locator('[data-action=moss]').isDisabled());
    await click('close');
    for(let i=0;i<3;i++){await click('go');await tap('survey',i)}
    await click('go');await tap('home',0);
    await click('journal');
    assert(await c.locator('[data-action=moss]').isDisabled());
    await click('close');await click('go');
    for(let i=0;i<3;i++){await tap('make',i);await tap('ship',i)}
    await tap('bind');await tap('choose',3);
   }
   await c.locator('#journal').click();await tap('moss');
  };
  try{
   await p.goto(pathToFileURL(resolve(process.argv[2]??'.local/Portable/Play.html')).href);
   await enter(true);await shot('map');
   assert(await c.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await tap('shop');
   await job('sow',0);
   assert(await c.locator('[data-job=harvest]').isDisabled());
   assert(await c.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await shot('farm');await tap('moss');
   await tap('hint');assert.match(await c.locator('.wood').innerText(),/Try Bracken/);
   await tap('trail',1);await tap('rewind');await tap('trail',1);
   await p.reload();await enter();
   assert.equal(await c.locator('.here').getAttribute('data-id'),'1');
   for(const id of route(0).slice(2))await tap('trail',id);
   await tap('deliver');
   await tap('shop');await job('harvest',0);await job('order',0);
   assert.match(await c.locator('#tag').innerText(),/13 crowns/i);
   await job('sell',2);await job('buy',0);await job('sow',1);
   assert.equal(await c.locator('[data-bed]').count(),2);
   await shot('counter');await tap('moss');
   await c.locator('.nursery summary').first().click();
   await shot('prize');
   await c.locator('[data-nursery="0"]').waitFor({state:'attached'});
   await tap('plant',-1);
   assert.equal(await c.locator('[data-nursery]').count(),0);
   await tap('plant',0);await p.reload();await enter();
   assert.match(await c.locator('.receipt').innerText(),/Copper maple/);
   await c.locator('[data-nursery="0"]').waitFor({state:'attached'});
   assert.match(await c.locator('.naturalist summary').innerText(),/2 \/ 10/);
   if(width===1440||width===320){
    for(let r=1;r<=6;r++){
     for(const id of route(r).slice(1))await tap('trail',id);
     await tap('deliver');
    }
    await tap('shop');await job('harvest',0);
    assert.match(await c.locator('.market .receipt').innerText(),/River mint/);
    await job('order',1);await job('bundle',0);await tap('moss');
    await c.locator('.naturalist summary').click();
    await c.locator('[data-field-owl]').waitFor({state:'attached'});
    await tap('owl',0);
    assert.equal(await c.locator('[data-field-owl]').count(),0);
    await tap('owl',1);
    await p.reload();await enter();
    await c.locator('[data-field-owl]').waitFor({state:'attached'});
    await c.locator('.naturalist summary').click();await shot('notes');
    await c.locator('#close').click();await c.locator('#places').click();await tap('travel',3);
    await c.locator('dialog[open]').waitFor();await c.locator('#close').click();
    await shot('estate');
    await c.locator('#places').click();await tap('travel',4);await tap('home',1);
    await c.locator('[data-field-owl]').waitFor({state:'attached'});
    await c.locator('[data-nursery="0"]').waitFor({state:'attached'});
    await shot('moved');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS Mossbank',width);
  }catch(e){await shot('error');console.error(errors);throw e}
  finally{await p.close()}
 }
}finally{await browser.close()}
