// Use the rendered footprint and visible controls, with the ordinary game clock.
// Observe the brief queue state without pausing the browser for a screenshot.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {visibleFootprint} from './visible-footprint.mjs';

const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[320,640],[667,375],[1280,800]]){
  const phone=width<1000;
  const p=await browser.newPage({offline:true,viewport:{width,height},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  p.setDefaultTimeout(5500);
  const snap=name=>p.screenshot({path:'.local/follow-'+width+'-'+name+'.png'});
  try{
   await p.goto(pathToFileURL('.local/Briar-Hollow.html').href);
   await p.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
   const box=await p.locator('canvas').boundingBox();
   const scale=Math.min(box.width/448,box.height/464);
   const move=(x,y)=>phone?p.touchscreen.tap(x,y):p.mouse.click(x,y);
   await move(box.x+box.width/2-scale*16,box.y+box.height/2+scale*32);
   const mark=await visibleFootprint(p);
   const {x,y}=await mark.jsonValue();
   await mark.dispose();
   await move(x,y);
   const hit=p.locator('#briar-controls [data-counter]:enabled');
   await hit.waitFor();
   const before=await hit.boundingBox();
   const strike=()=>phone?p.touchscreen.tap(before.x+before.width/2,before.y+before.height/2):p.keyboard.press('Space');
   const phases=await p.evaluateHandle(()=>{
    const seen=[],label=document.querySelector('.briar-phase');
    const monitor=new MutationObserver(()=>seen.push(label.textContent));
    monitor.observe(label,{childList:true});
    return {finish(){monitor.disconnect();return seen;}};
   });
   await strike();
   await p.waitForFunction(()=>!!document.querySelector('#briar-controls [data-follow-up]:enabled'));
   await strike();
   if(!phone){
    // Blur and menu interruption must never deliver a surprise swing.
    await p.keyboard.press('Escape');
    await p.locator('#resume').waitFor();
    await p.locator('#resume').press('Enter');
    await hit.waitFor();
    assert.equal(await p.locator('#next').isVisible(),false);
    await snap('resumed');
    await strike();
   }
   await p.locator('#next').waitFor();
   const states=await phases.evaluate(m=>m.finish());
   assert.ok(states.includes('Recovering')&&states.includes('Queue hit')&&states.includes('Hit queued'),states.join(', '));
   assert.match(await p.locator('#next').innerText(),/Bailiff · Untouched/);
   assert.equal(states.filter(s=>s==='Hit queued').length,1);
   assert.equal(states.slice(states.indexOf('Hit queued')+1).includes('Open · hit'),!phone);
   assert.deepEqual(errors,[]);
   console.log(width,states,await p.locator('#next').innerText());
   await snap('finish');
  }catch(e){await snap('error');throw e;}
  finally{await p.close();}
 }
}finally{await browser.close()}
