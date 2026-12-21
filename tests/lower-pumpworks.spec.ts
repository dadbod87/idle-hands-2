import AxeBuilder from '@axe-core/playwright';
import {bagPocket,inspectBagItem} from './bag-ui.ts';
import {expect, test, type Page} from '@playwright/test';
import type {LowerView} from '../src/game/lower-pumpworks.ts';
import {COLLECTOR_SALVAGE_TRAY} from '../src/game/lower-pumpworks-room.ts';
import {miteOrigin} from '../src/game/lower-pumpworks.ts';
import {STORAGE_LIMIT} from '../src/game/live-workshop.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {WORKSHOP_FRONT,type Point} from '../src/game/world.ts';
import {FIRST_AID_CHECKPOINT,type SharedFieldView} from '../src/game/shared-field.ts';
import {revealPlace} from './helpers/places.ts';

type Pilot={
  sharedDepths():LowerView|null;
  sharedField():SharedFieldView|null;
  snapshot():{room:string;position:Point;nearby:string|null;walking:boolean};
  screenPoint(x:number,y:number):Point;
  metrics():{visual:{
    camera:{zoom:number;worldView:{x:number;y:number;width:number;height:number}};
    depthsChestLabels:{text:string;appearance:'closed'|'locked'|'open'|null;bounds:{x:number;y:number;width:number;height:number}}[];
    depthsChestReward:{kind:string|null;visible:boolean}|null;
    depthsBraceActive:boolean;
    depthsResidentMark:boolean;
    depthsMitePose:string|null;
    depthsStrikeMark:boolean;
    depthsWaterLight:number|null;
  }};
};
function projectedTileWidth(page:Page){
  return page.evaluate(()=>{
    const pilot=(window as Window&{__pilot?:Pilot}).__pilot!;
    return pilot.screenPoint(1,0).x-pilot.screenPoint(0,0).x;
  });
}
async function storesThreshold(page:Page){
 const coordinates=[{x:31.35,y:29.31},{x:31.35,y:29.57},{x:31.35,y:30.03}];
 const points=await page.evaluate(coords=>{
  const pilot=(window as Window&{__pilot?:Pilot}).__pilot!;
  return coords.map(({x,y})=>pilot.screenPoint(x,y));
 },coordinates);
 const box=(await page.locator('canvas').boundingBox())!;
 const top=Math.round(box.y+points[0]!.y)-1;
 const clip={x:Math.round(box.x+points[0]!.x)-2,y:top,width:5,height:Math.ceil(points[2]!.y-points[0]!.y)+4};
 expect(clip.x).toBeGreaterThan(box.x);
 expect(clip.y+clip.height).toBeLessThan(box.y+box.height);
 const png=await page.screenshot({clip,scale:'css'});
 return page.evaluate(async ({data,rows})=>{
  const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
  const layer=canvas.getContext('2d')!;
  layer.drawImage(image,0,0);
  return rows.map(y=>[...layer.getImageData(2,y,1,1).data]);
 },{data:png.toString('base64'),rows:points.map(({y})=>Math.round(box.y+y)-top)});
}
function combatLabelsFit(page:Page){
  return page.locator('#depths-controls .pump-action-row button:not([hidden])').evaluateAll(buttons=>
    buttons.every(button=>{
      const ration=button.querySelector('.pump-food-face');
      const text=document.createRange();text.selectNodeContents(ration?.firstChild??button.firstChild!);
      const rects=text.getClientRects();
      if(rects.length!==1)return false;
      if(ration)text.selectNodeContents(ration);
      const box=button.getBoundingClientRect(),glyphs=text.getBoundingClientRect();
      return glyphs.left>=box.left&&glyphs.right<=box.right&&box.height>=44;
    }));
}
const read=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.snapshot());
async function tapShell(page:Page,enemy:NonNullable<LowerView['enemy']>){
 const lift=enemy.id==='mite'?.53:enemy.id==='crawler'?.81:1.28;
 const at=await page.evaluate(({x,y})=>{
  const p=(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(x,y);
  const b=document.querySelector('canvas')!.getBoundingClientRect();
  return {x:b.x+p.x,y:b.y+p.y};
 },{x:enemy.position.x,y:enemy.position.y-lift});
 await page.touchscreen.tap(at.x,at.y);
}
const view=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.sharedDepths());
const chestLabels=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.depthsChestLabels);
const mitePose=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.depthsMitePose);
const braceActive=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.depthsBraceActive);
const chestReward=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.depthsChestReward);

for(const device of [
  {name:'desktop',width:1440,height:900,touch:false,resident:'Hazel'},
  {name:'phone',width:320,height:640,touch:true,resident:'Birch'},
]){
  test('Lower Pumpworks has a private playable mite and a lasting Stores reward · '+device.name,async({browser,baseURL},info)=>{
    test.setTimeout(145000);
    const context=await browser.newContext({viewport:{width:device.width,height:device.height},hasTouch:device.touch});
    const page=await context.newPage();
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    const button=(label:string)=>page.getByRole('button',{name:label,exact:true});
    const act=(label:string)=>device.touch?button(label).tap():button(label).click();
    const go=async(id:string)=>{
      await act('Places');
      const choice=page.locator('[data-destination="'+id+'"]');
      if(device.touch)await choice.tap();else await choice.click();
      await expect.poll(async()=>(await read(page))?.nearby,{timeout:24000}).toBe(id);
    };
    const move=async(point:Point)=>{
      const at=await page.evaluate(to=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(to.x,to.y),point);
      const map=page.locator('canvas');
      if(device.touch)await map.tap({position:at});else await map.click({position:at});
    };
    const screenshot=(name:string)=>page.screenshot({path:info.outputPath(device.name+'-'+name+'.png')});
    try{
      await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
      await act(device.resident);
      await act('Enter the Pumpworks');
      await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
      await go('pumpworks-locker');
      await act('Inspect Survey locker');
      await act('Equip rod and take kit');
      await act('Close panel');
      await go('depths-hatch');
      await act('Enter Lower Pumpworks');
      await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks-depths');
      await expect.poll(async()=>(await view(page))?.weapon).toBe('rod');
      await expect(page.locator('#location')).toContainText('Lamplit landing');
      await expect(page.locator('#feedback')).toHaveText('Follow the floor trail to the stairs.');
      await screenshot('landing');
      if(!device.touch){
        const zoom=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.camera.zoom);
        await page.setViewportSize({width:2560,height:1440});
        await expect.poll(zoom).toBeGreaterThan(1.2);
        await screenshot('wide-landing');
        await page.setViewportSize({width:device.width,height:device.height});
        await expect.poll(zoom).toBe(1);
      }

      await act('Places');
      const routes=page.getByRole('region',{name:'Lower Pumpworks routes'});
      await expect(routes).toBeVisible();
      await expect(routes.getByRole('button',{name:'Walk to Freight lift'})).toHaveAccessibleDescription('Opens from below');
      const stores=routes.getByRole('button',{name:'Walk to Stores chest'});
      await expect(stores).toHaveAccessibleDescription('Optional salvage');
      if(device.touch)await page.waitForTimeout(230);
      await expect(routes).toContainText('Dashed path leads from the landing to the stairs.');
      await expect(routes.locator('figcaption')).toContainText('You are here · Lamplit landing');
      await screenshot('route-card');
      if(device.touch){
        await page.setViewportSize({width:844,height:390});
        const map = routes.locator('svg');
        const stairs = routes.getByRole('button',{name:'Walk to Lower sluice'});
        await expect(map).toBeInViewport({ratio:1});
        await expect(stairs).toBeInViewport({ratio:1});
        const mapBounds = (await map.boundingBox())!;
        const stairsBounds = (await stairs.boundingBox())!;
        expect(stairsBounds.x).toBeGreaterThanOrEqual(mapBounds.x+mapBounds.width);
        expect(stairsBounds.y).toBeLessThan(mapBounds.y+mapBounds.height);
        await screenshot('short-route-card');
        await page.evaluate(()=>document.documentElement.style.fontSize='200%');
        const panel=page.getByRole('dialog',{name:'Route card'});
        expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
        await page.keyboard.press('Tab');
        await stairs.focus();
        await expect(stairs).toBeInViewport({ratio:1});
        const stairsDetail=panel.getByText('Walk around uncleared chambers',{exact:true});
        await expect(stairsDetail).toBeInViewport({ratio:1});
        const lowerWordLines=await stairs.locator('span').evaluate(label=>{
          const word=document.createRange();
          word.setStart(label.firstChild!,0);
          word.setEnd(label.firstChild!,5);
          return word.getClientRects().length;
        });
        expect(lowerWordLines).toBe(1);
        const routeAudit=await new AxeBuilder({page}).include('#panel').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
        expect(routeAudit.violations.map(({id})=>id)).toEqual([]);
        await screenshot('short-route-card-large');
        await page.evaluate(()=>document.documentElement.style.fontSize='');
        await page.setViewportSize({width:device.width,height:device.height});
      }
      if(device.touch)await stores.tap();
      else{await stores.focus();await page.keyboard.press('Enter');}
      await expect.poll(async()=>(await read(page))?.nearby,{timeout:24000}).toBe('depths-tool-chest');
      await expect.poll(()=>chestLabels(page)).toContainEqual(expect.objectContaining({text:'Stores chest',appearance:'closed'}));
      await expect(page.locator('#location')).toContainText('Stores');
      await expect.poll(async()=>{
       const [floor,wall,voidStone]=await storesThreshold(page);
       return floor![0]!>wall![0]!+35&&wall![1]!>voidStone![1]!+24;
      }).toBe(true);
      await screenshot('stores');
      if(device.touch)await page.emulateMedia({reducedMotion:'reduce'});
      await expect(page.locator('#depths-controls .pump-control-status')).toHaveText('Stores chest · optional salvage');
      const claimed=page.waitForResponse(response=>response.url().endsWith('/api/town/depths')&&response.request().method()==='POST');
      await act('Open Stores chest');
      expect((await (await claimed).json()).stockChanged).toBe(true);
      if(device.touch){
        await expect.poll(()=>chestReward(page)).toEqual({kind:null,visible:false});
      }else{
        await expect.poll(()=>chestReward(page),{intervals:[20]}).toEqual({kind:'tool-chest',visible:true});
        await screenshot('stores-chest-reward');
        await expect.poll(()=>chestReward(page)).toEqual({kind:'tool-chest',visible:false});
      }
      await expect(page.locator('#feedback')).toContainText('2 Scrap added to Bag');
      await expect(button('Stores chest collected')).toBeDisabled();
      await expect.poll(async()=>(await view(page))?.progress.toolClaim).toEqual(expect.any(String));
      await expect.poll(()=>chestLabels(page)).toContainEqual(expect.objectContaining({text:'Stores chest · empty',appearance:'open'}));
      await screenshot('stores-collected');
      if(device.touch)await page.emulateMedia({reducedMotion:'no-preference'});

      // Use Places to get near the gallery and use ordinary world tap for the encounter.
      await go('depths-gallery');
      await move({x:miteOrigin.x-4.4,y:miteOrigin.y+.25});
      await expect.poll(()=>mitePose(page),{timeout:8000,intervals:[25]}).toMatch(/^scuttle-/);
      await screenshot('mite-chase');
      if(device.touch){
        await page.setViewportSize({width:844,height:390});
        const controls=page.locator('#depths-controls');
        for(const name of ['Strike','Brace'])await expect(controls.getByRole('button',{name,exact:true})).toBeInViewport({ratio:1});
        await screenshot('short-combat');
      }
      await expect.poll(async()=>(await view(page))?.enemy?.phase,{timeout:16000,intervals:[40]}).toBe('windup');
      const warning=(await view(page))!.enemy!;
      await expect.poll(()=>mitePose(page),{intervals:[25]}).toBe('coiled');
      await screenshot('mite-warning');
      // Watch for the server-confirmed brace before the lunge resolves.
      await expect(button('Brace')).toHaveAttribute('aria-pressed','false');
      expect(await braceActive(page)).toBe(false);
      const started=performance.now();
      let sawBrace=false,sawOpening=false;
      // Sample the server state, button and rendered guard together. A
      // lunge clears the guard, so consecutive RPCs can straddle the hit.
      const guarding=()=>button('Brace').evaluate(brace=>{
        const pilot=(window as Window&{__pilot?:Pilot}).__pilot!;
        return pilot.sharedDepths()?.braced===true&&pilot.metrics().visual.depthsBraceActive&&
          brace.getAttribute('aria-pressed')==='true';
      });
      while(performance.now()-started<17000){
        const next=await view(page);
        if(next?.progress.miteCleared)break;
        if(next?.enemy?.phase==='windup'&&!next.braced){
          if(device.touch)await act('Brace');else await page.keyboard.press('Shift');
        }
        if(!sawBrace&&await guarding()){
          sawBrace=true;
          await screenshot('brace');
        }
        if(sawBrace&&next?.enemy?.phase==='opening'&&await button('Strike').isEnabled()){
          if(!sawOpening&&await mitePose(page)==='open'){
            sawOpening=true;
            await screenshot('mite-opening');
          }
          if(device.touch){if(next.strikeCue==='ready')await tapShell(page,next.enemy);}else await page.keyboard.press('Space');
        }
        await page.waitForTimeout(70);
      }
      expect(sawBrace).toBe(true);
      expect(sawOpening).toBe(true);
      await expect(button('Brace')).toHaveAttribute('aria-pressed','false');
      await expect.poll(()=>braceActive(page)).toBe(false);
      expect(warning.warning?.kind).toBe('lunge');
      expect((await view(page))?.progress.miteCleared).toBe(true);
      await page.reload();
      await expect.poll(async()=>(await view(page))?.progress.miteCleared,{timeout:15000}).toBe(true);
      expect((await view(page))?.progress.toolClaim).toBeTruthy();
      await expect.poll(()=>chestReward(page)).toEqual({kind:null,visible:false});
      await act('Places');
      await expect(stores).toHaveAccessibleDescription('Collected');
      const cache=routes.getByRole('button',{name:'Walk to Mite cache',exact:true});
      await expect(cache).toHaveAccessibleDescription('Ready to open');
      if(device.touch)await cache.tap();else await cache.press('Enter');
      await expect.poll(async()=>(await read(page))?.nearby,{timeout:18000}).toBe('depths-mite-cache');
      await expect.poll(()=>chestLabels(page)).toContainEqual(expect.objectContaining({text:'Mite cache',appearance:'closed'}));
      await expect(page.locator('#feedback')).toContainText('Choose Open Mite cache.');
      await screenshot('mite-cache-ready');
      await act('Open Mite cache');
      await expect.poll(async()=>(await view(page))?.progress.miteKeyClaim).toEqual(expect.any(String));
      await expect(button('Mite cache collected')).toBeDisabled();
      await act('Journal');
      const trophy=page.locator('[data-filter-mite-keepsake]');
      await expect(trophy).toContainText('Filter Mite’s Spare Key');
      const keyArt=trophy.locator('img');
      await expect(keyArt).toHaveAttribute('src','/art/pumpworks/filter-mite-key.svg');
      await expect.poll(()=>keyArt.evaluate((image:HTMLImageElement)=>image.naturalWidth)).toBeGreaterThan(0);
      await trophy.scrollIntoViewIfNeeded();
      await screenshot('mite-key-journal');
      await act('Valve-runner Helmet · Open in Gear');
      const hat=page.locator('[data-earned-headwear=valve]');
      await expect(hat).toContainText('Mite cache in Lower Pumpworks');
      await act('Wear Valve-runner Helmet');
      await expect(hat).toContainText('Wearing');
      await screenshot('valve-runner-in-gear');
      const texture=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.headwear?.texture);
      await act('Close panel');
      await expect.poll(texture).toBe('headwear-valve');
      await page.reload();
      await expect.poll(texture,{timeout:16000}).toBe('headwear-valve');
      await expect.poll(async()=>(await view(page))?.progress.miteKeyClaim,{timeout:15000}).toEqual(expect.any(String));
      expect(errors).toEqual([]);
    }finally{await context.close();}
  });
}

