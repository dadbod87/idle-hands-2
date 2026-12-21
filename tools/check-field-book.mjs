import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[320,640],[667,375],[390,844],[844,390],[1280,800]]){
  const page=await browser.newPage({offline:true,viewport:{width,height},hasTouch:width<1000});
  const errors=[];
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(pathToFileURL(resolve('.local/Field-Book.html')).href);
  assert.equal(await page.locator('article').count(),12);
  for(const link of await page.locator('nav a').all()){
   await link.click();
   assert.ok(page.url().endsWith(await link.getAttribute('href')));
  }
  for(const row of await page.locator('article').all()){
   await row.locator('summary').click();
   assert.ok(await row.locator('details p').isVisible());
   await row.locator('input').check();
   const img=row.locator('img');
   await img.scrollIntoViewIfNeeded();
   await img.evaluate(image=>image.decode());
   assert.ok(await img.evaluate(image=>image.alt&&image.naturalWidth===Number(image.getAttribute('width'))));
  }
  assert.equal(await page.locator('input:checked').count(),12);
  await page.locator('section a').last().click();
  await page.screenshot({path:'.local/book-'+width+'.png'});
  for(const scale of [100,150,200]){
   await page.evaluate(scale=>document.documentElement.style.fontSize=scale+'%',scale);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' at '+scale);
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS',width,height);
 }
}finally{await browser.close();}
