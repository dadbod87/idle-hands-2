import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try{
 for(const mode of ['blocked','forged']){
  const context=await browser.newContext({offline:true});
  const page=await context.newPage();
  const errors=[];
  page.setDefaultTimeout(3000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(mode=>{
   if(mode==='blocked')Object.defineProperty(window,'sessionStorage',{get(){throw new Error('denied');}});
   else {
    sessionStorage.setItem('ih2:card:v1:low:Pip:0','0:u');
    sessionStorage.setItem('ih2:card:v1:low:Pip:1','0:ul');
    sessionStorage.setItem('ih2:card:v1:low:Pip:2','2:rrrrr');
    sessionStorage.setItem('ih2:lunch:v1:card-low-Pip','4:XXXXX');
   }
  },mode);
  await page.goto(pathToFileURL('.local/lunch/Lunch break.html').href);
  await page.click('#turn');
  if(mode==='blocked')assert.match(await page.innerText('#storage'),/off/);
  assert.deepEqual(await page.locator('tbody td:nth-child(3)').allTextContents(),Array(5).fill('–'));
  await page.keyboard.press('Escape');
  await page.click('[data-swim=up]');
  await page.waitForTimeout(220);
  await page.keyboard.press('ArrowLeft');
  await page.click('#turn');
  await page.click('#pass');
  await page.click('#turn');
  assert.deepEqual(await page.locator('tbody tr:first-child td').allTextContents(),['2','2','–']);
  await page.click('#pass');
  assert.equal(await page.getAttribute('.lunch-break','data-done'),'true');
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(mode,'storage handled, both turns retained in page');
 }
}finally{await browser.close();}
