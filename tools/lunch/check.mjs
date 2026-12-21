import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';

const dir='.local/lunch/';
const browser=await chromium.launch();
try{
 for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[1280,800]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<800,offline:true,reducedMotion:width===568?'reduce':'no-preference'});
  const page=await context.newPage(),issues=[];
  page.on('pageerror',error=>issues.push(error.message));
  page.on('console',entry=>{if(entry.type()==='error')issues.push(entry.text());});
  page.on('request',req=>{if(!/^(file|data):/.test(req.url()))issues.push(req.url());});
  page.setDefaultTimeout(3500);
  const one=q=>page.locator(q);
  const action=async q=>width<800?one(q).tap():one(q).click();
  const shot=async name=>{
   await page.waitForTimeout(210);
   const metrics=await page.evaluate(()=>{
    const visible=document.querySelector('dialog[open]')||document.body;
    const min=Math.min(...[...visible.querySelectorAll('button')].filter(b=>b.offsetWidth).map(b=>Math.min(b.offsetWidth,b.offsetHeight)));
    return [visible.scrollWidth,visible.scrollHeight,min];
   });
   await page.screenshot({path:dir+width+'-'+name+'.png',fullPage:true});
   assert(metrics[0]<=width&&metrics[1]<=height&&metrics[2]>=44,JSON.stringify({width,height,name,metrics}));
  };
  await page.goto(pathToFileURL(dir+'Lunch break.html').href);
  await shot('first');
  await page.keyboard.press('ArrowUp');
  await action('button:text-is("Undo")');
  await action('[data-swim=right]');
  await action('button:text-is("Retry")');
  async function win(round,n){
   for(let i=0;i<n;i++){
    await action('button:text-is("Hint")');
    await action('[data-hint]');
    await page.waitForTimeout(200);
   }
   assert.equal(await one('.lunch-break').getAttribute('data-done'),'true');
   assert.equal(Number(await one('.lunch-break').getAttribute('data-round')),round);
  }
  for(let i=1;i<=5;i++){
   await win(i,i*2);
   if(i<5)await action('button:text-is("Next pool")');
  }
  await shot('medal');
  await action('button:has-text("Scorecard")');
  await shot('ledger');
  assert.deepEqual(await one('tfoot td').allTextContents(),['30','30','–']);
  await action('#pass');
  await action('[data-swim=up]');
  await page.reload();
  assert.match(await one('#turn').textContent(),/Rue/);
  await win(1,1);
  await action('#turn');
  assert.deepEqual(await one('tbody tr:first-child td').allTextContents(),['2','2','2']);
  await action('#pass');
  assert(await one('.lunch-medal').isVisible());
  await action('#turn');
  await action('#tide');
  await shot('high');
  for(let i=1;i<=5;i++){
   await win(i,2+i*2);
   if(i<5)await action('button:text-is("Next pool")');
  }
  await page.reload();
  await action('#turn');
  assert.deepEqual(await one('tfoot td').allTextContents(),['40','40','–']);
  await action('#tide');
  assert(await one('.lunch-medal').isVisible());
  await action('#turn');
  await action('#pass');
  for(let i=2;i<=5;i++){
   await action('button:text-is("Next pool")');
   await win(i,i*2);
  }
  await action('#turn');
  await shot('tie');
  assert.match(await one('#verdict').textContent(),/tie/);
  assert.deepEqual(issues,[]);
  console.log(width,height,'30 + 40 moves, pass, reload, return, tie, no outside requests');
  await context.close();
 }
}finally{await browser.close();}
