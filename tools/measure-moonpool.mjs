// Run after node tools/portable-solo.mjs. This intentionally uses a fresh
// local browser context. RAF intervals are not GPU presentation timings.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const browser=await chromium.launch({headless:true});
const p=await browser.newPage({viewport:{width:360,height:740},hasTouch:true,offline:true});

const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
p.setDefaultTimeout(16000);

try{
 await p.addInitScript(()=>{

  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:'trail',position:{x:4,y:14}}));
  for(const k of ['pass','trailhead','lookout','delivered','receipt','plate'])localStorage.setItem('ih2:solo:unclaimed:v1:'+k,'1');
  localStorage.setItem('ih2:solo:moonpool:v1:letter','1');
  localStorage.setItem('ih2:solo:moonpool:v1:bank-seal','worn');
  localStorage.setItem('ih2:solo:rootglass:v1','1');
  for(const id of ['shuttle','orchard','burrow'])localStorage.setItem('ih2:solo:loom:v1:'+id+':2','1');
  localStorage.setItem('ih2:solo:loom:v1:rootglass-sash','worn');
  localStorage.setItem('ih2:solo:moonpool:v1:mica','1');localStorage.setItem('ih2:solo:moonpool:v1:lamp','amber/plain');

 });
 await p.goto(pathToFileURL(process.cwd()+'/.local/Portable/Play.html').href+'?sky-study=1&phase=dusk&weather=clear');
 await p.waitForFunction(()=>window.__pilot?.metrics()?.ready);
 const cdp=await p.context().newCDPSession(p);
 const sample=async()=>{
  await cdp.send('HeapProfiler.collectGarbage');
  const dom=await cdp.send('Memory.getDOMCounters');
  const {usedSize}=await cdp.send('Runtime.getHeapUsage');
  return {...dom,heapBytes:usedSize};
 };
 // Label and simulation agree, then wait two animation frames. This includes
 // driver scheduling and is an upper-bound proxy, not an asset-ready event.
 const mark=async(button,room)=>{
  await button.evaluate(e=>e.addEventListener('click',()=>window.stamp=performance.now(),{once:true,capture:true}));
  await button.tap();
  await p.waitForFunction(room=>window.__pilot.snapshot().room===room&&document.querySelector('#location').dataset.room===room,room);
  return p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()-window.stamp)))));
 };
 const entry=[],exit=[],frames=[],memory=[];
 await p.evaluate(()=>{
  window.samples=[];
  let last=0;
  const frame=t=>{
   if(last)window.samples.push(t-last);
   last=t;
   requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
 });
 for(let i=0;i<12;i++){
  await p.locator('#interact').tap();
  entry.push(await mark(p.getByRole('button',{name:'Descend to Moonpool',exact:true}),'moonpool'));
  await p.waitForTimeout(540);
  const out=p.getByRole('button',{name:'Return to Inkwood',exact:true});
  exit.push(await mark(out,'trail'));
  await p.waitForTimeout(520);
  frames.push(...await p.evaluate(()=>window.samples.splice(0)));
  if(i===1||i===6||i===11){
   memory.push({cycle:i+1,...await sample()});
   await p.evaluate(()=>window.samples.splice(0));
  }
 }
 const stats=values=>{
  const a=[...values].sort((a,b)=>a-b);
  const middle=Math.floor(a.length/2);
  const median=(a[middle]+a[Math.floor((a.length-1)/2)])/2;
  return {n:a.length,median,p95:a[Math.ceil(.95*a.length)-1],max:a.at(-1)};
 };
 assert.ok(frames.length>0);
 assert.equal(await p.evaluate(()=>localStorage.getItem('ih2:solo:moonpool:v1:dace')),null);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({
  chromium:browser.version(),entry:stats(entry),exit:stats(exit),
  frames:{...stats(frames),over50:frames.filter(n=>n>50).length},
  memory,rawMs:{entry,exit}
 },null,2));
}finally{await browser.close()}
