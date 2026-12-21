import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
const url=process.env.IH2_DATABASE_URL;
assert(url&&new URL(url).pathname==='/ih2_company_test');
const base='http://127.0.0.1:4298';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
const folder='.local/company-proof';
await mkdir(folder,{recursive:true});
async function enter(name){
 const p=await browser.newPage({viewport:{width:1280,height:800}});
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const Source=window.EventSource;
  window.EventSource=class extends Source{
   constructor(...args){super(...args);this.addEventListener('river-mill',e=>window.mill=JSON.parse(e.data));}
  };
 });
 await p.goto(base);
 await p.locator('#begin').click();
 await p.locator('[name=name]').fill(name);
 await p.locator('[name=password]').fill(process.env.IH2_TEST_PASSWORD);
 await p.locator('form button').first().click();
 await p.waitForURL('**/play?**');
 await p.waitForFunction(()=>window.mill?.total===0);
 return p;
}
const read=async page=>(await (await page.request.get(base+'/api/town/atlas',{headers:{'x-ih2-schema':TOWN_SCHEMA}})).json()).mill;
try{
 const [worker,peer]=await Promise.all([enter('Hazel'),enter('Pippin')]);
 await worker.locator('#resident').click();
 await worker.locator('summary').filter({hasText:'Riverwalk mill'}).click();
 for(let step=0;step<3;step++){
  const order=await read(worker);
  assert.equal(order.leg,step);
  await worker.getByRole('button',{name:/^Mill route/}).click();
  const act=worker.getByRole('button',{name:order.task,exact:true});
  await act.waitFor({timeout:55000});
  const response=worker.waitForResponse(r=>r.url().endsWith('/mill'));
  await act.click();
  assert.equal((await response).status(),200);
  await worker.waitForFunction(v=>window.mill?.version===v,step+1);
  await peer.waitForFunction(v=>window.mill?.version===v,step+1);
  await worker.locator('details[data-mill-ticket="'+(step+1)+'"]').waitFor();
  await worker.getByText('Your deliveries · '+Number(step===2),{exact:false}).waitFor();
 }
 await worker.getByText(/Copper rivet pinned/).waitFor();
 assert.deepEqual(await peer.evaluate(()=>Object.values(window.mill.pins)),[1]);
 assert.equal((await read(worker)).available,false);
 assert.equal((await read(peer)).total,1);
 assert.equal((await read(peer)).leg,0);
 await worker.keyboard.press('Escape');
 await worker.waitForTimeout(500);
 await worker.screenshot({path:folder+'/mill-shift.png'});
 assert.deepEqual(errors,[]);
 console.log('Mill crew route, personal cargo, shared update and cooldown passed.');
}finally{await browser.close();}
