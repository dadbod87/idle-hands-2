// Exercise a complete adventure in an extracted solo build. No prepared save,
// fake clock or injected progress. Run with node tools/check-solo-inkwood.mjs [path/to/Play.html].
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const game=pathToFileURL(resolve(process.argv[2]??'.local/Portable/Play.html')).href;
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [width,height,lead] of [[390,844,'cart'],[1280,800,'birds']]){
  const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width,height}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  page.setDefaultTimeout(30000);
  const tap=name=>page.getByRole('button',{name,exact:true}).tap();
  const ready=()=>page.waitForFunction(()=>window.__pilot?.metrics()?.ready);
  const stock=()=>page.evaluate(()=>window.__pilot.workshop().inventory);
  const walk=async id=>{
   await page.locator('#places').tap();
   const target=page.locator('[data-destination='+id+']');
   for(const detail of await target.locator('xpath=ancestor::details').all()){
    if(!await detail.evaluate(el=>el.open))await detail.locator(':scope > summary').tap();
   }
   await target.tap();
   await page.waitForFunction(id=>window.__pilot.snapshot().nearby===id,id);
   await page.locator('#interact').tap();
  };
  const rotate=async()=>{for(let i=0;i<3;i++)await tap('Turn clockwise');};
  try{
   await page.goto(game);await ready();
   const before=await stock();
   await page.locator('#journal').tap();
   await tap('Inkwood · a parcel for a tree');
   await tap('Walk to Pip');
   await tap('Inkwood · a parcel for a tree');
   if(lead==='cart'){
    await tap('Take the parcel · track the cart');
    await tap('Look for the wren at the bird sign');
   }else{
    await tap('Take the parcel · follow birdsong');
    await tap('Check the inspection stump');
   }
   await tap('Inspect the retired post');
   await tap('Between the arrows');
   await tap('Walk to Pip');
   await tap('Inkwood · follow the parcel');
   await tap('Keep the signed receipt');
   await tap('Inkwood · Trail map');
   await tap('Walk to Echo Cleft');
   for(const bell of ['Star','Root','Wing'])await page.locator('[data-bell='+bell+']').tap();
   await tap('Descend to Moonpool');
   await page.waitForFunction(()=>window.__pilot.snapshot().room==='moonpool');
   await walk('post-map');
   await tap('Walk to West mirror');await rotate();
   await tap('Walk to East mirror');await rotate();
   await tap('Walk to Dead letter office');
   await tap('Invite Stamp to follow');
   await tap('Close panel');
   await walk('east-mirror');await rotate();
   await tap('Walk to Moon mica');
   await tap('Gather moon mica');
   await tap('Challenge the Counterclerk');

   // Reflect the route when the opening safe moon is on the east side.
   const court=page.locator('.counterclerk');
   const east=court.locator('.clerk-choices button').nth(2);
   const reverse=await east.getAttribute('data-intent')==='moon';
   for(const [i,n] of [0,1,1,0,2,2,1].entries()){
    const stone=reverse?2-n:n;
    if(width===390){
     const art=court.locator('canvas'),rect=await art.boundingBox();
     assert(rect);
     await art.tap({position:{x:rect.width*(stone+.5)/3,y:rect.height*216/276}});
    }else await page.keyboard.press(String(stone+1));
    if(i<6)await court.locator('strong').filter({hasText:'Tide '+(i+2)+'/'}).waitFor();
   }
   await court.getByText('Appeal upheld!').waitFor();
   await tap('Fit the pearl at the work bench');
   await tap('Make a Moonpool lamp');
   await tap('Clerk’s pearl');
   await tap('Fit beside the work bench');
   await tap('Close panel');
   await page.reload();await ready();
   await page.waitForFunction(()=>window.__pilot.metrics().visual?.moonLamp==='moon-lamp-pearl');
   await page.locator('#journal').tap();
   await tap('Inkwood bestiary · 3 / 6');await tap('‹ Previous');
   await page.locator('.wild-book').getByText('The Counterclerk',{exact:true}).waitFor();
   // Discover the second finish by following the stump clue from home.
   await tap('Close panel');await page.locator('#journal').tap();
   await tap('Follow the rumbling to the stump');await tap('Toll Mole · Dig for Rootglass');
   const bank=page.locator('.mole-bank button');
   const first=(await bank.first().getAttribute('aria-label')).includes('Crystal')?0:2;
   for(const [i,to] of [first,4,8-first,4].entries()){
    if(width===390)await bank.nth(to).tap();
    else await page.keyboard.press(String(to+1));
    await page.locator('.toll-mole [role=status]').getByText(i===3?'Rootglass earned':(6-i)+' moves').waitFor();
   }
   await tap('Take Rootglass to the bench');await tap('Refit the Moonpool lamp');
   await tap('Rootglass');await tap('Fit beside the work bench');await tap('Close panel');
   await page.reload();await ready();
   await page.waitForFunction(()=>window.__pilot.metrics().visual?.moonLamp==='moon-lamp-rootglass');
   assert.deepEqual(await stock(),before);
   assert.deepEqual(errors,[]);
   console.log(width,lead,'parcel, mirrors, pearl, bestiary, Toll Mole and Rootglass reload passed offline');
  }finally{await page.close();}
 }
}finally{await browser.close();}
