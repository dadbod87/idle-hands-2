import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
const base='http://127.0.0.1:4298';
const password=process.env.IH2_TEST_PASSWORD;
assert(password&&process.env.IH2_DATABASE_URL?.endsWith('/ih2_company_test'));
const browser=await chromium.launch({channel:'chrome'});
const folder='.local/company-proof';
const headers={'x-ih2-schema':TOWN_SCHEMA};
async function signIn(){
 const p=await browser.newPage({viewport:{width:1360,height:820}});
 p.on('pageerror',e=>console.log('Page error',e.message));
 await p.goto(base);
 await p.locator('#begin').click();
 await p.locator('[name=name]').fill('Linden');
 await p.locator('[name=password]').fill(password);
 await p.locator('form button').first().click();
 await p.waitForURL('**/play?**');
 await p.locator('#world canvas').first().waitFor();
 await p.waitForTimeout(1200);
 await p.locator('#resident').click();
 await p.getByText(/The last ferry ·/).first().waitFor();
 return p;
}
try{
 const p=await signIn();
 const atlas=async page=>(await page.request.get(base+'/api/town/atlas',{headers})).json();
 const shot=async label=>p.screenshot({path:folder+'/'+label+'.png'});
 const seen=await atlas(p);
 console.log('Prior chart',seen.marks.length);
 assert(seen.marks.includes('bench'));
 for(let i=0;i<9;i++){
  // Closed mill and letter pages can also offer a walk. Follow only the
  // current story or fairground objective, never a hidden side trip.
  const chapter=p.getByText(/The last ferry ·/).first().locator('..');
  const go=chapter.locator(':scope > button:visible').filter({hasText:/^Walk to /}).first();
  if(!await go.count())break;
  const label=await go.innerText();
  console.log(label);
  await go.click();
  await p.waitForTimeout(1500);
  await shot('walk-'+i);
  try{
   // The meadow deliberately gives control back for a live encounter.
   if(label==='Walk to South meadow'){
    await p.locator('#meadow-fight').waitFor({timeout:50000});
    await p.locator('#feedback').filter({hasText:'step clear of your ring'}).waitFor();
    await p.locator('#resident').click();
   }
   await p.getByText(/The last ferry ·/).first().waitFor({timeout:50000});
   await shot('story-'+i);
  }catch(e){await shot('stuck');console.log((await p.locator('body').innerText()).slice(-500));throw e;}
 }
 await p.getByText('Keeper of the Crossing',{exact:true}).waitFor({timeout:2000});
 await p.getByText(/Fairground scout/).waitFor({timeout:2000});
 const chart=p.getByRole('combobox',{name:'Charted destination'});
 await chart.selectOption('commons-pond');
 await p.getByRole('button',{name:'Zoom in',exact:true}).click();
 const canvas=p.locator('canvas[aria-label*="Discovered landmarks"]');
 assert(await canvas.evaluate(el=>el.clientWidth>el.parentElement.clientWidth));
 await shot('charted-route');
 await p.getByRole('button',{name:'Zoom out',exact:true}).click();
 await p.getByRole('button',{name:'Guide me to Founders’ pond',exact:true}).click();
 await chart.waitFor({timeout:60000});
 const complete=await atlas(p);
 assert.equal(complete.location.room,'square');
 const feet=complete.location.position;
 assert(Math.hypot(feet.x-69,feet.y-68)<2);
 const cookies=await p.context().cookies(base+'/api/town/atlas');
 const token=cookies.find(c=>c.name==='ih2_company');
 assert(token?.httpOnly);
 await p.getByText('Sign out',{exact:true}).click();
 await p.waitForURL(base+'/');
 const denied=await p.request.get(base+'/api/town/atlas',{headers:{...headers,cookie:token.name+'='+token.value}});
 assert.equal(denied.status(),401);
 const second=await signIn();
 assert.deepEqual(new Set((await atlas(second)).marks),new Set(complete.marks));
 console.log('Main and side quests complete, revoked cookie denied, discoveries restored from fresh context',complete.marks.length);
}finally{await browser.close();}
