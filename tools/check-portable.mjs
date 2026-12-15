import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {strict as assert} from 'node:assert';
const address=pathToFileURL(resolve(process.argv[2]??'.local/Portable/Play.html')).href;
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[1440,900],[320,640]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:'reduce'});
  const errors=[];
  page.setDefaultTimeout(12000);
  page.on('pageerror',err=>errors.push(String(err).slice(0,250)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))});
  page.on('requestfailed',r=>errors.push(r.url().slice(0,160)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  const snap=name=>page.screenshot({path:'.local/portable-'+name+width+'.png'});
  try{
   await page.goto(address);
   assert(await page.evaluate(()=>Array.from(document.scripts).some(script=>
    script.textContent.startsWith('"use strict";const sheets='))), 'Portable bundle needs strict block scoping');
   await page.waitForFunction(()=>window.__pilot?.metrics().ready);
   await snap('start');
   await page.getByRole('button',{name:'Open field guide'}).click();
   const guide=page.locator('.footwork-guide');
   await guide.locator('summary').click();
   const link=guide.locator('.solo-briar-link');
   assert.equal(await link.getAttribute('href'),'./Briar-Hollow.html');
   assert.equal(await link.getAttribute('target'),'_blank');
   const [practice]=await Promise.all([page.context().waitForEvent('page'),link.click()]);
   try{
    await practice.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor({timeout:10000});
    assert.equal(await practice.evaluate(()=>window.opener===null),true);
   }finally{await practice.close();}
   await page.bringToFront();
   await guide.locator('summary').click();
   await page.getByRole('button',{name:'Edit your resident'}).click();
   const urls=await page.locator('.resident-profile-art').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).backgroundImage));
   assert.equal(urls.length,4);
   assert(urls.every(u=>u.startsWith('url("file:')&&u.includes('/art/travelers/resident-')));
   await page.evaluate(async sources=>{
    await Promise.all(sources.map(source=>{
     const img=new Image();img.src=source.slice(5,-2);return img.decode();
    }));
   },urls);
   await snap('editor');
   await page.locator('.portrait-editor summary').click();
   await page.locator('#portrait-hair').selectOption('auburn');
   await page.locator('#portrait-style').selectOption('curls');
   await page.waitForFunction(()=>{
    const canvas=document.querySelector('.portrait-stage canvas');
    return canvas?.getContext('2d').getImageData(30,30,1,1).data[3]===255;
   });
   await snap('portrait');
   await page.reload();
   assert(await page.evaluate(()=>Array.from(document.scripts).some(script=>
    script.textContent.startsWith('"use strict";const sheets='))), 'Portable bundle needs strict block scoping');
   await page.waitForFunction(()=>window.__pilot?.metrics().ready);
   await page.click('#places');
   await page.click('[data-coastal-trip]');
   const frame=page.frameLocator('iframe');
   for(let i=0;i<3;i++){
    await frame.locator('#go').click();
    await frame.locator('[data-action=survey]').click();
   }
   await snap('coast');
   await frame.locator('#journal').click();
   await frame.locator('[data-action=friends]').click();
   await frame.locator('[data-action=companion][data-id="0"]').click();
   await page.getByRole('button',{name:'Return to Places'}).click();
   assert.match(await page.locator('[data-coastal-trip]').innerText(),/Chart earned/);
   await page.click('[aria-label="Close panel"]');
   await page.waitForFunction(()=>window.__pilot.metrics().visual.companion?.id===0);
   const follower=()=>page.evaluate(()=>window.__pilot.metrics().visual.companion);
   const first=await follower();
   await snap('pair');
   await page.keyboard.down('d');
   try{await page.waitForFunction(x=>window.__pilot.metrics().visual.companion.x>x+8,first.x)}
   finally{await page.keyboard.up('d')}
   await page.click('#bag');
   await page.click('[data-bag-pocket=equipment]');
   await page.click('.maker-pocket summary');
   await page.click('[data-pocket=garden]');
   await page.reload();
   assert(await page.evaluate(()=>Array.from(document.scripts).some(script=>
    script.textContent.startsWith('"use strict";const sheets='))), 'Portable bundle needs strict block scoping');
   await page.waitForFunction(()=>window.__pilot?.metrics().ready);
   await page.click('#journal');
   await page.click('[data-coastal-journal] summary');
   await page.locator('[data-coastal-journal] img').evaluate(img=>img.decode());
   await page.click('[data-town-companion]');
   await page.click('[aria-label="Close panel"]');
   await page.waitForFunction(()=>window.__pilot.metrics().visual.companion===null);
   await page.reload();await page.waitForFunction(()=>window.__pilot?.metrics().ready);
   assert.equal(await follower(),null);
   await page.click('#journal');
   await page.click('[data-coastal-journal] summary');
   await page.click('[data-town-companion]');
   await page.click('[data-pocket-route] button');
   await page.waitForFunction(()=>window.__pilot.snapshot().nearby==='garden-beds',null,{timeout:20000});
   await page.waitForFunction(()=>!window.__pilot.snapshot().walking);
   await page.click('[data-garden-action=preview-plant]');
   await page.click('[data-garden-action=plant]');
   await page.waitForFunction(()=>window.__pilot.workshop().garden.beds[0]?.crop==='radish');
   await snap('garden');
   await page.click('[aria-label="Close panel"]');
   await page.waitForFunction(()=>window.__pilot.metrics().visual.companion?.id===0);
   await snap('garden-pair');
   const bed=()=>page.evaluate(()=>window.__pilot.workshop().garden.beds[0]);
   const planted=await bed();
   assert.equal(planted.readyAt-planted.plantedAt,300000);
   await page.reload();
   assert(await page.evaluate(()=>Array.from(document.scripts).some(script=>
    script.textContent.startsWith('"use strict";const sheets='))), 'Portable bundle needs strict block scoping');
   await page.waitForFunction(()=>window.__pilot?.metrics().ready);
   assert.deepEqual(await bed(),planted);
   await page.waitForFunction(()=>window.__pilot.metrics().visual.companion?.id===0);
   assert.deepEqual(errors,[]);
   console.log('PASS',width,'offline, chart, pocket, reload, garden');
  }catch(e){
   await snap('failed');
   console.error(errors.slice(0,6));
   console.error(await page.evaluate(()=>[location.protocol,document.title,document.body.innerText.slice(0,180)]));
   throw e;
  }finally{await page.close()}
 }
}finally{await browser.close()}