test('The Collector alternates readable moves and awards a permanent keepsake after a fresh touch outing',async({browser,baseURL},info)=>{
  test.setTimeout(165000);
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  const page=await context.newPage();
  await page.addInitScript(()=>{
    const effects:number[]=[];
    Object.assign(window,{__collectorEffects:effects});
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
      if(!this.loop&&this.buffer)effects.push(this.buffer.length);
      start.apply(this,args);
    };
  });
  const effectFrames=()=>page.evaluate(()=>(window as Window&{__collectorEffects:number[]}).__collectorEffects);
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  const button=(label:string)=>page.getByRole('button',{name:label,exact:true});
  const tap=(label:string)=>button(label).tap();
  const go=async(id:string)=>{
    await tap('Places');
    await page.locator('[data-destination="'+id+'"]').tap();
    await expect.poll(async()=>{
      const current=await read(page);
      return !current?.walking&&current?.nearby===id;
    },{timeout:26000}).toBe(true);
  };
  const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
  const walk=async(to:Point)=>{
    const map=page.locator('canvas');
    const at=await page.evaluate(point=>new Promise<Point>(resolve=>requestAnimationFrame(()=>
      resolve((window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(point.x,point.y)))),to);
    const box=(await map.boundingBox())!;
    expect(at.x,JSON.stringify({to,at,box,current:await read(page)})).toBeGreaterThan(1);
    expect(at.x).toBeLessThan(box.width-1);
    expect(at.y).toBeGreaterThan(1);
    expect(at.y).toBeLessThan(box.height-1);
    await map.tap({position:at,timeout:2600});
    await expect.poll(async()=>{
      const current=await read(page);
      return !!current&&!current.walking&&distance(current.position,to)<.3;
    },{timeout:2600,intervals:[45]}).toBe(true);
  };
  const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
  try{
    await page.addInitScript(()=>{if(localStorage.getItem('ih2:world-effects')===null)localStorage.setItem('ih2:world-effects','off');});
    await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
    await tap('Cypress');
    await tap('Enter the Pumpworks');
    await go('pumpworks-locker');
    await tap('Inspect Survey locker');
    await tap('Equip rod and take kit');
    await tap('Borrow padded vest');
    await tap('Close panel');
    await go('depths-hatch');
    await tap('Enter Lower Pumpworks');
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks-depths');
    await go('depths-stairs-down');
    await tap('Descend to the lower sluice');
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks-sluice');
    await go('depths-kiln-chest');
    await tap('Open Kiln chest');
    await expect(page.locator('#feedback')).toContainText('1 Timber and 1 Supplies');
    expect((await view(page))?.enemy).toBeNull();

    await page.setViewportSize({width:320,height:640});
    await expect(page.locator('#depths-controls .pump-action-row button:visible')).toHaveCount(3);
    await expect.poll(()=>combatLabelsFit(page)).toBe(true);
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    await expect.poll(()=>combatLabelsFit(page)).toBe(true);
    await page.evaluate(()=>document.documentElement.style.fontSize='100%');
    await tap('Places');
    await expect(page.getByRole('region',{name:'Lower sluice routes'})).toContainText('Dashed path joins the Kiln and Spillway.');
    await shot('wheelhouse-route');
    await tap('Close panel');
    for(const x of [43,39,35.5])await walk({x,y:29});
    await walk({x:35.35,y:24.5});
    await shot('wheelhouse-kiln-mouth');
    // Resize in a quiet part of the dungeon before trying an actual compact tap.
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    await expect.poll(()=>projectedTileWidth(page)).toBeLessThan(31);
    await walk({x:35.25,y:22.1});
    await shot('wheelhouse-compact-tap');
    await page.evaluate(()=>document.documentElement.style.fontSize='100%');
    await expect.poll(()=>projectedTileWidth(page)).toBeCloseTo(32,0);
    await walk({x:31.1,y:22.1});
    await shot('wheelhouse-turn');
    await walk({x:30.6,y:18.2});
    await walk({x:30.5,y:15.5});
    expect((await view(page))?.enemy).toBeNull();
    await shot('wheelhouse-spillway-mouth');
    await page.setViewportSize({width:390,height:844});
    await go('depths-spillway');
    await expect(page.locator('#feedback')).toContainText('Brace lunges. Step out of pressure rings.');
    await expect.poll(()=>page.locator('#feedback').evaluate(el=>el.scrollHeight<=el.clientHeight+1)).toBe(true);
    for(const x of [25.5,30,34.5,39])await walk({x,y:14});
    expect((await view(page))?.progress.collectorClaim).toBeNull();
    const actionTops=()=>page.locator('#depths-controls .pump-action-row button:not([hidden])')
      .evaluateAll(controls=>controls.map(control=>control.getBoundingClientRect().top));
    const done=new Set<number>(),patterns=new Set<string>();
    const waitPhase=async(phase:'windup'|'opening')=>{
      await expect.poll(async()=>(await view(page))?.enemy?.phase,{timeout:10500,intervals:[35]}).toBe(phase);
      return (await view(page))!.enemy!;
    };
    while(!(await view(page))?.progress.collectorCleared&&done.size<4){
      let enemy=(await view(page))?.enemy;
      if(!patterns.size||!enemy||enemy.phase!=='opening'||done.has(enemy.until)){
        enemy=await waitPhase('windup');
        const warning=enemy.warning!;
        const before=await actionTops();
        const first=!patterns.has(warning.kind);
        patterns.add(warning.kind);
        if(first)await shot('collector-'+warning.kind);
        if(warning.kind==='pressure'){
          const here=(await read(page))!.position;
          const away=Array.from({length:16},(_,index)=>{
            const angle=index*Math.PI/8;
            return {x:warning.from.x+Math.cos(angle)*3.55,y:warning.from.y+Math.sin(angle)*3.55};
          }).filter(point=>point.x>34.6&&point.x<50.4&&point.y>6.4&&point.y<18)
            .sort((first,second)=>distance(here,first)-distance(here,second))[0]!;
          if(distance(here,warning.from)<3.32)await walk(away);
        }else{
          await expect.poll(async()=>{
            const active=await view(page);
            return active?.enemy?.phase==='windup'&&active.enemy.until-active.serverAt<1100;
          },{timeout:4200,intervals:[35]}).toBe(true);
          await tap('Brace');
        }
        enemy=await waitPhase('opening');
        const after=await actionTops();
        expect(after).toHaveLength(before.length);
        after.forEach((top,i)=>expect(Math.abs(top-before[i]!)).toBeLessThanOrEqual(1));
      }
      const current=(await read(page))!.position;
      const gap=distance(current,enemy.position);
      if(gap>1.68)await walk({
        x:enemy.position.x+(current.x-enemy.position.x)*1.05/gap,
        y:enemy.position.y+(current.y-enemy.position.y)*1.05/gap,
      });
      const prior=enemy.health;
      const struck=page.waitForResponse(reply=>reply.url().endsWith('/api/town/depths')&&reply.request().method()==='POST');
      await expect.poll(async()=>(await view(page))?.strikeCue,{timeout:1200,intervals:[25]}).toBe('ready');
      await tapShell(page,enemy);
      const result=await (await struck).json();
      expect(result.ok,result.message).toBe(true);
      expect(result.view.enemy?.health??0).toBe(prior-4);
      done.add(enemy.until);
    }
    expect((await view(page))?.progress.collectorCleared).toBe(true);
    expect(patterns).toEqual(new Set(['lunge','pressure']));
    expect((await view(page))!.progress.health).toBeGreaterThan(0);
    await tap('Journal');
    const find=button('Find Collector’s chest on the route card');
    await expect(find).toBeInViewport({ratio:1});
    const beforeRoute=await read(page);
    await find.tap();
    const route=button('Walk to Collector’s chest');
    await expect(route).toBeFocused();
    await expect(page.locator('[data-route-target]')).toContainText('Collector’s chest');
    const markedChest=page.locator('[data-route-marker="depths-collector-chest"]');
    await expect(markedChest).toHaveAttribute('data-spotlight','');
    await expect(markedChest).toHaveAttribute('data-chest-stage','ready');
    await expect(route).toHaveAccessibleDescription('Ready to open');
    await expect(route).toBeInViewport({ratio:1});
    expect((await read(page))?.position).toEqual(beforeRoute?.position);
    await shot('collector-reward-route');
    await route.tap();
    await expect.poll(async()=>(await read(page))?.nearby,{timeout:26000}).toBe('depths-collector-chest');
    const reward=page.waitForResponse(reply=>reply.url().endsWith('/api/town/depths')&&reply.request().method()==='POST');
    await tap('Open Collector’s chest');
    expect((await (await reward).json()).stockChanged).toBe(true);
    await expect(page.locator('#feedback')).toContainText('Overdue Gauge');
    await expect(page.locator('#feedback')).toContainText('Training point earned');
    await expect(button('Collector’s chest collected')).toBeDisabled();
    await shot('collector-claim');
    await tap('Places');
    await expect(markedChest).toHaveAttribute('data-chest-stage','collected');
    await tap('Close panel');
    await page.reload();
    await expect.poll(async()=>(await view(page))?.progress.collectorClaim,{timeout:15000}).toEqual(expect.any(String));
    await tap('Journal');
    await expect(button('Find Collector’s chest on the route card')).toHaveCount(0);
    const keepsake=page.locator('[data-collector-keepsake]');
    await expect(keepsake).toContainText('Collector’s Overdue Gauge');
    await keepsake.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await shot('collector-journal');
    await tap('Close panel');
    await go('depths-collector-bell');
    await expect(button('Ring for rematch')).toBeEnabled();
    expect(await effectFrames()).toEqual([]);
    await tap('Sound settings');
    await tap('Turn on effects');
    await expect(button('Turn off effects')).toBeVisible();
    await tap('Close panel');
    await shot('collector-rematch-bell');
    await tap('Ring for rematch');
    await expect.poll(effectFrames).toEqual([3859]);
    await expect(button('Inspect bell')).toBeEnabled();
    await expect(page.locator('#depths-controls .pump-control-status')).toHaveText('Enter the chamber');
    expect((await view(page))?.enemy).toBeNull();
    await walk({x:34.6,y:14});
    await walk({x:37.5,y:13.6});
    await expect.poll(async()=>(await view(page))?.enemy?.id).toBe('collector');
    await expect.poll(async()=>(await view(page))?.enemy?.warning?.kind).toBe('lunge');
    await shot('collector-rematch-warning');
    await walk({x:34.6,y:14});
    await walk({x:32,y:14});
    await expect.poll(async()=>(await view(page))?.collectorChallenge?.status).toBe('ended');
    expect((await view(page))?.progress.collectorClaim).toEqual(expect.any(String));
    await go('depths-lift-bottom');
    await tap('Ride the freight lift up');
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks-depths');
    await expect.poll(async()=>(await view(page))?.progress.liftOpen).toBe(true);
    expect(errors).toEqual([]);
  }finally{await context.close();}
});

