// Run after node tools/portable-solo.mjs. No hosted services or real player data.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const b=await chromium.launch();
try{
 for(const touch of [false,true]){
  const p=await b.newPage({offline:true,hasTouch:touch,viewport:touch?{width:390,height:844}:{width:1280,height:800}});
  p.setDefaultTimeout(10000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   window.contexts=[];
   const Original=window.AudioContext;
   window.AudioContext=class extends Original{constructor(...args){super(...args);window.contexts.push(this)}};
  });
  const ready=async()=>{await p.waitForFunction(()=>window.__pilot?.metrics()?.ready);assert.equal(await p.evaluate(()=>window.contexts.length),0)};
  const gesture=()=>touch?p.touchscreen.tap(190,375):p.keyboard.press('ArrowRight');
  const check=async n=>{await p.waitForFunction(n=>window.contexts.filter(c=>c.state==='running').length===n,n)};
  await p.goto(pathToFileURL('.local/Portable/Play.html').href);await ready();
  await gesture();await check(2);
  await p.locator('#place-sound').click();
  await p.locator('#toggle-effects').filter({hasText:'Turn off effects'}).click();
  await p.locator('.place-music-controls button.primary').filter({hasText:'Pause music'}).click();
  await check(0);
  await p.reload();await ready();await gesture();
  assert.equal(await p.evaluate(()=>window.contexts.length),0);
  await p.locator('#place-sound').click();
  await p.locator('#toggle-effects').filter({hasText:'Turn on effects'}).click();await check(1);
  await p.reload();await ready();await gesture();await check(1);
  assert.equal(await p.evaluate(()=>window.contexts.length),1);
  assert.deepEqual(errors,[]);console.log(touch?'Touch':'Keyboard','PASS: no autoplay, first gesture, mute, remembered effects-only');await p.close();
 }
}finally{await b.close()}
