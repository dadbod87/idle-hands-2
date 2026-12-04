import {expect,test,type Page} from '@playwright/test';
import {revealPlace} from './helpers/places.ts';
import {addressForPlot} from '../src/game/neighborhood.ts';
import {MARKET_SHELTER,MAKERS_RIBBON,ownsMakersRibbon} from '../src/game/market-shelter.ts';
import type {TownSnapshot} from '../src/ui/town-client.ts';

const town=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:{town:()=>TownSnapshot}}).__pilot?.town());
const action=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});

test('Market Shelter awards a private ribbon, then the owner displays it at home',async({browser,browserName},info)=>{
 test.setTimeout(145_000);
 const port=process.env.IH2_HOUSING_REVIEW==='1'?4241:4231;
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [maker,visitor]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const errors:string[]=[],claims:string[]=[];
 const select=async(page:Page,name:string,touch:boolean)=>{
  page.on('pageerror',error=>errors.push(error.message));
  if(browserName==='chromium')await page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
  await page.goto('http://127.0.0.1:'+port+'/?town=1&sky-study=1&phase=day&weather=clear');
  if(touch)await action(page,name).tap();else await action(page,name).click();
  await expect.poll(async()=>(await town(page))?.name).toBe(name);
 };
 const go=async(page:Page,id:string,touch:boolean)=>{
  const press=(control:ReturnType<Page['locator']>)=>touch?control.tap():control.click();
  await press(action(page,'Places'));
  await press(await revealPlace(page,'[data-destination="'+id+'"]'));
 };
 maker.on('request',request=>{
  if(request.method()==='POST'&&request.url().endsWith('/api/town/command')&&request.postDataJSON().kind==='claim-makers-ribbon')
   claims.push(request.postDataJSON().id);
 });
 try{
  await select(maker,'Market Finch',true);
  await go(maker,MARKET_SHELTER.id,true);
  const inspect=action(maker,'Inspect Market Shelter');
  await expect(inspect).toBeEnabled({timeout:35_000});
  await inspect.tap();
  const board=maker.locator('.market-makers'),claim=action(maker,'Claim the Done Something ribbon');
  await expect(board.locator('.market-proofs li')).toHaveCount(3);
  await expect(board).toContainText('Finish any two kinds of work');
  await expect(claim).toBeEnabled();
  await claim.scrollIntoViewIfNeeded();
  await maker.screenshot({path:info.outputPath('phone-market-board.png')});
  const before=(await town(maker))!;
  await claim.tap();
  await expect(board.getByRole('heading',{name:MAKERS_RIBBON.name})).toBeFocused();
  await expect.poll(async()=>ownsMakersRibbon((await town(maker))?.quest.awarded)).toBe(true);
  expect(claims).toHaveLength(1);
  expect((await town(maker))?.workshop.inventory).toEqual(before.workshop.inventory);
  await action(maker,'Open the Journal').tap();
  await expect(maker.locator('[data-makers-ribbon]')).toContainText(MAKERS_RIBBON.name);
  await action(maker,'Close panel').tap();

  await select(visitor,'Market Ivy',false);
  await go(visitor,MARKET_SHELTER.id,false);
  const inspectVisitor=action(visitor,'Inspect Market Shelter');
  await expect(inspectVisitor).toBeEnabled({timeout:35_000});
  await inspectVisitor.click();
  await expect(action(visitor,'Claim the Done Something ribbon')).toBeDisabled();
  await visitor.screenshot({path:info.outputPath('desktop-market-board.png')});
  await action(visitor,'Close panel').click();

  await go(maker,'residential-gate',true);
  await expect(maker.locator('#location')).toHaveAttribute('data-room','neighborhood',{timeout:40_000});
  const plot=before.plot!;
  const {slot}=addressForPlot(plot.id);
  await go(maker,'home-site-'+slot,true);
  await expect(maker.locator('#location')).toHaveAttribute('data-room','home',{timeout:35_000});
  await action(maker,'Journal').tap();
  await action(maker,'Preview '+MAKERS_RIBBON.name+' on the wall').tap();
  await expect(maker.getByAltText(MAKERS_RIBBON.name+' preview')).toBeVisible();
  expect((await town(maker))?.plot?.wallDisplay).toBeUndefined();
  await action(maker,'Display for visitors').tap();
  await expect.poll(async()=>(await town(maker))?.plot?.wallDisplay).toBe('makers-ribbon');
  await maker.screenshot({path:info.outputPath('phone-makers-ribbon-displayed.png')});

  await go(visitor,'residential-gate',false);
  await expect(visitor.locator('#location')).toHaveAttribute('data-room','neighborhood',{timeout:40_000});
  await go(visitor,'home-site-'+slot,false);
  await expect(visitor.locator('#location')).toHaveAttribute('data-room','home',{timeout:35_000});
  expect((await town(visitor))?.plots.find(p=>p.id===plot.id)?.wallDisplay).toBe('makers-ribbon');
  expect((await town(visitor))?.quest.awarded).not.toContain('market-makers-ribbon-v1');
  await visitor.screenshot({path:info.outputPath('desktop-makers-ribbon-visitor.png')});
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});
