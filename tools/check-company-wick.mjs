import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {database} from '../server/db.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
const url=process.env.IH2_DATABASE_URL;
assert(url&&new URL(url).pathname==='/ih2_company_test');
const pool=database(url);
const base='http://127.0.0.1:4298';
const browser=await chromium.launch({channel:'chrome'});
const p=await browser.newPage({viewport:{width:1360,height:820}});
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
const headers={'x-ih2-schema':TOWN_SCHEMA,origin:base};
const atlas=async()=>(await p.request.get(base+'/api/town/atlas',{headers})).json();
const btn=label=>p.getByRole('button',{name:label,exact:true});
const tend=(action,revision)=>p.request.post(base+'/api/town/wick',{headers,data:{action,revision}});
const shot=name=>p.screenshot({path:'.local/company-proof/'+name+'.png'});
async function walk(name,expect){
 const route=btn('Garden route · '+name);
 if(await route.count())await route.click();
 await btn(expect).waitFor({timeout:55000});
}
async function plant(){
 const label='Plant a grave bloom';
 await walk('Willow meadow',label);
 await btn(label).click();
 await btn('Check growth').waitFor();
 const {id,garden,now}=await atlas();
 assert(garden.readyAt>now+44*60000&&garden.readyAt<=now+45*60000);
 assert.equal((await tend('cut',garden.revision)).status(),409);
 // Simulate elapsed time only on this test resident in the disposable database.
 const changed=await pool.query("update ih2_company.gardens set state=jsonb_set(state,'{readyAt}',to_jsonb($2::bigint)) where id=$1 and state=$3::jsonb",[id,now-1,garden]);
 assert.equal(changed.rowCount,1);
 await btn('Check growth').click();
 await btn('Gather the bloom').waitFor();
 return garden.revision;
}
try{
 await p.goto(base);
 await p.locator('#begin').click();
 await p.locator('[name=name]').fill('Linden');
 await p.locator('[name=password]').fill(process.env.IH2_TEST_PASSWORD);
 await p.locator('form button').first().click();
 await p.waitForURL('**/play?**');
 await p.locator('#world canvas').first().waitFor();
 await p.waitForTimeout(1200);
 await p.locator('#resident').click();
 await p.getByText('The keeper’s garden',{exact:true}).waitFor();
 assert.equal((await tend('sow',0)).status(),409);
 const revision=await plant();
 await btn('Close panel').click();await p.waitForTimeout(500);await shot('bloom');
 const cuts=await Promise.all([tend('cut',revision),tend('cut',revision)]);
 assert.deepEqual(cuts.map(r=>r.status()).sort(),[200,409]);
 assert.equal((await atlas()).garden.flowers,1);
 console.log('Early harvest denied and duplicate harvest rejected');
 await p.locator('#resident').click();
 await btn('Garden route · Work bench').waitFor();
 await walk('Work bench','Bind a lantern · 1 bloom');
 await btn('Bind a lantern · 1 bloom').click();
 await btn('Garden route · Willow meadow').waitFor();
 assert.equal((await atlas()).garden.lantern,true);
 await plant();
 await btn('Gather the bloom').click();
 await btn('Garden route · Founders’ pond').waitFor();
 await walk('Founders’ pond','Light the crossing · 1 bloom');
 await btn('Light the crossing · 1 bloom').click();
 await p.getByText(/A mason walks/).waitFor();
 assert.equal((await atlas()).garden.memories,1);
 await btn('Close panel').click();await p.waitForTimeout(400);await shot('lantern');
 assert.deepEqual(errors,[]);
 console.log('Two simulated growing cycles, bench crafting, pond memory and lantern color passed');
}catch(error){await shot('wick-failure');console.log((await p.locator('body').innerText()).slice(-550));throw error;}
finally{await browser.close();await pool.end();}
