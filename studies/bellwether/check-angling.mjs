import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
const root=resolve('.local/angling');
mkdirSync(root,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
for(const [width,height] of [[320,568],[1440,900],[844,390]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width===320,reducedMotion:'reduce'}), errors=[];
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const shot=name=>p.screenshot({path:root+'/fish-'+name+width+'.png'});
 const click=async action=>p.locator(action).first().click();
 const action=(kind,id)=>click('[data-action='+kind+']'+(id==null?'':'[data-id="'+id+'"]'));
 const travel=async id=>{await click('#places');await action('travel',id);await p.locator('dialog[open]').waitFor()};
 const fit=async()=>assert(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(e=>e.scrollWidth<=e.clientWidth+1)));
 await p.goto(pathToFileURL(resolve(process.argv[2]??'.local/Idle-Hands-2-Bellwether.html')).href);
 for(let i=0;i<3;i++){await click('#go');await action('survey',i)}
 await click('#go');await action('home',0);
 await travel(1);await fit();await shot('intro');
 assert.ok(await p.locator('[data-action=cast]').evaluateAll(lanes=>lanes.length===5&&lanes.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)));
 const save=()=>p.evaluate(()=>localStorage.getItem('ih2.study.bellwether.v1'));
 const orig=await save();await action('cast',1);await p.locator('[data-action=cast][data-id="1"]:focus').waitFor();assert.equal(await save(),orig);await shot('miss');
 for(const [i,id] of [3,2,4].entries()){
  await action('cast',id);await fit();
  if(i===0){await p.reload();await click('#journal');await action('travel',1)}
  if(i===1){await action('fish');await shot('moon')}
 }
 assert.match(await p.locator('#body').innerText(),/Shoal sign/);
 await action('travel',3);await p.locator('dialog[open]').waitFor();await p.locator('[data-shoal-sign]').first().waitFor({state:'attached'});
 await shot('award');await click('#close');await shot('town');
 await p.reload();await travel(4);await action('home',1);await travel(4);await shot('lodge');
 assert.equal(await p.locator('[data-shoal-sign]').count(),1);
 assert.equal(JSON.parse(await save()).filter(m=>m.type==='cast').length,3);
 assert.deepEqual(errors,[]);
 console.log(width,'pass');await p.close();
}
}finally{await browser.close()}
