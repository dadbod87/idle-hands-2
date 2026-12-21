// Run on the built, single-file game. Keep one tab alive across orientation
// changes, defeats, replays and fresh deals, without reading game internals.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const rounds=Number(process.argv[2]??5);
assert.ok(Number.isInteger(rounds)&&rounds>0&&rounds<=200);
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({offline:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
 page.setDefaultTimeout(15000);
 await page.goto(pathToFileURL(resolve('.local/Briar-Hollow.html')).href);
 const sizes=[[320,640],[667,375],[390,844],[844,390],[1280,800]];
 const tap=id=>page.locator('#'+id).tap();
 await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
 await tap('menu');
 let last;
 const kinds=new Set();
 for(let i=0;i<rounds;i++){
  const [width,height]=sizes[i%sizes.length];
  await page.setViewportSize({width,height});
  await tap(!i?'shuffle':i%2?'replay':'redeal');
  await page.locator('#pace').filter({hasText:'Paw shuffle'}).waitFor();
  await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('canvas').clientWidth===document.querySelector('#field').clientWidth);
  const box=await page.locator('canvas').boundingBox();
  const scale=Math.min(box.width/448,box.height/464);
  assert.ok(await page.locator('.briar-actions button').evaluateAll(buttons=>buttons.length===3&&buttons.every(button=>{
   const r=button.getBoundingClientRect();
   return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth;
  })),width+' controls');
  await page.touchscreen.tap(box.x+box.width/2-scale*16,box.y+box.height/2+scale*32);
  await page.locator('#next').filter({hasText:'Paw shuffle · Defeat'}).waitFor();
  await tap('next');
  const result=await page.locator('#score').innerText();
  const strikes=result.match(/(?:Rush|Sweep) ×/g);
  assert.equal(strikes?.length,3,result);
  assert.equal(new Set(strikes).size,1);
  if(i%2)assert.equal(strikes[0],last);
  last=strikes[0];kinds.add(last);
  assert.deepEqual(errors,[]);
  if((i+1)%5===0||i===rounds-1)console.log(JSON.stringify({rounds:i+1,kinds:[...kinds],nodes:await page.locator('*').count()}));
 }
}finally{await browser.close();}
