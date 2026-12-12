import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const url=pathToFileURL(resolve(process.argv[2]||'.local/Idle-Hands-2-Bellwether.html')).href;
const browser=await chromium.launch({channel:'chrome'});
try{
for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.setDefaultTimeout(5000);
 await page.goto(url);
 const click=selector=>page.locator(selector).click();
 const action=(name,id)=>click('[data-action="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]'));
 const travel=async id=>{await click('#places');await action('travel',id);await page.locator('dialog[open]').waitFor()};
 const snap=name=>page.screenshot({path:'.local/'+name+width+'.png'});
 const fit=async()=>assert(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(e=>e.scrollWidth<=e.clientWidth+1)));
 await fit();await snap('port');
 for(let n=0;n<3;n++){await click('#go');await action('survey',n)}
 await click('#go');await page.locator('[data-action=home]').waitFor();await snap('house');await action('home',0);
 await click('#go');await page.locator('[data-action=make]').first().waitFor();await fit();await snap('orders');
 for(let n=0;n<3;n++){await action('make',n);await action('ship',n)}
 await action('bind');await action('choose',3);
 await travel(4);await snap('lodge');await action('home',1);await travel(5);await snap('tower');await click('#close');
 await travel(7);await action('rack');await fit();await snap('rack');
 await click('#close');await travel(6);await action('dive',0);await fit();await snap('dive');
 await page.reload();
 for(const id of [8,9,10,11,7,3])await action('step',id);
 await action('leave');
 await travel(6);await action('locker');await fit();await snap('locker');
 await action('kit',1);
 assert.match(await page.locator('[data-action=dive][data-id="0"]').innerText(),/12 air/);
 await action('dive',0);
 await page.reload();
 assert.match(await page.locator('#heading').innerText(),/12 air left/);
 assert.match(await page.locator('#body').innerText(),/Kelp bellows/);
 await action('abort');

 await click('#journal');assert.match(await page.locator('#body').innerText(),/Heron Lodge/);
 assert.match(await page.locator('#body').innerText(),/Slack water × 1/);
 await click('#close');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await travel(3);await click('#close');assert(await page.locator('.gull.airborne').count()>0);
 await page.evaluate(()=>localStorage.setItem('ih2.study.bellwether.v1','broken'));
 await page.reload();
 assert.equal(await page.evaluate(()=>localStorage.getItem('ih2.study.bellwether.v1')),'broken');
 assert.deepEqual(errors,[]);
 console.log(width,'passed');await page.close();
}
}finally{await browser.close()}
