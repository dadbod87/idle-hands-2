import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {database,migrate} from '../server/db.ts';
import {TownStore} from '../server/live-store.ts';
import {createCompany} from '../server/company.ts';
import {emptyWickGarden} from '../src/game/wick-garden.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {mkdir} from 'node:fs/promises';
const url=process.env.IH2_DATABASE_URL;
assert(new URL(url).pathname==='/ih2_company_test');
const password=process.env.IH2_TEST_PASSWORD,name='Juniper';
const base='http://127.0.0.1:4298';
const headers={'x-ih2-schema':TOWN_SCHEMA};
if(process.argv.includes('--seed')){
 const pool=database(url);
 try{
  await migrate(pool);
  const invite=process.env.IH2_INVITE;
  const company=await createCompany(pool,invite);
  const actor=await company.authenticate({name,password,invite,look:'casey'});
  const pond={room:'square',position:{x:69,y:68}};
  await new TownStore(pool).ensurePlayer(actor.id,name,undefined,pond);
  await company.visit(actor.id,{room:'square',position:{x:27,y:62}});
  await pool.query('insert into ih2_company.gardens(id,state) values ($1,$2)',[actor.id,{...emptyWickGarden(),revision:12,lantern:true,memories:3}]);
 }finally{await pool.end();}
}else{
 const browser=await chromium.launch({channel:'chrome'});
 const p=await browser.newPage({viewport:{width:1280,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const atlas=async()=>(await (await p.request.get(base+'/api/town/atlas',{headers})).json()).garden;
 const shot=async name=>p.screenshot({path:'.local/company-proof/'+name+'.png'});
 await mkdir('.local/company-proof',{recursive:true});
 try{
  await p.goto(base);
 await p.locator('#begin').click();
  await p.locator('[name=name]').fill(name);
  await p.locator('[name=password]').fill(password);
  await p.locator('form button').first().click();
  await p.waitForURL('**/play?**');
  await p.locator('#world canvas').first().waitFor();
  await p.waitForTimeout(800);
  await p.locator('#resident').click();
  const section=p.locator('section').filter({has:p.getByRole('heading',{name:'The Drowned Path',exact:true})}).last();
  await section.waitFor();
  let rev=12;
  for(const direction of 'enewnwnneeseessseennnn'){
   const label={n:'North',s:'South',e:'East',w:'West'}[direction];
   const button=section.getByRole('button',{name:new RegExp('^'+label)});
   const response=p.waitForResponse(r=>r.url().endsWith('/wick'));
   await button.click({timeout:3500});
   const r=await response;
   assert.equal(r.status(),200);
   assert.equal((await r.json()).garden.revision,++rev);
   await p.waitForTimeout(160);
   if(rev===20){
    const saved=await atlas();
    await p.keyboard.press('Escape');
    await p.locator('#resident').click();await section.waitFor();
    assert.deepEqual((await atlas()).crossing,saved.crossing);
   }
   if(rev===32){await section.evaluate(el=>el.scrollIntoView({block:'center'}));await shot('drowned-path');}
  }
  await p.getByText(/Seed lineage/).waitFor();
  assert((await atlas()).tideSeed);
  await p.getByRole('button',{name:'Garden route · Willow meadow'}).click();
  await p.getByRole('button',{name:/Plant tide lily/}).click({timeout:35000});
  await p.getByText(/Tide lily · Sprouting · Ready in/).waitFor();
  assert((await atlas()).tideGrowing);
  const {id,garden,now}=await (await p.request.get(base+'/api/town/atlas',{headers})).json();
  const pool=database(url);
  try{
   // Only advance the disposable test player's lily. Never alter the town clock.
   const result=await pool.query('update ih2_company.gardens set state=$1 where id=$2 and state=$3::jsonb',
    [{...garden,plantedAt:now-91*60000,readyAt:now-1},id,garden]);
   assert.equal(result.rowCount,1);
  }finally{await pool.end();}
  const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:60000});
  await click('Check growth');
  await click('Gather the bloom');
  const post=n=>p.locator('summary').filter({hasText:'Night post · '+n+' / 6 cards'});
  await post(0).click();
  await click('Post route · Work bench');
  await click('Press a keepsake · 1 bloom');
  await post(1).waitFor();
  await p.keyboard.press('Escape');
  await p.locator('#resident').click();
  await post(1).click();
  await click('Press a keepsake · 1 bloom');
  await post(2).waitFor();
  await click('Post route · Market Shelter');
  const before=await atlas();
  await click('Two letters · 2 cards for 2 seals');
  await post(0).waitFor();
  const replay=await p.request.post(base+'/api/town/wick',{headers,data:{revision:before.revision,action:'send-pair'}});
  assert.equal(replay.status(),409);
  assert.equal((await atlas()).post.seals,2);
  await shot('night-post');
  assert.deepEqual(errors,[]);
  console.log('PASS 22 moves, chart reopen, seed vault, return walk lily harvest, two keepsakes and one payout');
 }catch(e){await shot('path-error');console.log((await p.locator('body').innerText()).slice(-500));throw e;}
 finally{await browser.close();}
}