test('The archive has a distinct sweep, a safe bypass and a one-time salvage chest',async({browser,baseURL},info)=>{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  const page=await context.newPage();
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const tap=async(point:Point)=>{
    const position=await page.evaluate(to=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(to.x,to.y),point);
    await page.locator('canvas').tap({position});
  };
  const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')});
  let holdFieldRead=false;
  let sampledField:()=>void,releaseField:()=>void;
  const sampled=new Promise<void>(resolve=>{sampledField=resolve;});
  const release=new Promise<void>(resolve=>{releaseField=resolve;});
  await page.route('**/api/town/field',async route=>{
    if(!holdFieldRead||route.request().method()!=='GET')return route.continue();
    holdFieldRead=false;
    const beforePractice=await route.fetch();
    sampledField();
    await release;
    await route.fulfill({response:beforePractice});
  });
  try{
    await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
    await button('Juniper').tap();
    await expect.poll(async()=>(await view(page))?.weapon).toBe('rod');
    expect((await view(page))?.enemy).toBeNull();
    await page.setViewportSize({width:320,height:640});
    await expect.poll(async()=>page.evaluate(()=>{
      const visual=(window as Window&{__pilot?:Pilot}).__pilot!.metrics().visual;
      const frame=visual.camera.worldView;
      const name=visual.depthsChestLabels.find(label=>label.text==='Archive chest · locked'&&label.appearance==='locked');
      if(!name)return false;
      const {x,y,width,height}=name.bounds;
      return x>=frame.x&&y>=frame.y&&x+width<=frame.x+frame.width&&y+height<=frame.y+frame.height;
    })).toBe(true);
    const glints=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot!.metrics().visual.depthsWaterLight);
    await expect.poll(glints).toBeGreaterThan(0);
    const phase=await glints();
    await expect.poll(glints).not.toBe(phase);
    await shot('archive-waterlight-narrow');
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(glints).toBe(0);
    await page.waitForTimeout(200);
    await expect.poll(glints).toBe(0);
    await shot('archive-still-water');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await shot('archive-label-narrow');
    await page.setViewportSize({width:390,height:844});
    await button('Journal').tap();
    await expect(button('Find Archive chest on the route card')).toHaveCount(0);
    await expect(button('Find Mite cache on the route card')).toBeVisible();
    await button('Close panel').tap();
    await button('Places').tap();
    const archive=button('Walk to Archive chest');
    await expect(archive).toHaveAccessibleDescription('Guarded by the valve crawler');
    await expect(archive).toBeDisabled();
    await expect(page.locator('[data-route-marker="depths-archive-chest"]')).toHaveAttribute('data-chest-stage','guarded');
    await shot('phone-route-guarded-archive');
    await button('Close panel').tap();

    await tap({x:47.55,y:24.1});
    await expect.poll(async()=>(await view(page))?.enemy?.warning?.kind,{intervals:[35]}).toBe('sweep');
    const before=(await view(page))!.progress.health;
    await expect(page.locator('#depths-controls')).toContainText('Sweep · move out of the fan');
    await expect(button('Eat oatcake')).toBeDisabled();
    await expect.poll(async()=>(await view(page))?.progress.health,{intervals:[45]}).toBe(before-2);
    await page.setViewportSize({width:844,height:390});
    for(const label of ['Strike','Brace','Eat oatcake'])await expect(button(label)).toBeInViewport({ratio:1});
    await shot('archive-ration-short');
    holdFieldRead=true;
    await expect(button('Eat oatcake').locator('[data-food-stock]')).toHaveText('1');
    await button('Eat oatcake').tap();
    await expect.poll(async()=>(await view(page))?.progress.health).toBe(before);
    await expect.poll(async()=>(await view(page))?.impact?.kind,{intervals:[35]}).toBe('heal');
    await sampled;
    const noFood=button('No field food');
    await expect(noFood).toBeDisabled();
    await expect(noFood.locator('[data-food-stock]')).toHaveText('0');
    await page.setViewportSize({width:390,height:844});
    await expect(page.locator('#depths-controls')).toContainText('Sweep · move out of the fan');
    // Take the north edge of the sweep, then close during the recovery.
    await tap({x:49.1,y:22.55});
    await shot('archive-sweep');
    await expect.poll(async()=>(await view(page))?.enemy?.phase,{intervals:[35]}).toBe('opening');
    expect((await view(page))?.progress.health).toBe(before);
    const inReach=page.locator('#depths-controls[data-opening-in-reach]');
    await expect(inReach).toContainText('In reach · strike now');
    await expect.poll(()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.depthsStrikeMark),{intervals:[35]}).toBe(true);
    await shot('archive-strike-cue');
    const target=(await view(page))!.enemy!;
    const feet=(await read(page))!.position;
    await tapShell(page,target);
    await expect.poll(async()=>(await view(page))?.enemy?.health,{intervals:[45]}).toBe(4);
    await tapShell(page,target);
    expect((await read(page))!.walking).toBe(false);
    expect((await read(page))!.position).toEqual(feet);
    await expect.poll(async()=>(await view(page))?.strikeCue,{timeout:900,intervals:[25]}).toBe('ready');
    await button('Strike').tap();
    await expect.poll(async()=>(await view(page))?.progress.crawlerCleared).toBe(true);
    await expect.poll(()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.depthsStrikeMark)).toBe(false);
    await expect(page.locator('#depths-controls .pump-control-status')).toHaveText('Archive chest unlocked');
    await expect(page.locator('#feedback')).toContainText('Rodwork +4');
    await button('Bag').tap();
    await bagPocket(page,'equipment').tap();
    await inspectBagItem(page,'Sounding rod',true);
    const practice=page.getByRole('progressbar',{name:'Rodwork practice toward rank 1'});
    await expect(practice).toHaveAttribute('value','0');
    const ration=button('Inspect Oatcake');
    await expect(ration).toHaveAttribute('data-bag-gear-drag','');
    await inspectBagItem(page,'Oatcake',true);
    const oatcake=page.locator('.pump-oatcake');
    await expect(oatcake).toHaveText(/Oatcake ×1 · restores up to/);
    releaseField!();
    await expect(oatcake).toHaveText('Oatcake used');
    await expect(ration).not.toHaveAttribute('data-bag-gear-drag');
    await inspectBagItem(page,'Sounding rod',true);
    await expect(page.getByRole('progressbar',{name:'Rodwork practice toward rank 2'})).toHaveAttribute('value','0');
    await button('Close panel').tap();

    await page.setViewportSize({width:320,height:640});
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    await button('Journal').tap();
    const find=button('Find Archive chest on the route card');
    const both=page.locator('[data-ready-reward]');
    await expect(both).toHaveCount(2);
    await expect(both.nth(0)).toHaveAttribute('data-ready-reward','depths-archive-chest');
    await expect(both.nth(1)).toHaveAttribute('data-ready-reward','depths-mite-cache');
    await expect(find).toBeInViewport({ratio:1});
    await shot('archive-journal-ready');
    await page.getByText('Recent field notes',{exact:true}).tap();
    const notes=page.getByRole('list',{name:'Recent field notes'});
    await expect(notes.getByText('Rodwork reached rank 1.',{exact:true})).toHaveCount(1);
    await shot('phone-rodwork-rank-note');
    await button('Close panel').tap();
    await button('Journal').tap();
    await expect(find).toBeInViewport({ratio:1});
    await find.press('Enter');
    await expect(archive).toBeFocused();
    await expect(archive).toHaveAccessibleDescription('Ready to open');
    await expect(archive).toBeInViewport({ratio:1});
    const chestBounds=await archive.boundingBox();
    const mapHeader=await page.locator('#panel .dialog-head').boundingBox();
    expect(chestBounds!.y).toBeGreaterThanOrEqual(mapHeader!.y+mapHeader!.height);
    await shot('archive-reward-route');
    await page.evaluate(()=>document.documentElement.style.fontSize='');
    await archive.tap();
    await expect.poll(async()=>(await read(page))?.nearby).toBe('depths-archive-chest');
    const receipt=page.waitForResponse(response=>response.url().endsWith('/api/town/depths')&&response.request().method()==='POST');
    await button('Open Archive chest').tap();
    expect((await (await receipt).json()).stockChanged).toBe(true);
    await expect(button('Archive chest collected')).toBeDisabled();
    await expect(page.locator('#feedback')).toContainText('Archive Waterline Chart');
    await expect(page.locator('#depths-controls .pump-control-status')).toHaveText('West passage leads to the stairs');
    await shot('archive-claim');
    await page.reload();
    await expect.poll(async()=>(await view(page))?.progress.archiveClaim).toEqual(expect.any(String));
    expect((await view(page))?.oatcake).toBe(false);
    await button('Bag').tap();
    await bagPocket(page,'equipment').tap();
    await expect(button('Inspect Oatcake')).toHaveCount(0);
    await button('Close panel').tap();
    await button('Journal').tap();
    const keepsake=page.locator('[data-archive-keepsake]');
    await expect(keepsake).toContainText('Archive Waterline Chart');
    await expect(find).toHaveCount(0);
    await expect(button('Find Mite cache on the route card')).toBeVisible();
    await keepsake.scrollIntoViewIfNeeded();
    await shot('archive-waterline-chart');
    const report=page.locator('.depths-journal-report');
    await report.getByText('Lower Pumpworks · 1/5 chests',{exact:true}).tap();
    await expect(report.locator('dt').filter({hasText:'Archive chest'})).toBeVisible();
    await expect(report.locator('dd').filter({hasText:/^Collected$/})).toHaveCount(1);
    await shot('archive-journal');
    await button('Open route card').tap();
    await expect(archive).toHaveAccessibleDescription('Collected');
    await button('Walk to Upper Pumpworks').tap();
    await expect.poll(async()=>(await read(page))?.nearby,{timeout:20000}).toBe('depths-exit');
    await button('Return to Upper Pumpworks').tap();
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
    // Both floors keep Sound clear of the fight at phone widths. On a
    // wider playfield the same focused button moves back beside the map.
    const audio=page.locator('#place-sound');
    await expect(page.locator('.header-actions > #place-sound')).toBeVisible();
    expect(await audio.evaluate(el=>el.getBoundingClientRect().bottom<=
      document.querySelector('#world')!.getBoundingClientRect().top)).toBe(true);
    await audio.focus();
    await page.setViewportSize({width:800,height:700});
    await expect(page.locator('.world-wrap > #place-sound')).toBeVisible();
    await expect(audio).toBeFocused();
    await page.setViewportSize({width:320,height:640});
    await expect(page.locator('.header-actions > #place-sound')).toBeVisible();
    await expect(audio).toBeFocused();
    await page.reload();
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
    await button('Journal').tap();
    await expect(report.getByText('Lower Pumpworks · 1/5 chests',{exact:true})).toBeVisible();
    expect(errors).toEqual([]);
  }finally{releaseField!();await context.close();}
});

