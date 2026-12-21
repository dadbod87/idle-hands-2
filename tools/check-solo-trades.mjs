// Run after packing the solo build. Temporary, isolated browser storage.
import {chromium} from 'playwright';
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

import {cafeFixture,CAFE_FIXTURE_AT} from '../tests/helpers/cafe.ts';
import {serveLocalCafeCandidate} from '../src/game/cafe-candidate.ts';

let trained=cafeFixture();
for(let i=0;i<3;i++){
 const receipt=serveLocalCafeCandidate(trained,{expectedRevision:trained.revision,presentation:'slices'},CAFE_FIXTURE_AT+i*14400000);
 assert.ok(receipt.ok);
 trained=receipt.state;
}
const browser=await chromium.launch({headless:true});
try{
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:width===320?640:800},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  try{
   await page.goto(pathToFileURL(resolve('.local/Portable/Play.html')).href);
   await page.locator('#journal').click();
   await page.getByText('Skills & town progress',{exact:true}).click();
   const lines=page.locator('[data-discipline]');
   await lines.first().waitFor();
   assert.equal(await lines.count(),5);
   const cooking=page.locator('[data-discipline="cooking"]');
   await cooking.scrollIntoViewIfNeeded();
   await page.screenshot({path:'.local/trades-'+width+'.png'});
   for(const row of await lines.all()){
    const box=await row.boundingBox();
    assert.ok(box&&box.x>=0&&box.x+box.width<=width+1);
    assert.ok(await row.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   }
   const station=page.locator('[data-discipline="making"]').getByRole('button',{name:'Work bench',exact:true});
   await station.focus();
   await page.keyboard.press('Enter');
   await lines.first().waitFor({state:'detached'});
   // Seed only this isolated page. Reopen the packaged game and claim
   // the earned title using the actual keyboard path.
   await page.addInitScript(data=>localStorage.setItem('ih2:workshop:v2',JSON.stringify(data)),trained);
   await page.reload();
   await page.locator('#journal').click();
   await page.getByText('Skills & town progress',{exact:true}).click();
   const review=cooking.getByRole('button',{name:'Review Cooking title'});
   await review.focus();
   await page.keyboard.press('Enter');
   const picker=page.locator('.title-office select');
   assert.equal(await picker.inputValue(),'master-cooking');
   assert.ok(await picker.evaluate(el=>document.activeElement===el));
   await page.getByRole('button',{name:'Wear this title',exact:true}).click();
   await page.getByRole('button',{name:'Wearing this title',exact:true}).waitFor();
   await page.screenshot({path:'.local/trades-title-'+width+'.png'});
   assert.deepEqual(errors,[]);
   console.log(width,'five trade cards, bench keyboard route passed');
  }catch(e){
   await page.screenshot({path:'.local/trades-error-'+width+'.png'});
   console.error(errors);
   throw e;
  }finally{await page.close();}
 }
}finally{await browser.close();}
