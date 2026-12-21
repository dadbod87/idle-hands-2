// Pass the device, pause each seat, resolve a tie and resume the solo bout.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({offline:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
 page.setDefaultTimeout(15000);
 await page.goto(pathToFileURL(resolve('.local/Briar-Hollow.html')).href);
 const sizes=[[320,640],[667,375],[390,844],[844,390],[1280,800]];
 const tap=id=>page.locator('#'+id).tap();
 await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
 await tap('menu');
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  await tap('court');
  for(let seat=1;seat<=2;seat++){
   await page.locator('#pace').filter({hasText:'Player '+seat}).waitFor();
   await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
   await tap('menu');
   assert.equal(await page.locator('#slow').isVisible(),false);
   await tap('resume');
   await page.waitForFunction(()=>document.querySelector('canvas').clientWidth===document.querySelector('#field').clientWidth);
   const box=await page.locator('canvas').boundingBox();
   const scale=Math.min(box.width/448,box.height/464);
   await page.touchscreen.tap(box.x+box.width/2-scale*16,box.y+box.height/2+scale*32);
   await page.locator('#next').filter({hasText:seat===1?'Pass to Player 2':'See verdict'}).waitFor();
   await tap('next');
   const text=await page.locator('#court-board').innerText();
   assert.ok(text.includes('Player '+seat+' · Down'),text);
   if(seat===1)await tap('court-next');
   else assert.match(text,/^Draw/);
  }
  await tap('court-leave');
  await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
  await tap('menu');
  assert.ok(await page.locator('#resume').isVisible());
  assert.deepEqual(errors,[]);
  console.log('Court handover and return passed at '+width);
 }
}finally{await browser.close();}
