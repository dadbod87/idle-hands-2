import {chromium} from 'playwright';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {townHistory} from './restoration-fixture.ts';
import assert from 'node:assert/strict';
const {host}=await import(pathToFileURL(resolve(process.argv[2]??'studies/bellwether/harbor.mjs')).href);
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try{
 const tabs=[];
 for(const [width,height] of [[1280,920],[320,568],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:width===320?'reduce':'no-preference'});
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);tabs.push(p);
 }
 for(const count of [0,3,4,10,36]){
  const dir=mkdtempSync(resolve('.local/ward-')),save=dir+'/watch.json';
  const {s}=townHistory(count);
  if(count===3){
   // Start the 12-hour build with a real browser action.
   assert.equal(s.town.log.length,3);
  }
  writeFileSync(save,JSON.stringify(s));
  let app=await host(dir,0);
  const login=async()=>{
   for(const [i,p] of tabs.entries()){
    await p.goto(app.base+'/#'+app.keys[i===1?'Finn':'Mara']);
    await p.locator('#ward h2').waitFor();
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   }
  };
  const [a,b,c]=tabs;
  try{
   await login();
   await b.locator('[data-action=visit][data-arg=ward]').click();
   assert.equal(await b.evaluate(()=>location.hash),'');
   await b.reload();await b.locator('#ward h2').waitFor();
   if(count===0){
    await a.locator('[data-building="0"] button').click();
    for(const p of tabs)await p.waitForFunction(()=>state.town.ticket===1&&!sending);
    assert(await c.locator('[data-building="1"] button').isDisabled());
    assert(await b.locator('[data-building="1"] button').isEnabled());
   }
   if(count===3){
    await b.locator('[data-building="0"] button').click();
    await a.waitForFunction(()=>state.town.ticket===4);
    const due=await a.evaluate(()=>state.town.properties[0].until);
    assert(due>Date.now()+11*3600000);
    await app.close();app=await host(dir,0);await login();
    assert.equal(await b.evaluate(()=>state.town.properties[0].until),due);
   }
   if(count===36){
    assert.match(await a.locator('#ward').innerText(),/Both workshops open/);
    await a.locator('[data-building="0"] button').click();
    await b.waitForFunction(()=>state.town.properties[0].made===1);
    await b.locator('[data-building="1"] button').click();
    await a.waitForFunction(()=>state.town.properties[1].made===1);
    const saved=JSON.parse(readFileSync(save,'utf8'));
    assert.equal(saved.players.Mara.cargo,1);
    assert.equal(saved.players.Finn.market.coins,s.players.Finn.market.coins+38);
    assert.equal(await b.locator('#ward .turning').evaluate(e=>e.getAnimations().length),0);
   }
   if(count===0||count===36){
    await a.locator('#scene').screenshot({path:'.local/skyline-'+count+'.png'});
    assert.equal(await b.locator('#scene [data-bank-rank]').getAttribute('data-bank-rank'),count?'6':'0');
   }
   if(count===0){
    const offer=await b.evaluate(()=>state.surplus);
    const old=await b.evaluate(()=>state.market.coins);
    await b.locator('[data-action=surplus]').click();
    await b.waitForFunction(n=>state.market.coins===n&&!sending,old+offer.total);
    assert.equal(await b.locator('[data-action=surplus]').count(),0);
    assert.deepEqual(await b.evaluate(()=>state.market.stock),offer.reserved);
    await b.reload();await b.locator('#farm').waitFor();
    assert.deepEqual(await b.evaluate(()=>state.market.stock),offer.reserved);
   }
   for(const p of [a,b])await p.locator('#ward').screenshot({path:'.local/ward-'+count+'-'+p.viewportSize().width+'.png'});
   assert.deepEqual(errors,[]);
   console.log('PASS Riverbank',count,'prior shifts');
  }finally{await app.close()}
 }
}finally{await browser.close()}
