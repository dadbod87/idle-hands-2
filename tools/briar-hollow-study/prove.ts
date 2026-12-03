import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium,webkit,type Page} from '@playwright/test';
import type {HollowStudy} from '../../src/design/briar-hollow.ts';
import type {Point} from '../../src/game/world.ts';

const url='http://127.0.0.1:4268/tools/briar-hollow-study/';
const output=process.argv[2];
if(!output)throw Error('Pass a local evidence directory.');
await mkdir(output,{recursive:true});
type State={view:()=>HollowStudy;screen:(point:Point)=>Point};
declare global {interface Window {briarStudy:State}}
const view=(page:Page)=>page.evaluate(()=>window.briarStudy.view());
const summaries=[];
for(const shape of [
 {name:'desktop',width:1440,height:900,touch:false,text:100},
 {name:'phone',width:320,height:620,touch:true,text:100},
 {name:'phone200',width:320,height:620,touch:true,text:200},
 {name:'short',width:844,height:390,touch:false,text:100},
]){
 const browser=shape.touch?await webkit.launch():await chromium.launch({channel:'chrome'});
 try{
  const context=await browser.newContext({
   viewport:shape,hasTouch:shape.touch,isMobile:shape.touch,reducedMotion:'reduce',
  });
  const page=await context.newPage(),errors:string[]=[],api:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(request.url().includes('/api/'))api.push(request.url());});
  await page.clock.install();
  await page.goto(url);
  await page.evaluate(text=>document.documentElement.style.fontSize=text+'%',shape.text);
  await page.waitForFunction(()=>!!window.briarStudy);
  await page.clock.pauseAt(new Date(Date.now()+1400));
  await page.clock.runFor(300);
  const start=await view(page);
  if(!shape.touch)await page.keyboard.down('ArrowUp');
  for(let step=0;step<19&&(await view(page)).foe.phase!=='warning';step++){
   if(shape.touch&&step%4===0){
    const box=(await page.locator('canvas').boundingBox())!;
    const target=await page.evaluate(()=>{
     const sight=window.briarStudy;
     return sight.screen({x:12.5,y:Math.max(9.6,sight.view().player.y-2.1)});
    });
    await page.touchscreen.tap(box.x+target.x,box.y+Math.max(52,Math.min(target.y,box.height-20)));
   }
   await page.clock.runFor(116);
  }
  if(!shape.touch)await page.keyboard.up('ArrowUp');
  const warned=await view(page);
  assert.equal(warned.foe.phase,'warning',shape.name+' must reach the Bailiff at '+JSON.stringify(warned.player));
  assert.equal(warned.health,6);
  assert.ok(warned.player.y<start.player.y);
  const framing=await page.evaluate(()=>{
   const trial=window.briarStudy,model=trial.view();
   const box=document.querySelector('canvas')!.getBoundingClientRect();
   const foe=trial.screen(model.foe.position),player=trial.screen(model.player);
   return foe.x>26&&foe.x<box.width-26&&foe.y>43&&player.y<box.height-8;
  });
  assert.equal(framing,true,shape.name+' should frame both fighters during the warning');
  await page.screenshot({path:join(output,shape.name+'-warning.png')});
  if(shape.touch){
   const box=(await page.locator('canvas').boundingBox())!;
   const target=await page.evaluate(({x,y})=>window.briarStudy.screen({x:x+1.28,y}),warned.player);
   await page.touchscreen.tap(box.x+target.x,box.y+target.y);
  }else await page.keyboard.down('ArrowRight');
  await page.clock.runFor(310);
  if(!shape.touch)await page.keyboard.up('ArrowRight');
  const dodged=await view(page);
  await page.clock.runFor(warned.foe.until-dodged.at+40);
  const opening=await view(page);
  assert.equal(opening.foe.phase,'opening');
  assert.equal(opening.health,6);
  if(shape.touch)await page.locator('#strike').tap();
  else await page.keyboard.press('Space');
  const firstHit=await view(page);
  assert.equal(firstHit.foe.health,3);
  await page.clock.runFor(500);
  if(shape.touch)await page.locator('#strike').tap();
  else await page.keyboard.press('Space');
  await page.clock.runFor(50);
  const cleared=await view(page);
  assert.equal(cleared.wins,1);
  assert.equal(cleared.foe.phase,'cleared');
  assert.equal(cleared.health,6);
  assert.equal(cleared.snack,true);
  const bounds=await page.locator('button').evaluateAll(buttons=>{
   const canvas=document.querySelector('canvas')!.getBoundingClientRect();
   const buttonsFit=buttons.every(node=>{
    const r=node.getBoundingClientRect();
    const words=document.createRange();
    words.selectNodeContents(node);
    const textFits=[...words.getClientRects()].every(rect=>rect.left>=r.left&&rect.right<=r.right);
    return textFits&&r.width>=44&&r.height>=44&&r.right<=innerWidth&&r.bottom<=innerHeight;
   });
   return {buttonsFit,canvasHeight:canvas.height,overflow:document.documentElement.scrollWidth>innerWidth};
  });
  assert.equal(bounds.buttonsFit,true);
  assert.equal(bounds.overflow,false);
  assert.ok(bounds.canvasHeight>180);
  assert.deepEqual(errors,[]);
  assert.deepEqual(api,[]);
  await page.screenshot({path:join(output,shape.name+'-clear.png')});
  summaries.push({shape,firstHit:firstHit.foe.health,last:cleared.foe.phase,health:cleared.health,
   operation:shape.touch?'native touch-emulated taps':'native keyboard',bounds,errors,api});
 }finally{await browser.close();}
}
await writeFile(join(output,'proof.json'),JSON.stringify({onlyDesignStudy:true,controlledBrowserClock:true,summaries},null,2)+'\n');
