import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import './cargo-export.mjs';
import {host} from './harbor.mjs';
import {mkdtempSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const dir=mkdtempSync(resolve('.local/watch-'));
const read=()=>JSON.parse(readFileSync(dir+'/watch.json','utf8'));
let app=await host(dir,0),browser;
try{
 const errors=[];
 browser=await chromium.launch({channel:'chrome'});
 const sheet=await browser.newPage({viewport:{width:1024,height:900}});
 await sheet.goto(pathToFileURL(resolve('.local/Bellwether-Art/Catalog.html')).href);
 assert.equal(await sheet.locator('article svg').count(),24);
 await sheet.screenshot({path:'.local/stock.png',fullPage:true});
 await sheet.check('#paper');
 await sheet.selectOption('select','24');
 assert.equal(await sheet.locator('svg').first().evaluate(e=>e.getBoundingClientRect().width),24);
 await sheet.screenshot({path:'.local/stock-small.png',fullPage:true});
 await sheet.close();
 const seats={};
 for(const [name,width,height] of [['Mara',1280,850],['Finn',360,720]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<500});
  p.setDefaultTimeout(4500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  seats[name]=p;
 }
 const {Mara:a,Finn:b}=seats;
 const snap=(p,name)=>p.screenshot({path:'.local/'+name+'.png',fullPage:true});
 const click=(p,action,arg)=>p.locator('button[data-action="'+action+'"]'+(arg?'[data-arg="'+arg+'"]':'')).first().click();
 const sync=async()=>{
  const rev=read().rev;
  for(const p of [a,b])await p.waitForFunction(n=>state?.rev===n&&!sending,rev);
 };
 const login=async()=>{
  for(const [name,p] of Object.entries(seats)){
   await p.goto(app.base+'/#'+app.keys[name]);
   await p.waitForFunction(()=>state!==null);
  }
 };
 const perform=async(p,action,arg)=>{
  const rev=await p.evaluate(()=>state.rev);
  await click(p,action,arg);
  await p.waitForFunction(n=>state.rev>n&&!sending,rev);
  await sync();
 };
 assert.equal((await fetch(app.base+'/events')).status,403);
 await login();
 for(const p of [a,b]){
  await perform(p,'walk','pier');
  for(const m of ['brass','timber']){
   await click(p,'offer',m);
   await perform(p,'fund');
  }
  await perform(p,'walk','reef');
 }
 await a.click('#sound');
 await snap(a,'bellwatch');await snap(b,'bellphone');
 const deadline=read().project.deadline;
 assert(deadline);
 await Promise.all([click(a,'play','guard'),click(b,'play','strike')]);
 await b.waitForFunction(()=>state.round===1);await sync();
 while(read().boss&&read().hull){
  const cue=await a.evaluate(()=>state.cue);
  await perform(a,'play',['guard','strike','tune','guard'][cue]);
  assert.equal(await b.evaluate(()=>state.mine),null);
  assert.equal(await b.evaluate(()=>state.waiting),true);
  await perform(b,'play','strike');
 }
 assert.equal(read().boss,0);
 await snap(a,'bellclear');
 await perform(a,'collect');
 assert.equal(read().players.Finn.haul.length,1);
 await perform(a,'again');
 await a.goto('about:blank');await b.goto('about:blank');
 await app.close();app=await host(dir,0);
 await login();
 assert.equal(read().project.deadline,deadline);
 await perform(b,'collect');
 assert.equal(read().players.Finn.cargo,3);
 assert.equal(read().players.Mara.cargo,3);
 await perform(b,'walk','pier');
 await perform(b,'fit','wind');
 assert.equal(read().players.Finn.cargo,0);
 assert.equal(await a.evaluate(()=>state.peerFitting),'wind');
 await snap(b,'bellfittings');
 for(const p of [a,b])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log('PASS · private seats, funding, coordinated fight, two claims, rematch, server restart, preserved deadline');
}finally{await browser?.close();await app.close()}
