import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TerrainWindow,end,region} from './window.mjs';

for(const speed of [5,15]){
 const w=new TerrainWindow();
 const failed=[];
 for(let i=0;i<2*end*60/speed;i++){
  const x=end-Math.abs(end-i*speed/60);
  const loaded=w.update(x,x>=end||i*speed/60>end?-speed:speed,23,i*1000/60,k=>k,()=>{});
  if(i>4&&!loaded)failed.push(i);
 }
 assert.equal(failed.length,0);assert(w.peak<12);assert(w.releases>45);
 console.log({speed,peak:w.peak,released:w.releases});
}
const walking=process.argv.includes('--walk'),slow=process.argv.includes('--slow');
const tight=process.argv.includes('--tight');
const root=new URL('./',import.meta.url);
const html=readFileSync(new URL('index.html',root),'utf8').replace(/^import .*window.mjs';/m,readFileSync(new URL('window.mjs',root),'utf8'));
const browser=await chromium.launch();
try{
 const p=await browser.newPage({offline:true,viewport:{width:390,height:740}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 if(slow||tight){
  await p.route('https://study.invalid/**',route=>route.fulfill({body:html,contentType:'text/html'}));
  await p.goto('https://study.invalid/?'+[slow?'slow':'',tight?'tight':''].join('&'));
 }else await p.setContent(html);
 await p.evaluate(()=>{
  window.samples=[];let previous=0;
  const sample=t=>{
   if(previous)window.samples.push(t-previous);
   previous=t;requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
 });
 const at=async zone=>{await p.waitForFunction(zone=>document.querySelector('#place').textContent===zone,zone,{timeout:walking?240000:85000});console.log(zone,await p.locator('#metrics').innerText())};
 if(!walking)await p.locator('#speed').click();
 await p.keyboard.down('ArrowRight');
 if(slow&&!walking){
  await p.waitForFunction(()=>window.routeStats.waits>0);
  const threshold=await p.locator('#metrics').innerText();
  assert.match(await p.locator('#story').innerText(),/turn back/);
  await p.keyboard.up('ArrowRight');
  await p.keyboard.down('ArrowLeft');
  await p.waitForFunction(x=>parseInt(document.querySelector('#metrics').innerText)<x-2,parseInt(threshold));
  await p.keyboard.up('ArrowLeft');
  console.log('Retreat while loading',threshold);
  await p.keyboard.down('ArrowRight');
 }
 await at(region(40));await p.keyboard.up('ArrowRight');
 await p.keyboard.down('ArrowLeft');await at(region(0));await p.keyboard.up('ArrowLeft');
 await p.keyboard.down('ArrowLeft');
 await p.waitForFunction(()=>document.querySelector('#metrics').innerText.startsWith('0 /'));
 await p.keyboard.up('ArrowLeft');
 const started=Date.now();
 await p.evaluate(()=>window.samples.length=0);
 await p.keyboard.down('ArrowRight');await at(region(end));
 await p.waitForFunction(()=>document.querySelector('#metrics').innerText.startsWith('900 /'));
 await p.keyboard.up('ArrowRight');
 const elapsed=(Date.now()-started)/1000;
 const result=await p.evaluate(()=>{
  const a=window.samples.sort((a,b)=>a-b);
  return {frames:a.length,p50:a[Math.floor(a.length*.5)],p95:a[Math.floor(a.length*.95)],worst:a.at(-1),over50:a.filter(v=>v>50).length,...window.routeStats};
 });
 console.log({walking,tight,elapsed,...result});
 if(tight)assert(result.reserved<=4);
 if(slow){
  assert.equal(result.failures,1);
  if(!walking)assert(result.waits>0);
 }else assert.equal(result.waits,0);
 assert(result.released>=24&&result.peak<10&&result.regions===6);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
