// Local comparison only. Requests are served from the two specified builds.
// Use separate runs for video and timings so encoding is never part of the sample.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {resolve,sep,join} from 'node:path';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {cpus,release,platform} from 'node:os';
import {createHash} from 'node:crypto';

const [earlier,extracted,mode]=process.argv.slice(2);
if(!earlier||!extracted||!['video','timing','repeat'].includes(mode))
 throw Error('Pass earlier dist directory, extracted Idle-Hands-2 directory, and video, timing or repeat.');
const repeat=mode==='repeat';
const origin='http://127.0.0.1:4289';
const builds=[resolve(earlier),resolve(extracted,'game')];
const manifest=JSON.parse(await readFile(resolve(extracted,'build.json'),'utf8'));
const digest=data=>createHash('sha256').update(data).digest('hex');
const hashes=await Promise.all(builds.map(async root=>digest(await readFile(join(root,'index.html')))));
assert.notEqual(hashes[0],hashes[1],'Choose distinct game builds');
const out=resolve('.local','motion',manifest.source.slice(0,10),repeat?'timing':mode);
await mkdir(out,{recursive:true});
const system=repeat&&process.env.IH2_SYSTEM_CHROME==='1';
const browser=await chromium.launch(system?{headless:true,channel:'chrome'}:{headless:true});
const output=repeat?(system?'system-repeats.json':'bundled-repeats.json'):'samples.json';
const results={candidate:manifest.source,indexHashes:hashes,mode,chrome:browser.version(),cpu:cpus()[0]?.model,platform:platform(),release:release(),samples:[]};
const shapes=[
 ['desktop',1440,900],['phone',390,844],['narrow',360,640],['small',320,640],['short',844,390],['large-text',844,390,200],
];