test('Bow, staff and pike register distinct visible hits in the lower works',async({browser,baseURL},info)=>{
  const elder=process.env.IH2_ELDER_TEST_URL??'http://127.0.0.1:4231';
  if(!['http://127.0.0.1:4231','http://127.0.0.1:4281'].includes(elder))throw Error('Use the isolated Elder town.');
  for(const {resident,weapon,action,touch} of [
    {resident:'Fir',weapon:'bow',action:'Shoot',touch:false},
    {resident:'Hemlock',weapon:'staff',action:'Cast',touch:true},
    {resident:'Elder',weapon:'pike',action:'Thrust',touch:true},
  ]){
    const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch});
    const page=await context.newPage();
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    const act=(label:string)=>{
      const button=page.getByRole('button',{name:label,exact:true});
      return touch?button.tap():button.click();
    };
    try{
      await page.goto((weapon==='pike'?elder:baseURL)+'/?town=1&sky-study=1&phase=day&weather=clear');
      await act(resident);
      await expect.poll(async()=>(await view(page))?.weapon).toBe(weapon);
      if(weapon==='staff'){
        await page.setViewportSize({width:320,height:640});
        await page.evaluate(()=>document.documentElement.style.fontSize='200%');
        await expect(page.locator('#depths-controls .pump-action-row button:visible')).toHaveCount(4);
        await expect.poll(()=>combatLabelsFit(page)).toBe(true);
        const shellControls=page.locator('header .header-actions > button:visible, footer .game-controls > button:visible');
        await expect.poll(()=>shellControls.evaluateAll(controls=>{
          const shell=document.querySelector('.shell')!.getBoundingClientRect();
          return controls.every(control=>{
            const target=control.getBoundingClientRect();
            return target.left>=shell.left+1&&target.right<=shell.right-1&&target.width>=44&&target.height>=44;
          });
        })).toBe(true);
        await expect.poll(()=>projectedTileWidth(page)).toBeLessThan(31);
        await page.screenshot({path:info.outputPath('phone-staff-controls-large.png')});
        await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
        await page.setViewportSize({width:390,height:844});
        await expect.poll(()=>projectedTileWidth(page)).toBeCloseTo(32,0);
      }
      const tapFloor=async(point:Point)=>{
        // The equipment snapshot can arrive before the first dungeon
        // camera frame. Wait for an on-canvas projection before aiming.
        const handle=await page.waitForFunction(to=>{
          const pilot=(window as Window&{__pilot?:Pilot}).__pilot!;
          const box=document.querySelector('canvas')!.getBoundingClientRect();
          const p=pilot.screenPoint(to.x,to.y);
          return !document.querySelector('[data-room-frame]')&&p.x>0&&p.y>0&&p.x<box.width&&p.y<box.height?p:null;
        },point,{timeout:5000});
        const position=await handle.jsonValue() as Point;
        await handle.dispose();
        const canvas=page.locator('canvas');
        if(touch)await canvas.tap({position});else await canvas.click({position});
      };
      await tapFloor({x:47.55,y:24.1});
      await expect.poll(async()=>(await view(page))?.enemy?.warning?.kind,{intervals:[35]}).toBe('sweep');
      await tapFloor({x:47.9,y:22.5});
      await expect.poll(async()=>(await view(page))?.enemy?.phase,{intervals:[35]}).toBe('opening');
      await act(action);
      const impact=async()=>(await view(page))?.impact;
      await expect.poll(impact,{intervals:[25]}).toMatchObject({kind:'strike',weapon});
      await page.screenshot({path:info.outputPath('archive-'+weapon+'-hit.png')});
      if(weapon==='bow')await expect(page.locator('#feedback')).toContainText('Counter landed');
      await expect.poll(async()=>(await view(page))?.enemy?.health).toBe(weapon==='staff'?6:5);
      expect(errors).toEqual([]);
    }finally{await context.close();}
  }
});

