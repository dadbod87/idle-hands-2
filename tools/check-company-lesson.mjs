import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
const base='http://127.0.0.1:4298';
assert(process.env.IH2_DATABASE_URL?.endsWith('/ih2_company_test'));
const browser=await chromium.launch({channel:'chrome'});
const headers={'x-ih2-schema':TOWN_SCHEMA};
const errors=[];
async function enter(){
 const p=await browser.newPage({viewport:{width:1160,height:740}});
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base);
 await p.locator('#begin').click();
 await p.locator('[name=name]').fill('Nettle');
 await p.locator('[name=password]').fill(process.env.IH2_TEST_PASSWORD);
 await p.locator('form button').first().click();
 await p.waitForURL('**/play?**');
 await p.locator('#world canvas').first().waitFor();
 await p.waitForTimeout(1000);
 return p;
}
async function workshop(p){
 const data=await (await p.request.get(base+'/api/town/snapshot',{headers})).json();
 return (data.snapshot??data).workshop;
}
const p=await enter();
const btn=name=>p.getByRole('button',{name,exact:true});
const book=async()=>{
 if(await p.locator('#panel').isVisible())await btn('Close panel').click();
 await p.locator('#resident').click();
 await p.getByText(/The last ferry ·/).first().waitFor();
};
try{
 for(const id of ['scrap','timber','supplies']){
  if((await workshop(p)).inventory[id]>=2)continue;
  await book();
  await btn('Gather at the '+id+' depot').click();
  await btn('Collect available '+id).click();
  await p.locator('[data-collection-saved="true"]').waitFor();
 }
 await book();
 await btn('Make my first planter').click();
 await p.getByRole('button',{name:'Make Optimistic planter'}).click();
 await btn('Collect finished work').click();
 await p.locator('[data-bench-bag]').waitFor();
 await book();
 await btn('Open my Bag').click();
 await btn('Arrange furniture').click();
 await p.getByRole('combobox',{name:'Furniture to place'}).selectOption('planter');
 await p.locator('[data-slot="north-east"]').click();
 await btn('Place here').click();
 await p.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
 await p.waitForTimeout(800);
 assert.equal((await workshop(p)).placements['north-east'],'planter');
 const other=await enter();
 assert.equal((await workshop(other)).placements['north-east'],'planter');
 assert.deepEqual(errors,[]);
 console.log('Three depots, craft, claim, placement and second-browser workshop confirmed');
}catch(error){
 console.log((await p.locator('body').innerText()).slice(-700));
 await p.screenshot({path:'.local/company-proof/lesson-failure.png'});throw error;
}finally{await browser.close();}
