import {chromium} from 'playwright';
import {mkdtempSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {host}=await import(pathToFileURL(resolve(process.argv[2]??'studies/bellwether/harbor.mjs')).href);
const dir=mkdtempSync(resolve('.local/grow-'));
let app=await host(dir,0),browser;
try{
 browser=await chromium.launch({channel:'chrome'});
 const errors=[],pages=[];
 for(const width of [1280,320]){
  const p=await browser.newPage({viewport:{width,height:width===320?568:880},hasTouch:width===320});
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7000);
  pages.push(p);
 }
 const [a,b]=pages;
 async function login(){
  for(const [i,p] of pages.entries()){
   await p.goto(app.base+'/#'+app.keys[i?'Finn':'Mara']);
   await p.locator('#farm h2').waitFor();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
 }
 const click=async(p,job,id,rev)=>{
  await p.locator('[data-action="market"][data-arg^="'+job+':'+id+':"]').click();
  for(const tab of pages)await tab.waitForFunction(n=>state.rev===n&&!sending,rev);
 };
 await login();
 await click(a,'sow',0,1);
 await click(a,'order',0,2);
 await click(b,'order',0,3);
 for(const p of pages)assert.match(await p.locator('#farm').innerText(),/17 crowns/);
 await click(b,'buy',0,4);
 await click(a,'sell',2,5);
 await click(a,'bundle',0,6);
 await app.close();app=await host(dir,0);await login();
 assert.equal(await b.locator('#farm .plot').count(),2);
 assert.match(await a.locator('#pack').innerText(),/1 cargo/);
 assert.match(await a.locator('#farm').innerText(),/Brambleberry/);
 for(const [i,p] of pages.entries()){
  assert.match(await p.locator('#farm').innerText(),/3 crowns/);
  await p.locator('#farm').screenshot({path:'.local/pair-market'+i+'.png'});
 }
 assert.deepEqual(errors,[]);
 if(process.argv.includes('--return')){
  const due=await a.evaluate(()=>state.market.beds[0].ready);
  console.log('Bed saved. Due',new Date(due).toISOString());
  await app.close();
  for(const tab of pages)await tab.goto('about:blank');
  while(Date.now()<due)await new Promise(done=>setTimeout(done,Math.min(30000,due-Date.now())));
  app=await host(dir,0);await login();
  await click(a,'harvest',0,7);
  assert.deepEqual(await a.evaluate(()=>state.market.stock),[3,0,0]);
  assert.deepEqual(await b.evaluate(()=>state.market.stock),[0,0,1]);
  await app.close();app=await host(dir,0);await login();
  assert.equal(await a.locator('[data-arg^="harvest:"]').count(),0);
  assert.deepEqual(await a.evaluate(()=>state.market.stock),[3,0,0]);
  assert.deepEqual(errors,[]);
  console.log('PASS actual five-minute harvest after server shutdown, separate partner inventory and one payment');
 }
 console.log('PASS two connected seats, paired bonus, personal crop and upgrade, exchange and server restart');
}finally{await browser?.close();await app.close()}
