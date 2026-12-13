// Run on the built, single-file game. Keep one tab alive across orientation
// changes, four-acorn wins, replays and fresh deals, without reading game internals.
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
 if(process.argv.includes('--audio')){
  await tap('sound');
  await page.locator('#sound[aria-pressed=true]').waitFor();
 }
 await tap('menu');
 if(process.argv.includes('--center'))await tap('chalk');

 const kinds=new Set();
 for(let i=0;i<rounds;i++){
  const [width,height]=sizes[i%sizes.length];
  await page.setViewportSize({width,height});
  await tap(!i?'audit':i%2?'replay':'redeal');
  await page.locator('#pace').filter({hasText:'Acorns 0/4'}).waitFor();
  await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('canvas').clientWidth===document.querySelector('#field').clientWidth);
  const box=await page.locator('canvas').boundingBox();
  const scale=Math.min(box.width/448,box.height/464);
  assert.ok(await page.locator('.briar-actions button').evaluateAll(buttons=>buttons.length===3&&buttons.every(button=>{
   const r=button.getBoundingClientRect();
   return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth;
  })),width+' controls');
  await page.touchscreen.tap(box.x+box.width/2-scale*16,box.y+box.height/2+scale*32);
  // Read the orange kernel at the centre of the cap, then aim at
  // the chalk ring below it. Never ask the simulation for a position.
  for(let card=1;card<=4;card++){
   const point=await page.waitForFunction(()=>{
    if(document.querySelector('#briar-controls')?.dataset.phase!=='windup')return false;
    const canvas=document.querySelector('canvas'),box=canvas.getBoundingClientRect();
    const {width,height}=canvas;
    const pixels=canvas.getContext('2d').getImageData(0,0,width,height).data;
    const scale=Math.min(width/448,height/464);
    let X=0,Y=0,n=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
     const i=(y*width+x)*4;
     if(pixels[i]<250||Math.abs(pixels[i+1]-180)>4||Math.abs(pixels[i+2]-50)>4)continue;
     X+=x;Y+=y;n++;
    }
    if(n<18*scale*scale)return false;
    return {x:box.left+(X/n+.5)*box.width/width,y:box.top+(Y/n+.5+17*scale)*box.height/height};
   },undefined,{timeout:4500});
   const {x,y}=await point.jsonValue();
   await point.dispose();
   const offset=process.argv.includes('--center')?(card%2?1:-1)*.31*32*scale:0;
   await page.touchscreen.tap(x+offset,y);
   await page.locator('#pace').filter({hasText:'Acorns '+card+'/4'}).waitFor({timeout:3500});
   if(card%2===0)await page.locator('#briar-controls [data-counter]:enabled').tap();
  }
  await page.locator('#next').filter({hasText:'Acorn audit · Untouched'}).waitFor();
  await tap('next');
  const result=await page.locator('#score').innerText();
  assert.match(result,/Acorns · 4\/4/);
  assert.equal(result.match(/Rush ✓/g)?.length,2);
  assert.equal(result.match(/Sweep ✓/g)?.length,2);
  kinds.add(result.match(/(?:Rush|Sweep) ✓/g).map(s=>s[0]).join(''));
  if(process.argv.includes('--print')){
   assert.match(await page.locator('#souvenir').getAttribute('alt'),/4\/4 ACORNS/);
   assert.match(await page.locator('#souvenir').getAttribute('alt'),/squirrel/);
  }
  if(!i)await page.screenshot({path:'.local/audit-win.png'});
  assert.deepEqual(errors,[]);
  if((i+1)%5===0||i===rounds-1)console.log(JSON.stringify({rounds:i+1,kinds:[...kinds],nodes:await page.locator('*').count()}));
 }
}catch(e){await browser.contexts()[0]?.pages()[0]?.screenshot({path:'.local/audit-error.png'});throw e;}finally{await browser.close();}