test('The clearing blade unlocks at the survey locker and teaches its own short-range skill',async({browser,baseURL},info)=>{
  test.setTimeout(60000);
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  const page=await context.newPage();
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const tap=(name:string)=>button(name).tap();
  const go=async(id:string)=>{
    await tap('Places');
    await page.locator('[data-destination="'+id+'"]').tap();
    await expect.poll(async()=>{
      const current=await read(page);
      return !current?.walking&&current?.nearby===id;
    },{timeout:24000}).toBe(true);
  };
  try{
    await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
    await tap('Sedge');
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks');
    await tap('Inspect Survey locker');
    await tap('Borrow clearing blade');
    await expect(page.locator('#feedback')).toContainText('Clearing blade equipped');
    await tap('Close panel');
    await tap('Bag');
    await bagPocket(page,'equipment').tap();
    await inspectBagItem(page,'Clearing blade',true);
    const blade=page.locator('[data-pump-bag=blade]');
    await expect(blade.locator('img')).toHaveAttribute('src','/art/pumpworks/clearing-blade.svg');
    await expect(blade.locator('.weapon-facts dt')).toHaveText(['Damage','Counter damage','Reach','Attack recovery']);
    await expect(blade.locator('.weapon-facts dd strong')).toHaveText(['2','3','1.35 tiles','0.4 s']);
    await expect(blade.getByRole('button',{name:'Pack clearing blade'})).toBeVisible();
    await blade.scrollIntoViewIfNeeded();
    await page.screenshot({path:info.outputPath('clearing-blade-bag.png')});
    await tap('Close panel');
    await go('depths-hatch');
    await tap('Enter Lower Pumpworks');
    await expect.poll(async()=>(await view(page))?.weapon).toBe('blade');
    await go('depths-gallery');
    const toward={x:miteOrigin.x-3.1,y:miteOrigin.y+.25};
    const position=await page.evaluate(to=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(to.x,to.y),toward);
    await page.locator('canvas').tap({position});
    await expect.poll(async()=>(await view(page))?.enemy?.phase,{intervals:[45]}).toBe('windup');
    await expect.poll(async()=>{
      const current=await view(page);
      return current?.enemy?.phase==='windup'&&current.enemy.until-current.serverAt<1000;
    },{intervals:[45]}).toBe(true);
    await tap('Brace');
    await expect.poll(async()=>(await view(page))?.enemy?.phase,{intervals:[45]}).toBe('opening');
    let strikes=0;
    page.on('request',request=>{
      if(request.method()==='POST'&&request.url().endsWith('/api/town/depths')&&request.postDataJSON()?.action==='strike')strikes++;
    });
    const resetProbe=await button('Strike').evaluateHandle(control=>({seen:new Promise<LowerView['impact']|undefined>(resolve=>{
      const section=control.closest('#depths-controls')!;
      const watch=new MutationObserver(()=>{
        // A live frame can arrive before the reply. Wait for the request to
        // settle directly. Brace now has its own 2.2 s recovery, which can
        // outlast the entire 400 ms strike reset.
        if(!control.hasAttribute('data-weapon-resetting')||section.getAttribute('aria-busy')!=='false')return;
        watch.disconnect();
        if(!(control as HTMLButtonElement).disabled){resolve(undefined);return;}
        const impact=(window as Window&{__pilot?:Pilot}).__pilot?.sharedDepths()?.impact;
        control.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        document.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true,cancelable:true}));
        resolve(impact);
      });
      watch.observe(section,{subtree:true,attributes:true,attributeFilter:['data-weapon-resetting','aria-busy','disabled']});
    })}));
    await button('Strike').evaluate(control=>{
      const options={bubbles:true,cancelable:true,pointerId:11,pointerType:'touch',isPrimary:false};
      control.dispatchEvent(new PointerEvent('pointerdown',options));
      control.dispatchEvent(new PointerEvent('click',options));
    });
    await expect.poll(async()=>(await view(page))?.enemy?.health,{intervals:[30]}).toBe(2);
    const impact=await resetProbe.evaluate(result=>result.seen);
    await resetProbe.dispose();
    expect(impact).toMatchObject({kind:'strike',weapon:'blade'});
    // Do not spend the remaining opening waiting for PNG encoding.
    const capture=page.screenshot({path:info.outputPath('clearing-blade-counter.png')});
    await expect(button('Strike')).toBeEnabled();
    expect(strikes).toBe(1);
    await tap('Strike');
    await expect.poll(async()=>(await view(page))?.progress.miteCleared).toBe(true);
    expect(strikes).toBe(2);
    await capture;
    await expect(page.locator('#feedback')).toContainText('Bladework +4');
    await page.reload();
    await expect.poll(async()=>(await view(page))?.progress.miteCleared).toBe(true);
    await tap('Bag');
    await bagPocket(page,'equipment').tap();
    await inspectBagItem(page,'Clearing blade',true);
    const bladePractice=blade.getByRole('progressbar',{name:'Bladework practice toward rank 2'});
    await expect(bladePractice).toHaveAttribute('value','0');
    await expect(bladePractice).toHaveAccessibleDescription('Rank 2 · +1 counter damage');
    await inspectBagItem(page,'Sounding rod',true);
    await expect(page.getByRole('progressbar',{name:'Rodwork practice toward rank 1'})).toHaveAttribute('value','0');
    expect(errors).toEqual([]);
  }finally{await context.close();}
});

