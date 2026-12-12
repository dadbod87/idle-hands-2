import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const url=pathToFileURL(resolve('.local/Idle-Hands-2-Bellwether.html')).href;
const browser=await chromium.launch({channel:'chrome'});
try{
for(const [width,height,phase,weather] of [[1440,900,'night','drizzle'],[320,568,'dusk','overcast'],[844,390,'night','clear'],[390,844,'dawn','drizzle']]){
 const reduced=width!==1440;
 const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference',offline:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 p.setDefaultTimeout(8000);
 const shot=key=>p.screenshot({path:'.local/'+key+width+'.png'});
 const act=(type,id)=>p.locator('[data-action="'+type+'"]'+(id===undefined?'':'[data-id="'+id+'"]')).click();
 const sky=p.locator('#shore-sky');
 try{
  await p.goto(url+'?sky-study=1&weather='+weather+'&phase='+phase);
  assert.equal(await sky.getAttribute('data-weather'),weather);
  assert.equal(await sky.getAttribute('data-phase'),phase);
  await shot('sky');
  if(reduced)assert.equal(await p.evaluate(()=>document.querySelector('#shore-sky').getAnimations({subtree:true}).length),0);
  await p.click('#journal');await act('friends');
  assert.equal(await p.locator('[data-action=companion]').count(),0);
  await p.click('#close');
  for(let i=0;i<3;i++){
   await p.click('#go');
   if(!reduced&&i===0)await p.waitForSelector('#surface ellipse',{state:'attached'});
   await act('survey');
  }
  await p.click('#journal');await act('friends');
  assert(await p.locator('dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await shot('friends');
  await act('companion',0);
  await p.reload();
  await p.waitForSelector('#pal .trotting',{state:'attached'});
  const pos=await p.locator('#pal').getAttribute('transform');
  await shot('friend');
  await p.click('#go');
  await p.locator('dialog').waitFor();
  assert.notEqual(await p.locator('#pal').getAttribute('transform'),pos);
  await p.click('#close');await p.click('#journal');await act('friends');await act('companion',-1);
  assert.equal(await p.locator('#pal > *').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,phase,weather);
 }catch(e){await shot('error');console.error(errors);throw e}
 finally{await p.close()}
}
}finally{await browser.close()}
