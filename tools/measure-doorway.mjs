// Offline Play.html only. Real Places trips, one normal reload, no seeded saves or fake time.
// Usage: node tools/measure-doorway.mjs repeats path/to/Play.html [second/Play.html]
import {chromium} from 'playwright';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {revealPlace} from '../tests/helpers/places.ts';
const repeats=Number(process.argv[2]);
const paths=process.argv.slice(3);
assert(Number.isInteger(repeats)&&repeats>=1&&repeats<=50);
assert([1,2].includes(paths.length));
const kits=paths.map((path,i)=>{
 const html=readFileSync(resolve(path));
 assert(html.includes('const sheets=')&&html.includes('ih2-briar-practice'));
 return {label:i?'B':'A',sha256:createHash('sha256').update(html).digest('hex'),bytes:html.length,url:pathToFileURL(resolve(path)).href};
});
mkdirSync('.local',{recursive:true});
const output=mkdtempSync('.local/doorway-');
console.log(output);
const browser=await chromium.launch({channel:'chromium'});
const sizes=[[320,640],[390,844],[667,375],[1280,800]];
writeFileSync(output+'/kits.json',JSON.stringify({browser:browser.version(),kits:kits.map(({url,...kit})=>kit),repeats,sizes},null,2));
async function visit(kit,width,height,trial){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,offline:true});
 p.setDefaultTimeout(18000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
 const click=locator=>width<900?locator.tap():locator.click();
 const ready=room=>p.waitForFunction(room=>window.__pilot?.metrics().ready&&
  window.__pilot.metrics().presentation.presentedRoom===room&&!document.querySelector('[data-room-frame]'),room);
 const image=label=>p.screenshot({path:output+'/'+kit.label+'-'+width+'-'+label+'.png'});
 async function travel(id,room){
  await click(p.getByRole('button',{name:'Places'}));
  await click(await revealPlace(p,'[data-destination="'+id+'"]'));
  await p.waitForFunction(id=>{
   const s=window.__pilot.snapshot();return s.nearby===id&&!s.walking;
  },id);
  await click(p.locator('#interact'));
  await ready(room);
  const sample=await p.evaluate(()=>window.__pilot.metrics().visual.crossing);
  assert.equal(sample.to,room);assert.equal(sample.hidden,false);assert.equal(sample.retries,0);
  return sample;
 }
 try{
  await p.goto(kit.url);
  await ready('square');
  await travel('workshop','workshop');
  // Start from a saved workshop with a fresh scene, before any square has been drawn.
  await p.reload();await ready('workshop');
  const readyMs=await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
   let previous=performance.now();
   resolve(previous);
   window.sampleApproach={frames:0,worst:0};
   function sample(){
    const report=window.sampleApproach;
    if(!report||window.__pilot.snapshot().room!=='workshop')return;
    const now=performance.now();
    report.frames++;
    report.worst=Math.max(report.worst,now-previous);
    previous=now;
    requestAnimationFrame(sample);
   }
   requestAnimationFrame(sample);
  })));
  const cold=await travel('door','square');
  if(trial===0)await image('arrival');
  const back=await travel('workshop','workshop');
  const warm=await travel('door','square');
  assert.deepEqual(errors,[]);
  const approach=await p.evaluate(()=>window.sampleApproach);
  assert(approach.frames>0);
  const row={kit:kit.label,width,height,trial,readyMs,approach,cold,back,warm};
  appendFileSync(output+'/trials.jsonl',JSON.stringify(row)+'\n');
  console.log(kit.label,width,trial,Math.round(cold.durationMs),Math.round(warm.durationMs));
 }catch(error){await image('error');throw error;}
 finally{await p.close();}
}
try{
 for(let n=0;n<repeats;n++)for(const [index,[width,height]] of sizes.entries()){
  for(const kit of (n+index)%2?[...kits].reverse():kits)await visit(kit,width,height,n);
 }
}finally{await browser.close();}