async function load(which,shape,combat,round=0){
 const light=repeat&&round%2===1;
 const [name,width,height,text=100]=shape,root=builds[which];
 const label=[which?'current':'prior',name,combat?'exchange':'walk'].join('-');
 const viewport={width,height};
 const context=await browser.newContext({viewport,hasTouch:name!=='desktop',reducedMotion:'no-preference',
  serviceWorkers:'block',recordVideo:mode==='video'?{dir:out,size:viewport}:undefined});
 const page=await context.newPage(),errors=[],seen=new Map();
 let bytes=0,estimatedGzip=0;
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());
  const path=url.pathname==='/'?'index.html':url.pathname.slice(1);
  const file=resolve(root,path);
  if(url.origin!==origin||!file.startsWith(root+sep)||path.startsWith('api/')){
   errors.push('Unexpected request: '+url.pathname);
   return route.abort();
  }
  try{
   const body=await readFile(file);
   if(which)assert.equal(digest(body),manifest.files[path],path);
   seen.set(path,body.length);
   bytes+=body.length;
   if(mode!=='video')estimatedGzip+=/\.(js|css|html|svg|json)$/.test(path)?gzipSync(body).length:body.length;
   return await route.fulfill({path:file,headers:{'Cache-Control':'no-store'}});
  }catch(e){errors.push(e.message);await route.abort();}
 });
 await page.addInitScript(({combat,text})=>{
  localStorage.setItem('ih2:pilot-position:v1',JSON.stringify({version:1,room:combat?'pumpworks':'square',
   position:combat?{x:15,y:9}:{x:87,y:30.5}}));
  if(combat)localStorage.setItem('ih2:pumpworks:v1',JSON.stringify({
   version:1,revision:1,health:8,rod:'equipped',oatcake:'packed',satchel:'carried',
   fight:{health:9},recovering:false,cleared:false,reported:false,rematch:false,
  }));
  if(text!==100)document.addEventListener('DOMContentLoaded',()=>document.documentElement.style.setProperty('font-size',text+'%','important'));
 },{combat,text});
 const sample={label,viewport,text};
 if(repeat)Object.assign(sample,{round,light});
 try{
  await page.goto(origin+'/?sky-study=1&phase=day&weather=clear');
  await page.waitForFunction(()=>window.__pilot?.metrics().ready);
  if(combat){
   const wait=fn=>page.waitForFunction(fn,undefined,{timeout:4500});
   await wait(()=>window.__pilot.pumpworksMotion().hopper.phase==='windup');
   const event=async kind=>{
    await page.waitForFunction(k=>window.__pilot.pumpworksMotion().impact?.kind===k,kind,{timeout:3200});
    const state=await page.evaluate(()=>[window.__pilot.pumpworks().health,window.__pilot.pumpworksMotion().enemyHealth]);
    sample[kind]=state;
   };
   await page.keyboard.press('Space');
   await page.keyboard.press('Shift');
   await event('shell');
   await event('blocked');
   await wait(()=>window.__pilot.pumpworksMotion().hopper.phase==='recover');
   await page.waitForTimeout(160);
   await page.keyboard.press('Space');
   await event('counter');
   await wait(()=>window.__pilot.pumpworksMotion().hopper.strikeCooldown===0);
   await page.keyboard.press('Space');
   await event('strike');
   assert.deepEqual(sample.strike,[7,4]);
   await page.waitForTimeout(500);
  }else{
   await page.waitForTimeout(700);
   const start=await page.evaluate(()=>window.__pilot.metrics().presentation.renderedFrames);
   await page.waitForTimeout(1000);
   sample.firstView={bytes,estimatedGzip:mode!=='video'?estimatedGzip:undefined,unique:seen.size};
   sample.layout=await page.evaluate(()=>{
    const canvas=document.querySelector('canvas').getBoundingClientRect();
    return {pageWidth:document.documentElement.scrollWidth,worldHeight:canvas.height,
     worldShare:canvas.height/innerHeight,rootSize:getComputedStyle(document.documentElement).fontSize};
   });
   sample.idleFrames=await page.evaluate(()=>window.__pilot.metrics().presentation.renderedFrames)-start;
   // Drop the first observed frame after waking. Count changes to Phaser's POST_RENDER
   // counter seen from requestAnimationFrame, not simulation ticks or device FPS.
   if(repeat)sample.renderer=await page.evaluate(()=>{
    const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
    const ext=gl?.getExtension('WEBGL_debug_renderer_info');
    return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unreported';
   });
   await page.evaluate(light=>{
    let previous=-1,last=0;
    window.walkProbe={intervals:[],active:true,start:window.__pilot.metrics().presentation.renderedFrames};
    const probe=now=>{
     if(!window.walkProbe.active)return;
     const frames=light?now:window.__pilot.metrics().presentation.renderedFrames;
     if(frames!==previous){
      if(last)window.walkProbe.intervals.push(now-last);
      previous=frames;last=now;
     }
     requestAnimationFrame(probe);
    };
    requestAnimationFrame(probe);
   },light);
   for(let cycle=0;cycle<(repeat?3:1);cycle++)for(const [key,duration] of [['d',780],['w',615],['a',780],['s',615]]){
    await page.keyboard.down(key);await page.waitForTimeout(duration);await page.keyboard.up(key);
   }
   if(repeat)sample.renderCount=await page.evaluate(()=>window.__pilot.metrics().presentation.renderedFrames-window.walkProbe.start);
   const intervals=await page.evaluate(()=>{window.walkProbe.active=false;return window.walkProbe.intervals.slice(1);});
   intervals.sort((a,b)=>a-b);
   assert.ok(intervals.length>5);
   sample.intervals=intervals.length;
   sample.p50ms=+intervals[Math.floor(intervals.length*.5)].toFixed(1);
   sample.p95ms=+intervals[Math.floor(intervals.length*.95)].toFixed(1);
   sample.over50ms=intervals.filter(ms=>ms>50.5).length;
   await page.waitForTimeout(700);
   sample.end=await page.evaluate(()=>window.__pilot.snapshot().position);
   if(which)assert.ok(await page.evaluate(()=>window.__pilot.metrics().visual.footfalls.contacts>0));
  }
  sample.decodedBytes=[...seen.values()].reduce((a,b)=>a+b,0);
  assert.deepEqual(errors,[]);
  assert.ok(seen.has('index.html'));
  results.samples.push(sample);
  console.log(label,JSON.stringify(sample));
  await writeFile(join(out,output),JSON.stringify(results,null,2)+'\n');
 }catch(error){
  console.error(label,errors.slice(0,3));
  await page.screenshot({path:join(out,label+'-failure.png')});
  throw error;
 }finally{
  const video=page.video();
  await context.close();
  if(video){await video.saveAs(join(out,label+'.webm'));await video.delete();}
 }
}

try{
 if(repeat){
  // Alternate build order, with and without per-frame game metrics.
  for(let round=0;round<6;round++){
   for(const which of [1,2,5].includes(round)?[1,0]:[0,1])await load(which,shapes[0],false,round);
  }
 }else for(const [index,shape] of shapes.entries()){
  if(mode==='video'&&!['desktop','phone'].includes(shape[0]))continue;
  for(const which of index%2?[1,0]:[0,1]){
   await load(which,shape,false);
   if(mode==='video')await load(which,shape,true);
  }
 }
}finally{await browser.close();}
