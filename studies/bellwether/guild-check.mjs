import {chromium} from 'playwright';
import {sponsorLog} from './orders-fixture.ts';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const {moves}=sponsorLog(4);
try{
 for(const [width,height] of [[1440,900],[320,568],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce',hasTouch:width<900});
  p.setDefaultTimeout(8000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('requestfailed',r=>errors.push(r.url().slice(0,90)));
  const key='ih2.study.bellwether.v1';
  await p.addInitScript(({key,moves})=>{if(window===top&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(moves))},{key,moves});
  const c=p.frameLocator('iframe');
  const shot=label=>p.screenshot({path:'.local/guild-'+label+width+'.png'});
  const action=(type,id)=>c.locator('[data-action="'+type+'"]'+(id==null?'':'[data-id="'+id+'"]')).first();
  const tap=(type,id)=>action(type,id).click();
  const enter=async()=>{
   await p.waitForFunction(()=>window.__pilot?.metrics().ready);
   await p.click('#places');await p.click('[data-coastal-trip]');
   await c.locator('#journal').click();
  };
  const log=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  try{
   await p.goto(pathToFileURL(resolve(process.argv[2]??'.local/Portable/Play.html')).href);
   await enter();await tap('guild');await tap('supply',2);
   for(let order=0;order<3;order++){
    await tap('sign',0);
    assert.deepEqual((await log()).at(-1),{type:'sign',id:0,order,bonus:2});
   }
   await shot('orders');
   assert.equal(await action('sign',0).count(),0);
   await tap('colors');
   assert(await action('mark',7).isDisabled());
   await tap('dye',2);await tap('mark',3);await tap('cut',1);
   assert(await c.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   await c.locator('dialog').evaluate(e=>e.scrollTop=0);
   await shot('design');await tap('fly',0);
   await action('colors').waitFor();
   await shot('home');
   assert.deepEqual((await log()).at(-1).style,{dye:2,mark:3,cut:1});
   await p.reload();await enter();await tap('guild');await tap('colors');
   assert(await action('fly',0).isDisabled());
   await tap('fly',-1);await action('colors').waitFor();
   assert.equal((await log()).at(-1).style,null);
   assert.deepEqual(errors,[]);
   console.log(width,'guild, redemption, preview, estate, reload, remove passed');
  }catch(e){await shot('error');console.error(errors);throw e}finally{await p.close()}
 }
}finally{await browser.close()}
