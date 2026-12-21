import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:4298';
const password=process.env.IH2_TEST_PASSWORD,invite=process.env.IH2_INVITE;
assert(password&&invite&&process.env.IH2_DATABASE_URL?.endsWith('/ih2_company_test'));
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
const folder='.local/company-proof';
await mkdir(folder,{recursive:true});
const names=['Linden','Nettle','Alder','Bramble','Pippin','Elmwood','Sorrel','Mallow','Willow','Hazel'];
const headers={origin:base,'x-ih2-schema':TOWN_SCHEMA};
const returning=process.argv.includes('--return');
async function join(i){
 const page=await browser.newPage({viewport:i?{width:800,height:570}:{width:1360,height:820}});
 page.on('pageerror',e=>{errors.push(e.message);console.log('Page error',e.message)});
 page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/atlas'))console.log(i,r.status(),r.url().split('?')[0])});
 await page.addInitScript(()=>{
  const Source=window.EventSource;
  window.EventSource=class extends Source{constructor(...args){super(...args);this.addEventListener('presence',e=>window.neighbors=JSON.parse(e.data));}};
 });
 await page.goto(base);
 await page.locator('#begin').click();
 if(!returning){
  await page.locator('#switch').click();
  if(!i)await page.screenshot({path:folder+'/arrival.png'});
  await page.locator('[name=invite]').fill(invite);
  await page.locator('[name=look]').nth(i%4).check();
 }
 await page.locator('[name=name]').fill(names[i]);
 await page.locator('[name=password]').fill(password);
 // A correct navigation can precede the window load event by seconds on
 // a crowded host. Measure it separately and still require a visible game.
 const started=Date.now();
 await page.locator('form button').first().click();
 try{
  await page.waitForURL('**/play?**',{waitUntil:'commit',timeout:10000});
  const committed=Date.now();
  await page.locator('#world canvas').first().waitFor({timeout:30000});
  console.log('seat',i+1,'commit ms',committed-started,'canvas ms',Date.now()-started);
 }
 catch(error){console.log(i,(await page.locator('body').innerText()).slice(0,380));throw error;}
 if(!returning){
  await page.getByText('Walk to the work bench',{exact:true}).waitFor({timeout:15000});
  const letter=page.locator('.ferry-letter');
  assert.equal(await letter.getByRole('button',{name:'Explore on my own'}).count(),1);
  assert.equal(await letter.locator('[data-spoken="chapter0"]').count(),1);
  assert.equal(await page.locator('#panel .ih2-storm').count(),0);
  if(!i)await page.screenshot({path:folder+'/arrival-letter.png'});
  await page.getByRole('button',{name:'Close panel'}).click();
 }
 return page;
}
try{
 if(!returning){
  const guest=await browser.newContext();
  const login=await guest.request.post(base+'/api/town/login',{headers,data:{name:'Uninvited',password,invite:invite+'x',look:'bea'}});
  assert.equal(login.status(),403);
  assert.equal((await guest.request.get(base+'/api/town/fixtures',{headers})).status(),401);
  assert.equal((await guest.request.get(base+'/api/town/atlas',{headers})).status(),401);
  await guest.close();
 }
 const p=await join(0);
 if(!returning){
  const duplicate=await p.request.post(base+'/api/town/login',{headers,data:{name:'lINden',password,invite,look:'bea'}});
  assert.equal(duplicate.status(),403);
 }
 await p.waitForTimeout(1200);
 await p.screenshot({path:folder+'/town.png'});
 console.log('Town loaded');
 const pages=[p];
 for(let i=1;i<10;i+=3)pages.push(...await Promise.all([join(i),join(i+1),join(i+2)]));
 await Promise.all(pages.map(page=>page.waitForFunction(()=>window.neighbors?.length===9,null,{timeout:20000})));
 for(const [i,page] of pages.entries())assert.deepEqual(await page.evaluate(()=>window.neighbors.map(n=>n.name).sort()),names.filter((_,j)=>j!==i).sort());
 if(!returning){
  const positions=await Promise.all(pages.map(async page=>(await (await page.request.get(base+'/api/town/snapshot',{headers})).json())));
  assert.equal(new Set(positions.map(data=>JSON.stringify((data.snapshot??data).position.position))).size,10);
  await p.waitForTimeout(700);
  await p.screenshot({path:folder+'/arrivals.png'});
 }
 console.log('10 independent contexts, each sees 9 other names');
 const post=data=>p.request.post(base+'/api/town/login',{headers,data});
 for(const data of [{fixtureId:'aster'},{name:'Eleventh',password,invite,look:'bea'},{name:'Linden',password:password+'x'}])assert.equal((await post(data)).status(),403);
 console.log('Seat 11, wrong password and fixture login refused');
 await p.keyboard.down('d');await p.waitForTimeout(650);await p.keyboard.up('d');
 await p.waitForTimeout(1100);
 await p.screenshot({path:folder+'/company.png'});
 await p.locator('#resident').click();
 if(!returning){
  await p.getByText('Walk to the work bench',{exact:true}).click();
  await p.getByText('Walk to Market Shelter',{exact:true}).waitFor({timeout:45000});
  console.log('Bench reached');
  await p.screenshot({path:folder+'/clue.png'});
 }
 assert.deepEqual(errors,[]);
 console.log(returning?'Ten returning residents verified':'Ten new residents verified');
}finally{
 // Close the ten live presence streams before terminating their browser.
 try{await Promise.all(browser.contexts().map(context=>context.close()));}
 finally{await browser.close();}
}