test('An orchard snack restores Lower Pumpworks Health and keeps its cooldown on a short phone',async({browser},info)=>{
  const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
  const page=await context.newPage();
  const control=(name:string)=>page.getByRole('button',{name,exact:true});
  const button=control('Eat orchard snack');
  const status=page.locator('#feedback');
  const faceFits=(control:Element)=>{
    const face=control.querySelector('.pump-food-face')!;
    const text=document.createRange();
    text.selectNodeContents(face);
    const bounds=control.getBoundingClientRect();
    return [...text.getClientRects()].every(rect=>rect.left>=bounds.left&&rect.right<=bounds.right);
  };
  try{
    await page.goto((process.env.IH2_FOOD_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear');
    await control('Quince').tap();
    await expect(page.locator('#location')).toHaveAttribute('data-room','pumpworks-depths');
    await expect(page.getByRole('status',{name:'Town connection'})).toHaveText('Connected · practice town');
    await expect(status).toHaveText('Map in Places.');
    const sound=page.locator('.header-actions #place-sound');
    await expect(sound).toBeVisible();
    expect(await sound.evaluate(control=>control.getBoundingClientRect().bottom<=
      document.querySelector('#world')!.getBoundingClientRect().top)).toBe(true);
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    await expect.poll(()=>status.evaluate(note=>note.scrollHeight<=note.clientHeight)).toBe(true);
    await expect(button).toBeInViewport({ratio:1});
    expect(await button.evaluate(faceFits)).toBe(true);
    await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    await expect(button).toBeEnabled();
    await expect(button).toBeInViewport({ratio:1});
    await expect(button.locator('[data-food-stock]')).toHaveText('2');
    await expect(button).toHaveAccessibleDescription(/2 in Bag/);
    expect(await button.evaluate(faceFits)).toBe(true);
    await expect(page.locator('#depths-controls .pump-health')).toContainText('Health 5 / 8');
    await page.screenshot({path:info.outputPath('phone-orchard-snack-ready.png')});
    const requests:string[]=[];
    await page.route('**/api/town/depths',async route=>{
      const request=route.request().postDataJSON();
      if(request?.kind!=='eat-orchard-snack'){await route.continue();return;}
      requests.push(request.id);
      if(requests.length===1){
        const response=await route.fetch();
        expect((await response.json()).ok).toBe(true);
        await route.abort();
      }else await route.continue();
    });
    await button.tap();
    await expect(status).toContainText('2 Health restored.');
    await expect(page.locator('#depths-controls .pump-health')).toContainText('Health 7 / 8');
    expect(requests).toHaveLength(2);
    expect(new Set(requests).size).toBe(1);
    expect((await view(page))?.orchardSnacks).toBe(1);
    await expect(page.getByRole('button',{name:/Orchard snack ready in/})).toBeDisabled();
    await page.reload();
    await page.setViewportSize({width:844,height:390});
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    const cooling=page.getByRole('button',{name:/Orchard snack ready in/});
    await expect(cooling).toBeDisabled();
    await expect(cooling).toBeInViewport({ratio:1});
    await expect(cooling).toHaveAccessibleDescription(/1 in Bag/);
    expect(await cooling.evaluate(faceFits)).toBe(true);
    await expect(cooling.locator('.pump-food-clock')).toBeVisible();
    await expect(page.locator('#depths-controls .pump-health')).toContainText('Health 7 / 8');
    const canvas=(await page.locator('canvas').boundingBox())!;
    expect(canvas.height).toBeGreaterThanOrEqual(160);
    await page.screenshot({path:info.outputPath('short-orchard-snack-cooling.png')});
    const start=(await read(page))!.position.x;
    await page.locator('canvas').focus();
    await page.keyboard.down('ArrowRight');
    try{await expect.poll(async()=>(await read(page))!.position.x).toBeGreaterThan(start+.4);}
    finally{await page.keyboard.up('ArrowRight');}
    await expect(cooling).toBeInViewport({ratio:1});
  }finally{await context.close();}
});

test('A pending rematch salvage part has a direct touch pickup and a saved cooldown',async({browser},info)=>{
  const touch=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
  const desktop=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await touch.newPage(),other=await desktop.newPage();
  const game=process.env.IH2_SALVAGE_TEST_GAME_URL??'http://127.0.0.1:4208';
  const errors:string[]=[];
  const button=(tab:Page,name:string)=>tab.getByRole('button',{name,exact:true});
  const collect=button(page,'Collect 1 Scrap');
  const inspect=page.getByRole('button',{name:/^Inspect salvage tray/});
  const status=page.locator('#feedback');
  const near=()=>expect.poll(async()=>(await read(page))?.nearby).toBe(COLLECTOR_SALVAGE_TRAY.id);
  for(const tab of [page,other])tab.on('pageerror',error=>errors.push(error.message));
  try{
    await page.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
    await button(page,'Bram').tap();
    await expect.poll(async()=>(await view(page))?.progress.rematchSalvage?.ready).toBe(true);
    await button(page,'Places').tap();
    await page.locator('[data-destination="'+COLLECTOR_SALVAGE_TRAY.id+'"]').tap();
    await near();
    await expect(collect).toBeEnabled();
    await expect(status).toContainText('1 Scrap is ready');
    await page.screenshot({path:info.outputPath('phone-salvage-ready.png')});
    await other.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
    await button(other,'Bram').click();
    await expect.poll(async()=>(await view(other))?.progress.rematchSalvage?.ready).toBe(true);
    await expect(button(other,'Collect 1 Scrap')).toBeEnabled();
    await other.screenshot({path:info.outputPath('desktop-salvage-ready.png')});

    const settled=page.waitForResponse(response=>response.request().method()==='POST'&&response.url().endsWith('/api/town/depths'));
    const refreshed=(tab:Page)=>tab.waitForResponse(response=>response.ok()&&response.url().endsWith('/api/town/snapshot'));
    const actorBag=refreshed(page),observerBag=refreshed(other);
    await collect.tap();
    const result=await (await settled).json();
    expect(result).toMatchObject({ok:true,stockChanged:true,view:{progress:{rematchSalvage:{ready:false}}}});
    await expect(status).toContainText('1 Scrap in your Bag');
    const stock=await Promise.all([actorBag,observerBag].map(async update=>(await (await update).json()).snapshot.workshop.inventory.scrap));
    expect(stock).toEqual([1,1]);
    await expect(other.getByRole('button',{name:/^Inspect salvage tray/})).toBeEnabled();
    await expect.poll(async()=>(await view(other))?.progress.rematchSalvage?.ready).toBe(false);
    await inspect.tap();
    await expect(status).toContainText('Next salvage in about 24 hours');
    await page.reload();
    await page.setViewportSize({width:844,height:390});
    await page.evaluate(()=>document.documentElement.style.fontSize='200%');
    await near();
    await expect(inspect).toBeEnabled();
    await expect(inspect).toBeInViewport({ratio:1});
    await expect(inspect).toHaveText('Salvage in 24h');
    await expect(inspect).toHaveAccessibleName('Inspect salvage tray. Next salvage in about 24 hours');
    await inspect.press('Enter');
    await expect(status).toContainText('You can still ring the bell for practice.');
    await page.screenshot({path:info.outputPath('short-salvage-cooldown.png')});
    expect(errors).toEqual([]);
  }finally{
    await touch.close();
    await desktop.close();
  }
});

test('A rare dial recovery stays separate from Scrap and only its owner sees it in Journal',async({browser},info)=>{
 const narrow=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const wide=await browser.newContext({viewport:{width:1440,height:900}});
 const phone=await narrow.newPage(),desktop=await wide.newPage();
 const game=process.env.IH2_SALVAGE_TEST_GAME_URL??'http://127.0.0.1:4208';
 const url=game+'/?town=1&sky-study=1&phase=day&weather=clear';
 const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
 const response=(page:Page)=>page.waitForResponse(reply=>reply.url().endsWith('/api/town/depths')&&reply.request().method()==='POST');
 const journal=(page:Page)=>page.locator('[data-collector-dial]');
 const errors:string[]=[];
 for(const page of [phone,desktop])page.on('pageerror',error=>errors.push(error.message));
 try{
  await phone.goto(url);
  await button(phone,'Cora').tap();
  await expect.poll(async()=>(await view(phone))?.collectorDial?.status).toBe('recovery-ready');
  await button(phone,'Places').tap();
  await phone.locator('[data-destination="'+COLLECTOR_SALVAGE_TRAY.id+'"]').tap();
  await expect.poll(async()=>(await read(phone))?.nearby).toBe(COLLECTOR_SALVAGE_TRAY.id);
  await button(phone,'Open salvage tray').tap();
  await expect(button(phone,'Recover Blue Enamel Dial')).toBeInViewport({ratio:1});
  await phone.screenshot({path:info.outputPath('phone-choose-salvage.png')});
  let reply=response(phone);
  await button(phone,'Collect 1 Scrap').tap();
  expect(await (await reply).json()).toMatchObject({ok:false,message:expect.stringMatching(/Free one material space/)});
  await button(phone,'Open salvage tray').tap();
  reply=response(phone);
  await button(phone,'Recover Blue Enamel Dial').tap();
  const claimed=await (await reply).json();
  expect(claimed).toMatchObject({ok:true,view:{collectorDial:{status:'owned',route:'recovery'},progress:{rematchSalvage:{ready:true}}}});
  expect(claimed.view.progress.collectorDial).toBeUndefined();
  expect(claimed.stockChanged).toBeUndefined();
  await button(phone,'Journal').tap();
  await expect(journal(phone)).toContainText('Recovered from five Collector notes.');
  const odds=journal(phone).locator('details').filter({hasText:'Personal drop'});
  await odds.locator('summary').tap();
  await expect(odds).toContainText('12.5% chance');
  await expect(odds).toContainText('wait 6 hours');
  await expect(odds).toContainText('Exchange 5 notes');
  await expect(odds).toContainText('Other residents cannot take your drop.');
  await odds.locator('summary').tap();
  await expect(journal(phone).locator('[data-quality=rare]')).toContainText('Collector recovery notes');
  await journal(phone).scrollIntoViewIfNeeded();
  await phone.screenshot({path:info.outputPath('phone-recovered-dial.png')});

  await desktop.goto(url);
  await button(desktop,'Cora').click();
  await button(desktop,'Journal').click();
  await expect(journal(desktop)).toContainText('Blue Enamel Dial');
  await journal(desktop).scrollIntoViewIfNeeded();
  await desktop.screenshot({path:info.outputPath('desktop-saved-dial.png')});
  await expect.poll(async()=>desktop.evaluate(async(schema)=>{
   const reply=await fetch('/api/town/snapshot',{headers:{'X-IH2-Schema':schema}});
   return reply.ok?(await reply.json()).snapshot.workshop.inventory.scrap:null;
  },TOWN_SCHEMA)).toBe(STORAGE_LIMIT);
  await button(desktop,'Close panel').click();
  await desktop.locator('#resident').click();
  await button(desktop,'Quince').click();
  await button(desktop,'Journal').click();
  await expect(journal(desktop)).toHaveCount(0);
  expect(errors).toEqual([]);
 }finally{await narrow.close();await wide.close();}
});

test('Dungeon first aid persists across reload and guides the resident back to the hatch',async({browser},info)=>{
 test.setTimeout(180000);
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const page=await context.newPage();
 const game=process.env.IH2_FIRST_AID_TEST_GAME_URL??'http://127.0.0.1:4231';
 if(!['http://127.0.0.1:4231','http://127.0.0.1:4270'].includes(game))throw Error('Use the isolated first-aid browser fixture.');
 const practice=game+'/?town=1&sky-study=1&phase=day&weather=clear';
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const resumed=await context.newPage();
 const visible=(target:Page,visible:boolean)=>target.evaluate(hidden=>{
  Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
  document.dispatchEvent(new Event('visibilitychange'));
 },!visible);
 const resumedField=()=>resumed.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.sharedField());
 const resumedRecover=resumed.getByRole('button',{name:'Get up and recover',exact:true});
 try{
  await page.goto(practice);
  await button('Tern').tap();
  const location=page.locator('#location');
  await expect(location).toHaveAttribute('data-room','pumpworks-depths');
  await expect.poll(async()=>(await view(page))?.progress.health).toBe(1);
  await resumed.goto(practice);
  await expect(resumed.locator('#location')).toHaveAttribute('data-room','pumpworks-depths');
  await expect.poll(async()=>(await resumedField())?.state.recovering).toBe(false);
  await visible(resumed,false);

  await button('Places').tap();
  await (await revealPlace(page,'[data-destination=depths-gallery]')).tap();
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:25000}).toBe('depths-gallery');
  const point=await page.evaluate(to=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(to.x,to.y),
   {x:miteOrigin.x-3.1,y:miteOrigin.y+.25});
  await page.locator('canvas').tap({position:point});
  await expect(location).toHaveAttribute('data-room','lodging',{timeout:15000});
  const recover=button('Get up and recover');
  await expect(recover).toBeEnabled();
  await expect(button('Walk to the workshop door')).toHaveCount(0);
  expect((await read(page))?.position).toEqual(FIRST_AID_CHECKPOINT.position);
  await page.reload();
  await expect(location).toHaveAttribute('data-room','lodging');
  await expect(recover).toBeInViewport({ratio:1});
  await expect(page.locator('#pump-health')).toContainText('Health 0 / 8');
  await page.screenshot({path:info.outputPath('phone-dungeon-first-aid.png')});
  await page.setViewportSize({width:1440,height:900});
  await expect(recover).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('desktop-dungeon-first-aid.png')});

  await visible(resumed,true);
  await expect(resumed.locator('#location')).toHaveAttribute('data-room','lodging');
  await expect(resumedRecover).toBeEnabled();
  await visible(resumed,false);
  await recover.tap();
  await expect(page.locator('[data-pumpworks=bed]')).toContainText('Health restored');
  await visible(resumed,true);
  await expect.poll(async()=>(await resumedField())?.state.recovering).toBe(false);
  await expect(resumedRecover).toBeHidden();
  await expect(resumed.locator('[data-pumpworks=bed]')).toContainText('You’re rested.');
  await page.setViewportSize({width:320,height:640});
  const leave=button('Walk to the workshop door');
  await expect(leave).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('phone-recovered-workshop-exit.png')});
  await leave.tap();
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:20000}).toBe('lodging-exit');
  await button('Step outside to the square').tap();
  await expect(location).toHaveAttribute('data-room','square');
  await expect.poll(async()=>(await read(page))?.position).toEqual(WORKSHOP_FRONT);
  await button('Journal').tap();
  const ration=page.locator('[data-lower-recovery]');
  await expect(ration).toContainText('Dropped field ration');
  await expect(ration).toContainText('One oatcake');
  await page.screenshot({path:info.outputPath('phone-recovery-ration-journal.png')});
  const report=page.locator('.depths-journal-report');
  await report.getByText('Lower Pumpworks · 0/5 chests',{exact:true}).tap();
  const walk=report.getByRole('button',{name:'Walk to the lower hatch',exact:true});
  const heading=report.locator('summary');
  await heading.evaluate(element=>element.scrollIntoView({block:'center'}));
  await expect(walk).toBeInViewport({ratio:.98});
  await expect(heading).toBeInViewport({ratio:.98});
  const headerBounds=await page.locator('#panel .dialog-head').boundingBox();
  expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(headerBounds!.y+headerBounds!.height);
  await page.screenshot({path:info.outputPath('phone-dungeon-return-journal.png')});
  await walk.tap();
  const enter=button('Enter Lower Pumpworks');
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:42000}).toBe('depths-hatch');
  await expect(location).toHaveAttribute('data-room','pumpworks');
  await expect(enter).toBeEnabled();
  await page.screenshot({path:info.outputPath('phone-dungeon-return-hatch.png')});
  await page.setViewportSize({width:1440,height:900});
  await expect(enter).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('desktop-dungeon-return-hatch.png')});
  await enter.press('Enter');
  await expect(location).toHaveAttribute('data-room','pumpworks-depths');
  await expect.poll(async()=>(await view(page))?.progress.health).toBe(8);
  await page.setViewportSize({width:320,height:640});
  await button('Places').tap();
  const sluice=button('Walk to Lower sluice');
  await expect(sluice).toHaveAccessibleDescription('Walk around uncleared chambers');
  await sluice.tap();
  const descend=button('Descend to the lower sluice');
  await expect(descend).toBeEnabled({timeout:28000});
  await expect.poll(async()=>(await read(page))?.walking).toBe(false);
  await expect(page.locator('#feedback')).toContainText('Descend toward the spillway and kiln.');
  const restored=(await view(page))!;
  expect(restored.progress.health).toBe(8);
  expect(restored.progress.miteCleared).toBe(false);
  expect(restored.progress.crawlerCleared).toBe(false);
  expect(restored.enemy).toBeNull();
  await page.screenshot({path:info.outputPath('phone-guided-sluice-stairs.png')});
  await descend.tap();
  await expect(location).toHaveAttribute('data-room','pumpworks-sluice');

  // Backtrack and deliberately pick up the original ration while it is still on the floor.
  await button('Places').tap();
  await page.locator('[data-destination=depths-stairs-up]').tap();
  await expect.poll(async()=>(await read(page))?.nearby).toBe('depths-stairs-up');
  await page.locator('#interact').tap();
  await expect(location).toHaveAttribute('data-room','pumpworks-depths');
  await button('Journal').tap();
  await button('Open the recovery route').tap();
  const pin=page.locator('[data-destination=lower-ration-recovery]');
  await expect(pin).toBeFocused();
  await page.screenshot({path:info.outputPath('phone-recovery-ration-map.png')});
  await pin.tap();
  const recoverRation=button('Recover oatcake');
  await expect(recoverRation).toBeEnabled({timeout:28000});
  await page.screenshot({path:info.outputPath('phone-recovery-ration-floor.png')});
  await recoverRation.tap();
  await expect.poll(async()=>(await view(page))?.oatcake).toBe(true);
  await expect.poll(async()=>(await view(page))?.progress.recovery?.receipt).toBeTruthy();
 }finally{await context.close();}
});

