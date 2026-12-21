// Run only with the local, disposable combat rehearsal.
import assert from 'node:assert/strict';
import {renderFieldCue} from '../src/audio/combat-cues.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const root='http://127.0.0.1:4396',folder='.local/meadow-pair';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
async function enter(path,width,height){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,reducedMotion:width<1000?'reduce':'no-preference'});
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.notes=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer&&!this.loop)window.notes.push(this.buffer.length);
   return start.apply(this,args);
  };
 });
 await page.addInitScript(()=>{if(localStorage.getItem('ih2:world-effects')===null)localStorage.setItem('ih2:world-effects','off');});
 await page.goto(root+'/'+path);
 await page.waitForURL('**/play?**');
 await page.locator('#meadow-fight [data-move=spark]:enabled').waitFor();
 const button=name=>page.getByRole('button',{name,exact:true});
 await button('Sound settings').click();
 await button('Turn on effects').click();
 await button('Turn off effects').waitFor();
 await button('Close panel').click();
 await page.locator('#meadow-fight strong').first().click();
 return page;
}
async function cast(page,move='spark'){
 const control=page.locator('#meadow-fight [data-move='+move+']:enabled');
 await control.waitFor();
 const request=page.waitForResponse(r=>r.url()===root+'/api/town/storm'&&r.request().method()==='POST');
 if(page.viewportSize().width<1000)await control.tap();
 else await page.keyboard.press(move==='spark'?'1':'2');
 const reply=await request;
 assert.equal(reply.status(),200);
 return (await reply.json()).fight.you;
}
const capture=(page,name)=>page.screenshot({path:folder+'/'+name+'.png'});
// Sample the composited canvas under the phone player's feet. The HUD can
// advance while a reduced-motion scene is still showing a stale frame.
async function checkRing(page){
 const cutoff=Date.now()+1000;
 let gold=0;
 do{
  const png=await page.screenshot({clip:{x:145,y:360,width:100,height:86}});
  gold=await page.evaluate(async data=>{
   const image=new Image();
   image.src='data:image/png;base64,'+data;
   await image.decode();
   const canvas=document.createElement('canvas');
   canvas.width=image.width;canvas.height=image.height;
   const ctx=canvas.getContext('2d');
   ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,image.width,image.height).data;
   // The sky tint sits above the Phaser canvas. Match the composed
   // amber at the current time of day without changing the town clock.
   const shade=document.querySelector('.town-sky-overlay')?.firstElementChild;
   if(!shade)throw Error('Missing town sky');
   const [r,g,b,a=1]=getComputedStyle(shade).backgroundColor.match(/[\d.]+/g).map(Number);
   const [red,green,blue]=[255,207,117].map((n,i)=>Math.round(n*(1-a)+[r,g,b][i]*a));
   let count=0;
   for(let i=0;i<pixels.length;i+=4){
    if(Math.abs(pixels[i]-red)<5&&Math.abs(pixels[i+1]-green)<5&&Math.abs(pixels[i+2]-blue)<5)count++;
   }
   return count;
  },png.toString('base64'));
 }while(gold<110&&Date.now()<cutoff);
 console.log('Private ring pixels',gold);
 assert.ok(gold>=110,'The amber ring must appear while motion is reduced');
}
try{
 await mkdir(folder,{recursive:true});
 const [a,b]=await Promise.all([enter('hart',1280,800),enter('hart-peer',390,844)]);
 try{
  const mark=(p,state)=>p.locator('#meadow-fight[data-footing='+state+']');
  const first=await cast(a);
  await mark(a,'inside').waitFor();
  await a.locator('.meadow-outcome:empty').waitFor({state:'attached'});
  const peer=await cast(b);
  assert.notDeepEqual(first.mark,peer.mark);
  await a.locator('.meadow-outcome').filter({hasText:/Arrival|Hit/}).waitFor();
  assert.match(await mark(a,'inside').locator('output').innerText(),/Step out/);
  assert.match(await a.locator('#feedback').innerText(),/gold ring/);
  await capture(a,'arrival');
  await a.keyboard.down('a');
  try{await mark(a,'clear').waitFor({timeout:2200});}
  finally{await a.keyboard.up('a');}
  await mark(b,'inside').waitFor();
  await checkRing(b);
  assert.match(await a.locator('#feedback').innerText(),/Stay clear/);
  assert.match(await b.locator('#feedback').innerText(),/gold ring/);
  await Promise.all([capture(a,'safe'),capture(b,'marked')]);
  const next=await cast(a);
  assert.equal(next.evaded,true);
  assert.equal(next.health,first.health);
  const guarded=await cast(b,'shelter');
  assert.equal(guarded.evaded,false);
  assert.ok(guarded.health>peer.health);
  await mark(b,'inside').waitFor();
  await b.locator('.meadow-outcome').filter({hasText:'Blocked'}).waitFor();
  await capture(b,'guard');
  await b.locator('#meadow-fight.surge [data-move=shelter]:enabled').waitFor();
  assert.match(await mark(b,'inside').locator('.meadow-instruction').innerText(),/Lightning · dodge or Shelter/);
  const counter=await cast(b,'shelter');
  assert.equal(counter.dealt,7);
  assert.equal(counter.health,100);
  await b.locator('.meadow-outcome').filter({hasText:'Blocked · Counter −7'}).waitFor();
  await capture(b,'counter');
  await cast(b,'echo');
  const sounds=async(page,cue)=>{
   const size=renderFieldCue(cue,AUDIO_RATE).length;
   await page.waitForFunction(n=>window.notes.includes(n),size,{timeout:3000});
   assert.equal(await page.evaluate(n=>window.notes.filter(l=>l===n).length,size),1,cue);
  };
  await sounds(a,'hart-dodge');
  await sounds(b,'hart-reflect');
  await sounds(b,'hart-echo');
  console.log('Dodge, lightning return and Echo each scheduled once');
  assert.deepEqual(errors,[]);
  console.log('Separate marks, arrival, private step, dodge, Shelter and lightning counter passed');
 }catch(e){await Promise.all([capture(a,'failed-a'),capture(b,'failed-b')]);throw e;}
}finally{await browser.close();}
