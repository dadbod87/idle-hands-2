// Run after npm run build:briar. Drive only visible controls and rendered pixels.
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='.local/briar-browser';
await mkdir(root,{recursive:true});
const url=pathToFileURL(resolve('.local/Briar-Hollow.html')).href;
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height] of [[1280,800],[320,640],[390,844],[667,375],[844,390]]){
  const phone=width<1000;
  const page=await browser.newPage({viewport:{width,height},hasTouch:phone,offline:true,reducedMotion:phone?'reduce':'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150));});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  page.setDefaultTimeout(6500);
  const snap=label=>page.screenshot({path:root+'/'+width+'-'+label+'.png'});
  const click=async selector=>phone?page.locator(selector).tap():page.locator(selector).click();
  try{
   await page.goto(url);
   await page.locator('canvas').waitFor();
   await page.locator('.briar-phase').filter({hasText:'Safe trail'}).waitFor();
   const trailMs=Math.round(await page.evaluate(()=>performance.now()));
   await snap('start');
   await click('#menu');
   await click('#warm > summary');
   await click('#sweep');
   await page.locator('#tuition').filter({hasText:'Sweep caught you'}).waitFor();
   await click('#rush');
   await page.locator('body[data-rehearsing]').waitFor();
   await page.keyboard.down('d');
   await page.getByRole('button',{name:'Quickstep',exact:true}).click();
   await page.keyboard.up('d');
   await page.locator('#tuition').filter({hasText:'Rush 1 · Sweep 0'}).waitFor();
   assert.equal(await page.locator('#review').isVisible(),false);
   await snap('school');
   await click('#warm > summary');
   await click('#mixer > summary');
   await click('#master');
   assert.equal(await page.locator('#master').getAttribute('aria-pressed'),'true');
   await click('#openSample');
   assert.match(await page.locator('#sampleStatus').innerText(),/counter/);
   await click('#master');
   await click('#mixer > summary');
   await click('#resume');
   // Observe animation-frame cadence during the actual first bout, including
   // screenshot and input overhead. The game clock is never replaced.
   const frames=await page.evaluateHandle(()=>{
    const gaps=[];
    let last=0,frame=0;
    function sample(now){
     if(last)gaps.push(now-last);
     last=now;
     frame=requestAnimationFrame(sample);
    }
    frame=requestAnimationFrame(sample);
    return {finish:()=>{cancelAnimationFrame(frame);return gaps;}};
   });
   const box=await page.locator('canvas').boundingBox();
   const scale=Math.min(box.width/448,box.height/464);
   if(phone)await page.touchscreen.tap(box.x+box.width/2-scale*16,box.y+box.height/2+scale*32);
   else await page.keyboard.down('w');
   // The dark teal chalk discs have light soles. Use color segmentation on
   // the actual painted canvas, not hidden actor positions or a test hook.
   const point=await page.waitForFunction(()=>{
    if(document.querySelector('#briar-controls')?.dataset.phase!=='windup')return false;
    const canvas=document.querySelector('canvas'),box=canvas.getBoundingClientRect();
    const {width,height}=canvas;
    const pixels=canvas.getContext('2d').getImageData(0,0,width,height).data;
    const scale=Math.min(width/448,height/464);
    const candidates=[];
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
     const i=(y*width+x)*4;
     if(Math.abs(pixels[i]-20)>21||Math.abs(pixels[i+1]-60)>17||Math.abs(pixels[i+2]-56)>15)continue;
     let group=candidates.find(g=>Math.hypot(x-g.x/g.n,y-g.y/g.n)<14*scale);
     if(!group){group={x:0,y:0,n:0};candidates.push(group);}
     group.x+=x;group.y+=y;group.n++;
    }
    const disc=candidates.filter(c=>c.n>90*scale*scale&&c.n<400*scale*scale).sort((a,b)=>b.n-a.n)[0];
    if(!disc)return false;
    return {x:box.left+disc.x/disc.n*box.width/width,y:box.top+disc.y/disc.n*box.height/height};
   },undefined,{timeout:3500});
   if(!phone)await page.keyboard.up('w');
   const {x,y}=await point.jsonValue();
   if(phone)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
   await snap('sidestep');
   const counter='#briar-controls [data-counter]:enabled';
   await page.locator(counter).waitFor();
   assert.match(await page.locator('.briar-health').innerText(),/6 \/ 6/);
   for(let i=0;i<2;i++){
    await page.locator(counter).waitFor();
    if(phone)await click(counter);else await page.keyboard.press('Space');
   }
   await click('#next');
   const gaps=(await frames.evaluate(log=>log.finish())).sort((a,b)=>a-b);
   await frames.dispose();
   const at=p=>Math.round(gaps[Math.floor((gaps.length-1)*p)]*10)/10;
   console.log('CADENCE',JSON.stringify({width,height,trailMs,frames:gaps.length,medianMs:at(.5),p95Ms:at(.95),maxMs:at(1)}));
   assert.match(await page.locator('#score').innerText(),/Untouched/);
   await click('#press > summary');
   const print=page.locator('#souvenir');
   await print.evaluate(img=>img.decode());
   assert.deepEqual(await print.evaluate(img=>[img.naturalWidth,img.naturalHeight]),[960,1280]);
   assert.match(await print.getAttribute('alt'),/Bailiff · Untouched/);
   const href=await page.locator('#keepPrint').getAttribute('href');
   assert.ok(href.startsWith('data:image/png;base64,')&&href.length>30000);
   assert.equal(href,await print.getAttribute('src'));
   await print.evaluate(img=>img.scrollIntoView({block:'center'}));
   assert.ok(await print.evaluate(img=>{
    const rect=img.getBoundingClientRect(),dialog=img.closest('dialog').getBoundingClientRect();
    return rect.top>=dialog.top&&rect.bottom<=dialog.bottom&&Math.abs(rect.width/rect.height-.75)<.01;
   }));
   await print.screenshot({path:root+'/'+width+'-print.png'});
   await click('#press > summary');
   await click('#incident > summary');await click('#testimony button:nth-child(2)');
   assert.match(await page.locator('#replies').innerText(),/percussion/);
   await snap('statement');
   await click('#moss');
   const step=page.getByRole('button',{name:'Quickstep',exact:true});
   await step.waitFor();
   const bounds=await step.boundingBox();
   assert.ok(bounds&&bounds.width>=44&&bounds.height>=44&&bounds.x+bounds.width<=width);
   if(phone)await step.tap();else await page.keyboard.press('q');
   await page.locator('.quickstep:disabled').waitFor({timeout:900});
   await snap('quickstep');
   await page.locator('.quickstep:enabled').waitFor({timeout:2500});
   // The woodland press is to the left of the starting path. Tap it
   // after a win and verify the same card is still available.
   const pressAt=[box.x+box.width/2-2.45*32*scale,box.y+box.height/2+(5.35*32-15)*scale];
   if(phone)await page.touchscreen.tap(...pressAt);else await page.mouse.click(...pressAt);
   await print.waitFor();
   assert.equal(await print.getAttribute('src'),href);
   await click('#bare');
   await page.locator('.briar-health').filter({hasText:'2 / 6'}).waitFor();
   await snap('bare');
   const aim=[box.x+box.width/2-scale*16,box.y+box.height/2+scale*32];
   if(phone)await page.touchscreen.tap(...aim);else await page.mouse.click(...aim);
   await click('#next');
   await click('#reviewTitle');
   assert.match(await page.locator('#instant').innerText(),/Impact/);
   await page.locator('#scrub').press('Home');
   assert.match(await page.locator('#instant').innerText(),/ms to impact/);
   await page.locator('#chart').scrollIntoViewIfNeeded();
   await snap('last-hit');
   const beforeDrill=await page.locator('#score').innerText();
   await click('#rehearse');
   await page.locator('body[data-rehearsing]').waitFor();
   await page.locator('#verdict').filter({hasText:'Rush caught you'}).waitFor();
   await click('#rehearse');
   await page.locator('body[data-rehearsing]').waitFor();
   await page.keyboard.down('d');
   await step.click();
   await page.keyboard.up('d');
   await page.locator('#verdict').filter({hasText:'Rush dodged'}).waitFor();
   assert.equal(await page.locator('#score').innerText(),beforeDrill);
   assert.equal(await print.getAttribute('src'),href);
   assert.equal(await page.locator('#heading').innerText(),'Dodge drill');
   assert.match(await page.locator('#result').innerText(),/Original bout.*Defeat/);
   await snap('drill-result');
   await click('#reviewTitle');
   assert.match(await page.locator('#instant').innerText(),/Impact.*Drill clear/);
   await page.locator('#chart').scrollIntoViewIfNeeded();
   await snap('comparison');
   await page.locator('#scrub').press('Home');
   assert.match(await page.locator('#instant').innerText(),/Drill in danger/);
   await click('#reviewTitle');
   await click('#chalk');
   assert.equal(await page.locator('#chalk').getAttribute('aria-pressed'),'true');
   await click('#audit');
   await page.locator('#pace').filter({hasText:'Acorns 0/4'}).waitFor();
   if(phone)await page.touchscreen.tap(...aim);else await page.mouse.click(...aim);
   await page.waitForTimeout(1100);
   await snap('audit');
   await click('#menu');
   assert.equal(await page.locator('#heading').innerText(),'Acorn audit');
   await click('#shuffle');
   await page.locator('#pace').filter({hasText:'Paw shuffle'}).waitFor();
   if(phone)await page.touchscreen.tap(...aim);else await page.mouse.click(...aim);
   await page.locator('#next').waitFor({timeout:14000});
   assert.match(await page.locator('#next').innerText(),/Paw shuffle · Defeat/);
   await click('#next');
   assert.match(await page.locator('#score').innerText(),/×/);
   assert.ok(await page.locator('#redeal').isVisible());
   await snap('shuffle');
   await click('#replay');
   await page.locator('.briar-health').filter({hasText:'6 / 6'}).waitFor();
   await click('#menu');
   await click('#shuffle');
   await page.locator('#pace').filter({hasText:'Paw shuffle'}).waitFor();
   await click('#menu');
   await click('#bear');
   await page.locator('.briar-health').filter({hasText:'6 / 6'}).waitFor();
   if(phone){
    const cdp=await page.context().newCDPSession(page);
    const start={id:1,x:box.x+box.width*.55,y:box.y+box.height*.62};
    const drag={...start,x:start.x+39};
    await page.locator('#next').waitFor({state:'hidden'});
    await page.locator('.quickstep:enabled').waitFor();
    try{
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[drag]});
     await page.locator('#ring').waitFor();
     const action=await step.boundingBox();
     const finger={id:2,x:action.x+action.width/2,y:action.y+action.height/2};
     assert.ok(await step.evaluate((node,{x,y})=>node.contains(document.elementFromPoint(x,y)),finger));
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[drag,finger]});
     await page.locator('.quickstep:disabled').waitFor({timeout:900});
     assert.ok(await page.locator('#ring').isVisible());
     await snap('two-thumbs');
    }finally{
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     await cdp.detach();
    }
    await page.locator('#ring').waitFor({state:'hidden'});
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);
   console.log('PASS',width,height);
  }catch(e){await snap('failure');throw e;}
  finally{await page.close();}
 }
}finally{await browser.close();}