test('Plate and jerkin report their actual losses on the same Collector lunge',async({browser},info)=>{
 test.setTimeout(75_000);
 for(const trial of [
  {name:'Barrel',gear:'Plate',armor:2,condition:72,wear:4,damage:1,width:320,height:660,touch:true},
  {name:'Hazel Brace',gear:'Jerkin',armor:1,condition:36,wear:3,damage:2,width:1440,height:900,touch:false},
 ]){
  const context=await browser.newContext({viewport:{width:trial.width,height:trial.height},hasTouch:trial.touch});
  const page=await context.newPage(),errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const press=(name:string)=>trial.touch?button(name).tap():button(name).click();
  const walk=async(point:Point)=>{
   const position=await page.evaluate(to=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(to.x,to.y),point);
   const canvas=page.locator('canvas');
   if(trial.touch)await canvas.tap({position});else await canvas.click({position});
   await expect.poll(async()=>(await read(page))?.walking).toBe(false);
  };
  try{
   const port=process.env.IH2_HOUSING_REVIEW==='1'?4241:4231;
   await page.goto('http://127.0.0.1:'+port+'/?town=1&sky-study=1&phase=day&weather=clear');
   await press(trial.name);
   const strip=page.locator('#depths-controls'),condition=page.locator('.pump-condition:visible');
   const mark=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual.depthsResidentMark);
   await expect.poll(mark).toBe(false);
   await expect.poll(async()=>(await view(page))?.armor).toBe(trial.armor);
   await expect(strip).toContainText(trial.gear+' '+trial.condition+'/'+trial.condition);
   await press('Bag');
   if(trial.touch)await bagPocket(page,'equipment').tap();else await bagPocket(page,'equipment').click();
   await inspectBagItem(page,trial.touch?'Sluicekeeper’s Plate':'Hedgehide Jerkin',trial.touch);
   const card=page.locator('[data-pump-bag='+(trial.touch?'plate':'jerkin')+']');
   await expect(card).toContainText(trial.touch?'Forge refit below 54 Condition':'Sewing table mend below 27 Condition');
   await expect(card.getByRole('button',{name:'Open exit routes',exact:true})).toBeHidden();
   await press('Close panel');
   await press('Ring for rematch');
   await expect.poll(async()=>(await view(page))?.collectorChallenge?.status).toBe('armed');
   await walk({x:34.6,y:14});
   await walk({x:37.5,y:13.6});
   await expect.poll(async()=>(await view(page))?.enemy?.warning?.kind,{intervals:[35]}).toBe('lunge');
   const health=(await view(page))!.progress.health;
   await expect.poll(async()=>(await view(page))?.progress.health,{intervals:[35]}).toBe(health-trial.damage);
   await expect.poll(async()=>(await view(page))?.armorCondition).toMatchObject({
    current:trial.condition-trial.wear,ceiling:trial.condition,
   });
   await expect(condition).toHaveText(trial.gear+' '+(trial.condition-trial.wear)+'/'+trial.condition);
   await expect(page.locator('#feedback')).toHaveText('−'+trial.damage+' Health · '+trial.gear+' −'+trial.wear+' Condition');
   await expect.poll(mark).toBe(true);
   await page.screenshot({path:info.outputPath('collector-contact-'+trial.gear.toLowerCase()+'.png')});
   expect(errors).toEqual([]);
  }finally{await context.close();}
 }
});

test('Used plate and jerkin walk to their stations and pay once for explicit service',async({browser},info)=>{
 test.setTimeout(85_000);
 for(const trial of [
  {name:'Copper Needle',item:'Sluicekeeper’s Plate',id:'plate',walk:'Walk to the Dry-side forge',service:'Refit to 54 · 1 Scrap + 1 Supply',
   action:'refit-plate',current:50,ceiling:72,after:54,scrap:1,room:'pumpworks'},
  {name:'Hedge Pocket',item:'Hedgehide Jerkin',id:'jerkin',walk:'Walk to the sewing table',service:'Mend to 27 condition · 1 Supply',
   action:'mend-jerkin',current:24,ceiling:36,after:27,scrap:2,room:'workshop'},
 ]){
  const context=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
  const page=await context.newPage(),requests:string[]=[];
  page.on('request',request=>{
   if(request.method()==='POST'&&request.url().endsWith('/api/town/field')&&request.postData()?.includes(trial.action))
    requests.push(request.postDataJSON().id);
  });
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const snapshot=async()=>{
   const response=await page.request.get(new URL('/api/town/snapshot',page.url()).href,{headers:{'X-IH2-Schema':TOWN_SCHEMA}});
   expect(response.ok()).toBe(true);
   return (await response.json()).snapshot;
  };
  try{
   const port=process.env.IH2_HOUSING_REVIEW==='1'?4241:4231;
   await page.goto('http://127.0.0.1:'+port+'/?town=1&sky-study=1&phase=day&weather=clear');
   await button(trial.name).tap();
   await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
   await button('Bag').tap();
   await bagPocket(page,'equipment').tap();
   await inspectBagItem(page,trial.item,true);
   const card=page.locator('[data-pump-bag='+trial.id+']');
   await expect(card).toContainText('Condition '+trial.current+'/'+trial.ceiling);
   await button(trial.walk).tap();
   const repair=button(trial.service);
   await expect(repair).toBeEnabled({timeout:35_000});
   await expect(page.locator('#location')).toHaveAttribute('data-room',trial.room);
   const prior=await snapshot();
   expect(prior.workshop.inventory).toMatchObject({scrap:2,supplies:2});
   expect(requests).toEqual([]);
   await repair.scrollIntoViewIfNeeded();
   if(trial.id==='plate'){
    const plate=page.locator('[data-forge-recipe=plate]');
    const gear=button('Open Gear · Sluicekeeper’s Plate');
    expect((await gear.boundingBox())!.width).toBeGreaterThan(190);
    expect((await repair.boundingBox())!.width).toBeGreaterThan(190);
    const condition=plate.getByText('Condition 50/72 · Serviceable',{exact:true});
    expect(await condition.evaluate(line=>{
     const range=document.createRange(),bounds=line.getBoundingClientRect();
     range.selectNodeContents(line);
     return Array.from(range.getClientRects()).every(text=>text.left>=bounds.left&&text.right<=bounds.right);
    })).toBe(true);
   }
   await page.screenshot({path:info.outputPath('phone-service-'+trial.id+'.png')});
   await repair.tap();
   await expect(page.getByRole('dialog')).toContainText('Condition '+trial.after+'/'+trial.after);
   await expect.poll(async()=>(await snapshot()).workshop.inventory).toMatchObject({scrap:trial.scrap,supplies:1});
   expect(requests).toHaveLength(1);
   await page.reload();
   await button('Bag').tap();
   await bagPocket(page,'equipment').tap();
   await inspectBagItem(page,trial.item,true);
   await expect(card).toContainText('Condition '+trial.after+'/'+trial.after);
   await expect(button(trial.walk)).toBeHidden();
  }finally{await context.close();}
 }
});

