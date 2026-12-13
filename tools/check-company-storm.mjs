import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {nearStorm} from '../src/game/stormhart.ts';

const base='http://127.0.0.1:4298',folder='.local/company-proof';
const headers={origin:base,'x-ih2-schema':TOWN_SCHEMA};
const password=process.env.IH2_TEST_PASSWORD;
assert(password&&new URL(process.env.IH2_DATABASE_URL).pathname==='/ih2_company_test');
const browser=await chromium.launch({channel:'chrome'}),errors=[];
const read=async p=>{
 const reply=await p.request.get(base+'/api/town/atlas',{headers});
 assert.equal(reply.status(),200);
 return reply.json();
};
async function enter(name,phone=false){
 const p=await browser.newPage({viewport:phone?{width:390,height:840}:{width:1280,height:820},reducedMotion:phone?'reduce':'no-preference'});
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  const Stream=window.EventSource;
  window.EventSource=class extends Stream{
   constructor(...args){
    super(...args);
    this.addEventListener('stormhart',e=>window.storm=JSON.parse(e.data));
   }
  };
 });
 await p.goto(base);
 await p.locator('#begin').click();
 await p.locator('[name=name]').fill(name);
 await p.locator('[name=password]').fill(password);
 await p.locator('form button').first().click();
 await p.waitForURL('**/play?**');
 await p.locator('#world canvas').first().waitFor();
 await p.waitForFunction(()=>!!window.storm);
 await p.locator('#resident').click();
 const panel=p.locator('.ih2-storm');
 await panel.waitFor();
 const before=await read(p);
 if(!nearStorm(before.location)){
  const denied=await p.request.post(base+'/api/town/storm',{headers,data:{hunt:1,beat:0,move:'spark'}});
  assert.equal(denied.status(),409);
  await panel.locator('summary').first().click();
  await panel.getByRole('button',{name:/Follow the thunder/}).click();
 }
 else await p.keyboard.press('Escape');
 await p.locator('#meadow-fight').getByRole('button',{name:/^Spark/}).waitFor({timeout:90000});
 assert(nearStorm((await read(p)).location));
 assert(await p.locator('#meadow-fight').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 return p;
}
async function move(p,skill){
 const action=p.locator('#meadow-fight').getByRole('button',{name:new RegExp('^'+skill)});
 const pending=p.waitForResponse(r=>r.url()===base+'/api/town/storm',{timeout:13000});
 await action.click({timeout:11000});
 const reply=await pending;
 assert.equal(reply.status(),200);
 return {view:await reply.json(),sent:reply.request().postDataJSON()};
}
try{
 await mkdir(folder,{recursive:true});
 const [a,b]=await Promise.all([enter('Hazel'),enter('Pippin',true)]);
 if(!process.argv.includes('--return')){
  assert.equal((await read(a)).storm.version,0);
  const first=await move(a,'Echo');
  await b.waitForFunction(()=>window.storm?.fight?.echo);
  const second=await move(b,'Spark');
  assert.equal(second.view.fight.hp,31);
  await a.waitForFunction(()=>window.storm?.version===2);
  const replay=await a.request.post(base+'/api/town/storm',{headers,data:first.sent});
  assert.equal(replay.status(),409);
  assert.equal((await replay.json()).version,2);
  await b.locator('.world-wrap').screenshot({path:folder+'/storm-phone.png'});
  // Move away from the last cast with actual steering and wait for the
  // server response before checking health. The other player stays put.
  await a.waitForFunction(()=>document.querySelector('#meadow-fight output')?.textContent.includes('Step out'));
  await a.locator('.world-wrap').screenshot({path:folder+'/storm-locked.png'});
  const mark=first.view.fight.you.mark;
  const key=mark.x>101?'ArrowLeft':'ArrowRight';
  await a.keyboard.down(key);
  try{
   await a.waitForFunction(()=>document.querySelector('#meadow-fight output')?.textContent.includes('Clear ·'),null,{timeout:3500});
  } finally {await a.keyboard.up(key);}
  await a.locator('.world-wrap').screenshot({path:folder+'/storm-clear.png'});
  for(let beat=1;beat<=6;beat++){
   const surge=beat%3===2;
   const one=await move(a,surge?'Shelter':'Echo');
   if(beat===1){
    assert.equal(one.view.fight.you.evaded,true);
    assert.equal(one.view.fight.you.health,first.view.fight.you.health);
    assert.equal(one.view.fight.you.change,0);
   }
   if(!one.view.fight)break;
   const two=await move(b,surge?'Shelter':'Spark');
   if(!two.view.fight)break;
  }
  await Promise.all([a,b].map(p=>p.waitForFunction(()=>window.storm?.record?.wins===1)));
  await a.locator('.world-wrap').screenshot({path:folder+'/storm-win.png'});
 }
 for(const p of [a,b]){
  const {storm}=await read(p);
  assert.equal(storm.record.wins,1);assert.equal(storm.record.shards,1);
  assert.equal(storm.fight,undefined);
  assert(!('records' in storm));
 }
 assert.deepEqual(errors,[]);
 console.log('Stormhart pair verified',process.argv.includes('--return')?'after host restart':'after victory');
}finally{await browser.close();}
