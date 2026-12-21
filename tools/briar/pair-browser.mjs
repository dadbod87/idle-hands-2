// Follow two painted footprints. Count actual Web Audio sources without
// querying the simulation or relying on speaker volume.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {visibleFootprint} from './visible-footprint.mjs';

const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height,sound] of [[320,640,true],[667,375,false],[1280,800,true]]){
  const phone=width<1000;
  const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(()=>{
   window.clips=[];
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer)window.clips.push(Math.round(this.buffer.duration*1000));
    return start.apply(this,args);
   };
  });
  page.setDefaultTimeout(7500);
  const tap=async id=>phone?page.locator('#'+id).tap():page.locator('#'+id).click();
  const snap=step=>page.screenshot({path:'.local/pair-'+width+'-'+step+'.png'});
  try{
   await page.goto(pathToFileURL('.local/Briar-Hollow.html').href);
   await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
   await tap('menu');
   await page.locator('#mixer > summary').click();
   if(sound){
    await tap('master');
    await page.locator('#master[aria-pressed=true]').waitFor();
   }
   await tap('pairSample');
   assert.match(await page.locator('#sampleStatus').innerText(),sound?/second attack/:/Turn Sound on/);
   assert.equal(await page.evaluate(()=>window.clips.filter(ms=>ms===104).length),Number(sound));
   await page.locator('#mixer > summary').click();
   await tap('final');
   await page.evaluate(()=>{window.clips=[];});
   const box=await page.locator('canvas').boundingBox();
   const scale=Math.min(box.width/448,box.height/464);
   const move=(x,y)=>phone?page.touchscreen.tap(x,y):page.mouse.click(x,y);
   await move(box.x+box.width/2-scale*16,box.y+box.height/2+scale*32);
   for(const i of [1,2]){
    const point=await visibleFootprint(page);
    const {x,y}=await point.jsonValue();
    await point.dispose();
    await move(x,y);
    if(i===1){
     await page.locator('.briar-phase').filter({hasText:'One more'}).waitFor();
     await snap('one');
    }
   }
   await page.locator('#briar-controls [data-counter]:enabled').waitFor();
   await snap('open');
   assert.match(await page.locator('.briar-health').innerText(),/6 \/ 6/);
   const cues=await page.evaluate(()=>window.clips);
   assert.deepEqual(cues.filter(ms=>ms===104||ms===179),sound?[104,179,179]:[]);
   if(!sound)assert.deepEqual(cues,[]);
   assert.deepEqual(errors,[]);
   console.log(width,'two confirmed dodges, clip lengths in ms',cues);
  }catch(error){await snap('error');throw error;}
  finally{await page.close();}
 }
}finally{await browser.close()}