test('Sew a field dressing and use it from the Bag in a quiet lower passage',async({browser,request},info)=>{
 test.setTimeout(115_000);
 const context=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const page=await context.newPage(),errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const port=process.env.IH2_HOUSING_REVIEW==='1'?4241:4231;
 const origin='http://127.0.0.1:'+port;
 const snapshot=async()=>await page.evaluate(()=>(window as Window&{__pilot?:{town:()=>any}}).__pilot?.town());
 try{
  await page.goto(origin+'/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Bramble Stitch').tap();
  await expect(button('Inspect Sewing table')).toBeEnabled();
  await button('Inspect Sewing table').tap();
  await button('Open field dressing').tap();
  const dialog=page.getByRole('dialog');
  await expect(dialog).toContainText('1 Supply · 15 min · 1 carried');
  await expect(page.locator('[data-field-trade=tailoring]')).toHaveText('Tailoring practice · Level 0 · 0/2 marks');
  await page.screenshot({path:info.outputPath('phone-field-dressing-order.png')});
  await button('Fold field dressing').tap();
  const collect=button('Collect field dressing');
  await expect(collect).toBeDisabled();
  await expect.poll(async()=>(await snapshot())?.workshop.inventory.supplies).toBe(1);
  await button('Close panel').tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual?.sewingTable?.phase)).toBe('working');
  expect((await request.post('http://127.0.0.1:'+(port+1)+'/advance-field-dressing')).ok()).toBe(true);
  await page.reload();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.sewingTable?.phase)).toBe('ready');
  await button('Journal').tap();
  const order=page.locator('[data-sewing-journal]');
  await expect(order).toContainText('Field dressing');
  await expect(order).toContainText('Ready to collect at the sewing table.');
  await expect(order.locator('time')).toHaveCount(0);
  expect(await order.evaluate(node=>!!(node.compareDocumentPosition(document.querySelector('[data-journal-guidance]')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await order.getByRole('button',{name:'Walk to sewing table',exact:true}).tap();
  await expect(collect).toBeEnabled({timeout:35_000});
  await collect.tap();
  const dressing=page.locator('[data-pump-bag=field-dressing]');
  const apply=button('Apply field dressing');
  const fits=async()=>{
   const card=(await dressing.boundingBox())!,action=(await apply.boundingBox())!;
   const packed=(await page.locator('.bag-gear-packed').boundingBox())!;
   return card.y>=packed.y+packed.height&&action.width>=card.width-34;
  };
  await expect(dressing.locator('h4')).toBeFocused();
  await expect.poll(fits).toBe(true);
  await expect(dressing).toContainText('Use it in Lower Pumpworks.');
  await page.setViewportSize({width:1440,height:900});
  await expect(dressing.locator('h4')).toBeInViewport({ratio:1});
  await expect.poll(fits).toBe(true);
  await page.screenshot({path:info.outputPath('desktop-field-dressing-packed.png')});
  await page.setViewportSize({width:320,height:660});
  await expect.poll(fits).toBe(true);
  await apply.scrollIntoViewIfNeeded();
  await expect(apply).toBeInViewport({ratio:1});
  await page.screenshot({path:info.outputPath('phone-field-dressing-packed.png')});
  await button('Close panel').tap();
  await button('Journal').tap();
  const practice=page.getByText('Trade practice',{exact:true});
  await practice.tap();
  await expect(practice.locator('..')).toContainText('Tailoring practice · Level 0 · 1/2 marks');
  const lower=page.locator('.depths-journal-report');
  await lower.getByText('Lower Pumpworks · 0/5 chests',{exact:true}).tap();
  await lower.getByRole('button',{name:'Walk to the lower hatch',exact:true}).tap();
  const enter=button('Enter Lower Pumpworks');
  await expect(enter).toBeEnabled({timeout:40_000});
  await enter.tap();
  await expect.poll(async()=>(await view(page))?.progress.health).toBe(5);
  await expect.poll(async()=>(await view(page))?.fieldDressing).toBe(true);
  await button('Bag').tap();
  await bagPocket(page,'equipment').tap();
  await inspectBagItem(page,'Field dressing',true);
  await expect(apply).toBeEnabled();
  await expect.poll(fits).toBe(true);
  await apply.scrollIntoViewIfNeeded();
  await expect(dressing).toContainText('Restore up to 2 Health');
  await page.screenshot({path:info.outputPath('phone-field-dressing-use.png')});
  await apply.tap();
  await expect(page.locator('#feedback')).toHaveText('Field dressing used · 2 Health restored.');
  await expect.poll(async()=>(await view(page))?.progress.health).toBe(7);
  await expect.poll(async()=>(await view(page))?.fieldDressing).toBeUndefined();
  await page.reload();
  await expect.poll(async()=>(await view(page))?.progress.health).toBe(7);
  expect((await snapshot()).workshop.inventory.supplies).toBe(1);
  expect(errors).toEqual([]);
 }finally{await context.close();}
});

test('Stormglass Ground is a visible, timed pressure defense in the Collector chamber',async({browser},info)=>{
 test.setTimeout(60_000);
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
 const page=await context.newPage(),errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 const controls=page.locator('#depths-controls');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const walk=async(point:Point)=>{
  const position=await page.evaluate(to=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(to.x,to.y),point);
  await page.locator('canvas').tap({position});
  await expect.poll(async()=>(await read(page))?.walking).toBe(false);
 };
 const windup=async(kind:'lunge'|'pressure',remaining:number)=>{
  await expect.poll(async()=>{
   const field=await view(page);
   return !!field?.enemy&&field.enemy.warning?.kind===kind&&field.enemy.until-field.serverAt<=remaining;
  },{intervals:[35],timeout:10_000}).toBe(true);
 };
 try{
  const game=process.env.IH2_STORMGLASS_TEST_GAME_URL??'http://127.0.0.1:4231';
  if(!['http://127.0.0.1:4231','http://127.0.0.1:4270'].includes(game))throw Error('Use the isolated Stormglass browser fixture.');
  await page.goto(game+'/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Sleet').tap();
  await expect.poll(async()=>(await view(page))?.weapon).toBe('stormglass');
  await expect(controls).toContainText('Mana 2/2');
  await expect(button('Ground')).toHaveAccessibleDescription(/Use 2 Mana.*pressure burst/);
  await button('Bag').tap();
  await bagPocket(page,'equipment').tap();
  await inspectBagItem(page,'Stormglass Caster',true);
  const facts=page.locator('[aria-label="Stormglass Caster combat stats"]');
  await expect(facts).toContainText('2 Mana · 1.1 s · blocks up to 2 damage from the next pressure burst');
  expect(await facts.evaluate(element=>{
   const row=element.querySelector('.weapon-defense-facts')!;
   return row.getBoundingClientRect().width>=element.getBoundingClientRect().width-2;
  })).toBe(true);
  await page.screenshot({path:info.outputPath('phone-stormglass-spell-details.png')});
  await button('Close panel').tap();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.wornStormglass.own)).toBe(true);
  await button('Ring for rematch').tap();
  await expect.poll(async()=>(await view(page))?.collectorChallenge?.status).toBe('armed');
  await walk({x:34.6,y:14});
  await walk({x:37.5,y:13.6});
  await windup('lunge',900);
  await button('Brace').tap();
  await expect.poll(async()=>(await view(page))?.impact?.kind,{intervals:[35]}).toBe('blocked');
  await expect(controls).toContainText('Health 8 / 8');
  await expect(controls).toContainText('Mana 2/2');
  await windup('pressure',900);
  await button('Ground').tap();
  await expect.poll(async()=>!!(await view(page))?.wardUntil,{intervals:[35]}).toBe(true);
  await expect(controls).toContainText('Mana 0/2');
  await expect(button('Ground')).toHaveAccessibleDescription('Ground active.');
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.depthsGroundActive),{intervals:[35]}).toBe(true);
  await page.screenshot({path:info.outputPath('phone-stormglass-ready-for-pressure.png')});
  await expect.poll(async()=>(await view(page))?.progress.health,{intervals:[35]}).toBe(7);
  await expect(button('Ground')).toBeDisabled();
  await expect.poll(()=>page.evaluate(()=>(window as any).__pilot.metrics().visual.depthsGroundActive)).toBe(false);
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:info.outputPath('wide-stormglass-after-pressure.png')});
  expect(errors).toEqual([]);
 }finally{await context.close();}
});

test('a dropped field dressing returns to Gear from the lamplit bench',async({browser,request},info)=>{
 test.setTimeout(95_000);
 const context=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const page=await context.newPage();
 const port=process.env.IH2_HOUSING_REVIEW==='1'?4241:4231;
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const room=page.locator('#location');
 const field=()=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.sharedField());
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 try{
  await page.goto('http://127.0.0.1:'+port+'/?town=1&sky-study=1&phase=day&weather=clear');
  await button('Dressing Runner').tap();
  await expect(room).toHaveAttribute('data-room','pumpworks-depths');
  await expect.poll(async()=>(await view(page))?.fieldDressing).toBe(true);
  await button('Places').tap();
  await (await revealPlace(page,'[data-destination=depths-gallery]')).tap();
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:25000}).toBe('depths-gallery');
  const point=await page.evaluate(to=>(window as Window&{__pilot?:Pilot}).__pilot!.screenPoint(to.x,to.y),
   {x:miteOrigin.x-3.1,y:miteOrigin.y+.25});
  await page.locator('canvas').tap({position:point});
  await expect(room).toHaveAttribute('data-room','lodging',{timeout:18000});
  await expect.poll(async()=>(await field())?.state.fieldDressing?.phase).toBe('dropped');
  await button('Get up and recover').tap();
  await button('Walk to the workshop door').tap();
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:20000}).toBe('lodging-exit');
  await button('Step outside to the square').tap();
  await expect(room).toHaveAttribute('data-room','square');
  await button('Journal').tap();
  const record=page.locator('[data-lower-recovery]');
  await expect(record).toContainText('Dropped field dressing');
  await expect(record).toContainText('One field dressing');
  await record.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('phone-dropped-dressing.png')});
  const advance=await request.post('http://127.0.0.1:'+(port+1)+'/advance-recovery-window');
  expect(advance.ok()).toBe(true);
  await button('Close panel').tap();
  await button('Journal').tap();
  const returnTrip=button('Walk to the Lower Pumpworks hatch');
  await returnTrip.tap();
  await expect.poll(async()=>(await read(page))?.nearby,{timeout:42000}).toBe('depths-hatch');
  await button('Enter Lower Pumpworks').tap();
  await expect(room).toHaveAttribute('data-room','pumpworks-depths');
  await button('Journal').tap();
  await expect(record).toContainText('First-aid parcel');
  await expect(record).toContainText('First aid moved your field dressing');
  await button('Open the recovery route').tap();
  await button('Walk to First-aid parcel').tap();
  await expect(button('Recover field dressing')).toBeEnabled();
  await page.screenshot({path:info.outputPath('phone-recover-dressing.png')});
  await button('Recover field dressing').tap();
  await expect.poll(async()=>(await view(page))?.fieldDressing).toBe(true);
  await expect.poll(async()=>(await field())?.state.fieldDressing).toEqual({phase:'packed'});
  await expect.poll(async()=>(await view(page))?.progress.recovery?.receipt).toBeTruthy();
  await expect(button('Recover field dressing')).toHaveCount(0);
  await button('Bag').tap();
  await bagPocket(page,'equipment').tap();
  await inspectBagItem(page,'Field dressing',true);
  await expect(page.locator('[data-pump-bag=field-dressing]')).toBeVisible();
  expect(errors).toEqual([]);
 }finally{await context.close();}
});
