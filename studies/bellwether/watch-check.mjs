import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import './cargo-export.mjs';
const {host}=process.argv.includes('--kit')?
 await import(pathToFileURL(resolve('.local/kit-qa/Idle-Hands-2-Kit/Bellwatch/harbor.mjs')).href):
 await import('./harbor.mjs');
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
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
 const best=read().honors;
 assert(best.some(rank=>rank>0));
 for(const p of [a,b]){
  assert.equal(await p.locator('.honor').count(),3);
  assert.equal(await p.locator('[data-honor]').count(),best.filter(Boolean).length);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(await p.evaluate(()=>state.honors),best);
 }
 await snap(b,'honors-phone');
 await snap(a,'bellclear');
 await perform(a,'collect');
 assert.equal(read().players.Finn.haul.length,1);
 await perform(a,'again');
 await a.goto('about:blank');await b.goto('about:blank');
 await app.close();app=await host(dir,0);
 await login();
 assert.equal(read().project.deadline,deadline);
 assert.deepEqual(read().honors,best);
 await perform(b,'collect');
 assert.equal(read().players.Finn.cargo,3);
 assert.equal(read().players.Mara.cargo,3);
 await perform(b,'walk','pier');
 await perform(b,'fit','wind');
 assert.equal(read().players.Finn.cargo,0);
 assert.equal(await a.evaluate(()=>state.peerFitting),'wind');
 await snap(b,'bellfittings');
 await perform(b,'walk','reef');
 for(let run=0;run<3;run++){
  while(read().hull&&read().boss){
   const signal=await a.evaluate(()=>state.cue);
   const moves=signal===1?['strike','strike']:signal===2?['tune','strike']:
    read().players.Mara.braced?['strike','guard']:['guard','strike'];
   const before=read().round;
   await Promise.all([click(a,'play',moves[0]),click(b,'play',moves[1])]);
   await a.waitForFunction(n=>state.round>n,before);await sync();
  }
  assert.equal(read().boss,0);
  await perform(a,'collect');
  if(run<2)await perform(b,'again');
 }
 await perform(a,'walk','steps');
 await perform(a,'room','quay');
 await click(a,'tour','0');
 await perform(a,'settle','0');
 await perform(a,'landscape','trees');
 await perform(a,'landscape','lights');
 await perform(b,'walk','steps');
 assert.match(await b.locator('#office').innerText(),/Mara lives here/);
 await a.locator('.property img').evaluateAll(items=>Promise.all(items.map(item=>item.decode())));
 await snap(a,'land-office');
 // Separate synthetic after-deadline fixture, not the real clock rehearsal.
 await a.goto('about:blank');await b.goto('about:blank');await app.close();
 const open=read(),after=mkdtempSync(resolve('.local/isle-'));
 for(const r of open.project.receipts)r.at-=7*3600000;
 open.project.deadline-=7*3600000;
 writeFileSync(after+'/watch.json',JSON.stringify(open));
 app=await host(after,0);await login();
 const advance=async(p,type,arg)=>{
  const rev=await p.evaluate(()=>state.rev);
  await click(p,type,arg);
  for(const page of [a,b])await page.waitForFunction(n=>state.rev>n&&!sending,rev);
 };
 await advance(a,'board');await advance(a,'survey');await advance(a,'room','isle');
 await click(a,'tour','4');await advance(a,'settle','4');
 await a.locator('.property img').evaluateAll(items=>Promise.all(items.map(item=>item.decode())));
 await snap(a,'island-estates');
 assert.deepEqual(await a.evaluate(()=>state.mineHome),{lot:4,rooms:['quay','isle'],trees:true,lights:true});
 assert.equal(await b.evaluate(()=>state.me.charts),0);
 await advance(a,'board');
 assert(await a.locator('[data-action=tour][data-arg="0"]').count());
 for(const p of [a,b])assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);
 console.log('PASS · private seats, funding, coordinated fight, two claims, rematch, server restart, preserved deadline, five estates and simulated island transfer');
}finally{await browser?.close();await app.close()}
