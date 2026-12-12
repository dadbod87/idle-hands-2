import {chromium} from 'playwright';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {rehearsal} from './fair-fixture.ts';
const {host}=await import(pathToFileURL(resolve(process.argv[2]??'studies/bellwether/harbor.mjs')).href);
const dir=mkdtempSync(resolve('.local/fair-'));
writeFileSync(dir+'/watch.json',JSON.stringify(rehearsal(35)));
let app=await host(dir,0),browser;
try{
 browser=await chromium.launch({channel:'chrome'});
 const errors=[],tabs=[];
 for(const [who,width] of [['Mara',1280],['Finn',320]]){
  const p=await browser.newPage({viewport:{width,height:800}});
  p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(e.message));
  await p.goto(app.base+'/#'+app.keys[who]);
  await p.locator('[data-night-fair="35"]').waitFor();
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  tabs.push(p);
 }
 await tabs[1].locator('[data-action=pledge]').click();
 for(const p of tabs)await p.locator('[data-night-fair="36"]').waitFor();
 await tabs[0].locator('#scene').screenshot({path:'.local/fair-view.png'});
 await tabs[1].locator('#scene').screenshot({path:'.local/fair-phone.png'});
 await app.close();app=await host(dir,0);
 await tabs[0].goto(app.base+'/#'+app.keys.Mara);
 await tabs[0].locator('[data-night-fair="36"]').waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS two clients saw the final pledge and retained the fair on restart');
}finally{await browser?.close();await app.close()}
