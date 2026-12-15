import {addressForPlot,frontForPlot} from '../src/game/neighborhood.ts';
import {revealPlace} from './helpers/places.ts';
import {bagPocket,inspectBagItem} from './bag-ui.ts';
import {test,expect,type Page} from '@playwright/test';

type Pilot={
 metrics():{visual:{fieldArmorArt:string|null;peerArmor:Array<{id:string;texture:string}>}};
};
const metrics=(page:Page)=>page.evaluate(()=>(window as Window&{__pilot?:Pilot}).__pilot?.metrics().visual);
const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
async function walk(page:Page,target:string){
 await button(page,'Places').click();
 await page.locator('[data-destination="'+target+'"]').click();
}

test('Earned finishes can layer and show to a nearby resident, then leave no packed gear in presence',async({browser,baseURL},info)=>{
 test.setTimeout(120000);
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const mobile=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const owner=await desktop.newPage(),peer=await mobile.newPage();
 const errors:string[]=[];
 for(const page of [owner,peer])page.on('pageerror',error=>errors.push(error.message));
 const condition='/?town=1&sky-study=1&phase=day&weather=clear';
 try{
  await owner.goto(baseURL+condition);
  await button(owner,'Willow').click();
  await button(owner,'Enter workshop').click();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','workshop');
  await walk(owner,'sewing-table');
  await button(owner,'Inspect Sewing table').click();
  const sewing=owner.locator('.sewing-order');
  await expect(sewing).toContainText('Tailoring · Rank 1');
  const garmentPractice=sewing.locator('[data-garment-practice]');
  await expect(garmentPractice).toHaveText('Tailoring practice · Level 0 · 1/2 marks');
  await owner.getByLabel('Kerchief color').selectOption('indigo');
  await owner.getByLabel('Kerchief tie').selectOption('wrap');
  await button(owner,'Collect gold edging').click();
  await expect(sewing).toContainText('Tailoring · Rank 2');
  await expect(garmentPractice).toHaveText('Tailoring practice · Level 1 · 2/5 marks');
  await expect(owner.getByLabel('Kerchief color')).toHaveValue('indigo');
  await expect(owner.getByLabel('Kerchief tie')).toHaveValue('wrap');
  await owner.getByLabel('Gold edge').check();
  await expect(sewing.locator('[data-gold-edge]')).toBeVisible();
  await owner.setViewportSize({width:320,height:640});
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  const color=owner.getByLabel('Kerchief color');
  const tie=owner.getByLabel('Kerchief tie');
  const [colorBox,tieBox]=await Promise.all([color.boundingBox(),tie.boundingBox()]);
  expect(colorBox?.width).toBeGreaterThan(200);
  expect(tieBox?.y).toBeGreaterThan(colorBox!.y);
  const saveKerchief=button(owner,'Save kerchief');
  await saveKerchief.scrollIntoViewIfNeeded();
  await expect(saveKerchief).toBeInViewport({ratio:1});
  expect(await owner.locator('#panel').evaluate(panel=>panel.scrollWidth<=panel.clientWidth)).toBe(true);
  await owner.screenshot({path:info.outputPath('portrait-sewing-200pct.png')});
  await saveKerchief.click();
  await owner.evaluate(()=>document.documentElement.style.fontSize='100%');
  await owner.setViewportSize({width:1440,height:900});
  await expect(sewing).toContainText('Kerchief worn.');
  await expect(sewing.locator('svg [data-outfit-layer=armor]')).toHaveAttribute('href','/art/pumpworks/riveted-vest-poses.svg');
  await owner.screenshot({path:info.outputPath('desktop-gold-edge-sewing.png')});

  await button(owner,'Close panel').click();
  await walk(owner,'door');
  await button(owner,'Enter town square').click();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await button(owner,'Journal').click();
  const training=owner.getByText('Trade practice',{exact:true});
  await training.click();
  await expect(training.locator('..')).toContainText('Tailoring practice · Level 1 · 2/5 marks');
  const joint=owner.locator('[data-trade-title=two-trades]');
  await expect(joint).toContainText('Earn smithing marks 1/5 · Earn tailoring marks 2/5');
  await expect(owner.locator('[data-trade-title=needle]')).toContainText('Master tailoring 2/27');
  await expect(owner.locator('[data-trade-title=anvil]')).toContainText('Master smithing 1/27');
  await owner.setViewportSize({width:320,height:640});
  await expect(owner.locator('.trade-titles img')).toHaveCount(3);
  await owner.locator('.trade-titles img').evaluateAll(images=>Promise.all(images.map(image=>(image as HTMLImageElement).decode())));
  await joint.focus();
  await joint.evaluate(b=>b.scrollIntoView({block:'center'}));
  await expect(joint).toBeInViewport({ratio:.99});
  await owner.screenshot({path:info.outputPath('trade-titles-phone.png')});
  await owner.keyboard.press('Enter');
  const office=owner.locator('.title-office');
  await expect(office.locator('select')).toHaveValue('two-trades');
  await expect(office.locator('select')).toBeFocused();
  await expect(office.locator('select')).toBeInViewport({ratio:.99});
  await expect(office.locator('.trade-badge')).toBeVisible();
  await expect(office.getByText('Wear this title',{exact:true})).toBeDisabled();
  await button(owner,'Track this title').click();
  await expect(office.locator('.title-goal')).toContainText('Hem and Hammer · Earn smithing marks 1/5');
  await owner.setViewportSize({width:1440,height:900});
  await expect(owner.locator('[data-forge-journal]')).toContainText('Ready to collect.');
  await button(owner,'Walk to the forge').click();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','pumpworks',{timeout:35000});
  const practice=owner.locator('[data-field-trade=smithing]');
  await expect(practice).toHaveText('Smithing practice · Level 0 · 1/2 marks');
  await button(owner,'Collect brass plate').click();
  await expect(owner.locator('[data-pumpworks=forge]')).toContainText('Smithing · Rank 2');
  await expect(practice).toHaveText('Smithing practice · Level 1 · 2/5 marks');
  // Recipe prices and actions should use the full card beneath the illustrated header.
  for(const viewport of [{width:320,height:640},{width:1440,height:900}]){
   await owner.setViewportSize(viewport);
   for(const item of ['lantern','buckler']){
    const recipe=owner.locator('[data-forge-recipe='+item+']');
    const price=recipe.getByText(/Scrap .* · \d+ min/);
    const action=recipe.getByRole('button',{name:/^Make/});
    await expect(price).toBeVisible();
    await expect(action).toBeVisible();
    const [cardBox,priceBox,actionBox]=await Promise.all([
     recipe.boundingBox(),price.boundingBox(),action.boundingBox(),
    ]);
    expect(priceBox!.width).toBeGreaterThan(cardBox!.width-20);
    expect(actionBox!.width).toBeGreaterThan(cardBox!.width-20);
    expect(actionBox!.height).toBeGreaterThanOrEqual(44);
   }
   await owner.locator('[data-forge-recipe=lantern]').scrollIntoViewIfNeeded();
   await owner.screenshot({path:info.outputPath('forge-recipe-'+viewport.width+'.png')});
  }

  // Hold only the Bag's refresh so a finish selected while the previous
  // contents are displayed stays selected when confirmed contents arrive.
  let release!:()=>void;
  const refresh=new Promise<void>(resolve=>release=resolve);
  const snapshotRoute='**/api/town/snapshot';
  await owner.route(snapshotRoute,async route=>{await refresh;await route.continue();});
  const card=owner.locator('[data-pump-bag=riveted]');
  const saveFinish=button(owner,'Save riveted vest finish');
  try{
   await button(owner,'Open Bag').click();
   await expect(owner.locator('#panel-body')).toHaveAttribute('aria-busy','true');
   await inspectBagItem(owner,'Riveted vest');
   await owner.getByRole('combobox',{name:'Riveted vest finish'}).selectOption('brass');
   await expect(saveFinish).toBeDisabled();
  }finally{release();await owner.unrouteAll({behavior:'wait'});}
  await saveFinish.click();
  await expect(card).toContainText('Armor finish saved.');
  await expect.poll(async()=>(await metrics(owner))?.fieldArmorArt).toBe('pumpworks-riveted-vest-brass-poses');
  await card.scrollIntoViewIfNeeded();
  await owner.screenshot({path:info.outputPath('desktop-brass-vest-bag.png')});
  await button(owner,'Close panel').click();
  await walk(owner,'pumpworks-exit');
  await button(owner,'Return to Willow meadow').click();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');

  await button(owner,'Journal').click();
  await expect(office.locator('.title-goal')).toContainText('Hem and Hammer · Earn smithing marks 2/5');
  await training.click();
  await expect(joint).toContainText('Earn smithing marks 2/5 · Earn tailoring marks 2/5');
  await button(owner,'Close panel').click();

  await peer.goto(baseURL+condition);
  await button(peer,'Linen').tap();
  await expect.poll(async()=>(await metrics(peer))?.peerArmor,{timeout:12000}).toContainEqual({
   id:'trade-willow',texture:'pumpworks-riveted-vest-brass-poses',
  });
  await button(peer,'Places').tap();
  await peer.getByText('Nearby outfits',{exact:true}).tap();
  await button(peer,'See Willow’s outfit').tap();
  const outfit=peer.locator('.resident-outfit');
  await expect(outfit).toContainText('Riveted survey vest · Brass plate');
  await expect(outfit).toContainText('Indigo · Shoulder wrap · Gold edge');
  await expect(outfit.locator('.resident-field-weapon')).toHaveText('Sounding rod');
  await expect(outfit.locator('.resident-field-weapon img')).toHaveAttribute('src','/art/pumpworks/sounding-rod.svg');
  await expect(outfit.locator('[data-gold-edge]')).toBeInViewport();
  await peer.screenshot({path:info.outputPath('phone-layered-nearby-outfit.png')});
  await peer.setViewportSize({width:844,height:390});
  await peer.evaluate(()=>document.documentElement.style.fontSize='200%');
  await button(peer,'Back to Places').scrollIntoViewIfNeeded();
  await expect(button(peer,'Back to Places')).toBeInViewport();
  await expect(button(peer,'Close panel')).toBeInViewport();
  await peer.screenshot({path:info.outputPath('landscape-outfit-200pct.png')});

  await button(owner,'Bag').click();
  await bagPocket(owner,'equipment').click();
  const kerchiefIcon=owner.locator('[data-bag-gear-slot=kerchief] [data-kerchief-icon]');
  await expect(kerchiefIcon).toHaveAttribute('data-dye','indigo');
  await expect(kerchiefIcon).toHaveAttribute('data-tie','wrap');
  await expect(kerchiefIcon).toHaveAttribute('data-gold-edge','');
  await inspectBagItem(owner,'Sounding rod');
  await button(owner,'Pack sounding rod').click();
  await expect(outfit.locator('.resident-field-weapon')).toHaveCount(0);
  await expect(outfit).toContainText('Riveted survey vest · Brass plate');
  await inspectBagItem(owner,'Riveted vest');
  await button(owner,'Pack riveted vest').click();
  await expect(outfit).not.toContainText('Riveted survey vest');
  await expect(outfit).toContainText('Gold edge');
  await expect.poll(async()=>(await metrics(peer))?.peerArmor).toEqual([]);
  expect(errors).toEqual([]);
 }finally{await Promise.all([desktop.close(),mobile.close()]);}
});

test('The workshop coat is collected, styled under armor and shown to nearby residents',async({browser},info)=>{
 test.setTimeout(60000);
 const ownerContext=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const peerContext=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,otherTab,peer]=await Promise.all([ownerContext.newPage(),ownerContext.newPage(),peerContext.newPage()]);
 const preview=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const live=()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});
 const own=(name:string)=>button(owner,name);
 const coatCard=otherTab.locator('[data-workshop-coat-bag]');
 try{
  await Promise.all([owner,otherTab,peer].map(page=>page.addInitScript(live)));
  await owner.goto(preview);
  await own('Twill').tap();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await otherTab.goto(preview);
  await expect(otherTab.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await button(otherTab,'Bag').tap();
  await bagPocket(otherTab,'equipment').tap();
  await expect(coatCard).toBeHidden();

  await own('Inspect Sewing table').tap();
  await own('Collect workshop coat').tap();
  await expect(owner.locator('.sewing-order')).toContainText('Tailoring · Rank 4');
  await expect(coatCard).toContainText('Reed · Packed');
  await inspectBagItem(otherTab,'Workshop coat',true);
  await button(otherTab,'Style workshop coat').tap();
  const otherColor=otherTab.getByRole('combobox',{name:'Coat color',exact:true});
  await otherColor.selectOption('oxide');

  await own('Style workshop coat').tap();
  const fitting=owner.locator('.coat-fitting');
  const layers=fitting.locator('svg [data-outfit-layer]');
  expect(await layers.evaluateAll(nodes=>nodes.map(node=>(node as SVGElement).dataset.outfitLayer))).toEqual(['base','workshop-coat','armor','clothing']);
  await owner.getByRole('combobox',{name:'Coat color',exact:true}).selectOption('plum');
  await owner.getByRole('checkbox',{name:'Wear workshop coat',exact:true}).check();
  await own('Save coat').scrollIntoViewIfNeeded();
  await expect(own('Save coat')).toBeInViewport({ratio:1});
  await owner.screenshot({path:info.outputPath('phone-workshop-coat-fitting.png')});
  await own('Save coat').tap();
  await expect(fitting).toContainText('Workshop coat worn.');
  await expect(otherColor).toHaveValue('plum');
  await expect(otherTab.getByRole('checkbox',{name:'Wear workshop coat'})).toBeChecked();
  await expect(otherTab.locator('.coat-fitting')).toContainText('The coat changed in another tab.');

  await peer.goto(preview);
  await button(peer,'Button').click();
  await expect(peer.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await own('Close panel').tap();
  await own('Places').tap();
  await owner.locator('[data-destination="door"]').tap();
  await expect(own('Enter town square')).toBeEnabled();
  await own('Enter town square').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  const coat=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornCoats);
  await expect.poll(()=>coat(peer)).toMatchObject({peers:[{id:'coat-twill',appearance:expect.stringMatching(/:plum$/)}]});
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Twill’s outfit').click();
  await expect(peer.locator('.resident-outfit')).toContainText('Workshop coat · Ink plum');
  await expect(peer.locator('.resident-outfit')).toContainText('Padded vest');
  await peer.screenshot({path:info.outputPath('desktop-nearby-workshop-coat.png')});

  await owner.reload();
  await expect.poll(()=>coat(owner)).toMatchObject({own:expect.stringMatching(/:plum$/)});
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Workshop coat',true);
  await own('Style workshop coat').tap();
  await owner.setViewportSize({width:844,height:390});
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await owner.getByRole('checkbox',{name:'Wear workshop coat',exact:true}).uncheck();
  await own('Save coat').scrollIntoViewIfNeeded();
  await expect(own('Save coat')).toBeInViewport({ratio:1});
  await expect(owner.locator('.coat-examples .outfit-preview')).toBeInViewport({ratio:1});
  await owner.screenshot({path:info.outputPath('short-workshop-coat-fitting.png')});
  await own('Save coat').tap();
  await expect(owner.locator('.coat-fitting')).toContainText('Workshop coat packed.');
  const peerOutfit=peer.locator('.resident-outfit');
  await expect(peerOutfit).not.toContainText('Workshop coat');
  await expect(peerOutfit).toContainText('Padded vest');

  await owner.setViewportSize({width:844,height:700});
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await own('Close panel').tap();
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await expect(owner.locator('#panel-body')).toHaveAttribute('aria-busy','false');
  const packed=owner.getByRole('group',{name:'Packed items'});
  const coatTile=own('Inspect Workshop coat');
  const coatSlot=owner.locator('[data-bag-gear-slot=coat]');
  const armorSlot=owner.locator('[data-bag-gear-slot=armor]');
  const commands:unknown[]=[];
  owner.on('request',request=>{
   if(request.url().endsWith('/api/town/command')){
    const command=request.postDataJSON();
    if(command.kind==='tailoring')commands.push(command.action);
   }
  });
  async function dropCoat(destination:typeof coatSlot,valid:boolean){
   await coatTile.scrollIntoViewIfNeeded();
   await destination.scrollIntoViewIfNeeded();
   const from=(await coatTile.boundingBox())!,to=(await destination.boundingBox())!;
   await owner.mouse.move(from.x+from.width/2,from.y+from.height/2);
   await owner.mouse.down();
   await owner.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:8});
   if(valid)await expect(destination).toHaveAttribute('data-bag-drop-over','');
   else await expect(destination).not.toHaveAttribute('data-bag-drop-over','');
   await owner.mouse.up();
  }
  await dropCoat(armorSlot,false);
  await expect(packed.getByRole('button',{name:'Inspect Workshop coat'})).toBeVisible();
  expect(commands).toEqual([]);
  let releaseFit!:()=>void;
  const fittingSave=new Promise<void>(resolve=>{releaseFit=resolve;});
  const commandPath='**/api/town/command';
  await owner.route(commandPath,async route=>{
   const input=route.request().postDataJSON();
   if(input.kind==='tailoring'&&input.action?.kind==='style-coat'&&input.action.wear)await fittingSave;
   await route.continue();
  });
  try{
   await dropCoat(coatSlot,true);
   await expect(packed.getByRole('button',{name:'Inspect Workshop coat'})).toBeVisible();
   await expect(owner.locator('[data-workshop-coat-bag] .bag-equip-notice')).toHaveText('Saving outfit…');
   await expect(peerOutfit).not.toContainText('Workshop coat');
  }finally{releaseFit();await owner.unrouteAll({behavior:'wait'});}
  await expect(coatSlot.getByRole('button',{name:'Inspect Workshop coat'})).toBeVisible();
  await expect(peerOutfit).toContainText('Workshop coat · Ink plum');
  await owner.screenshot({path:info.outputPath('connected-coat-slot.png')});
  await inspectBagItem(owner,'Workshop coat',true);
  await own('Pack workshop coat').press('Enter');
  await expect(packed.getByRole('button',{name:'Inspect Workshop coat'})).toBeVisible();
  await expect(peerOutfit).not.toContainText('Workshop coat');
  expect(commands).toEqual([
   {kind:'style-coat',dye:'plum',wear:true},
   {kind:'style-coat',dye:'plum',wear:false},
  ]);
 }finally{await ownerContext.close();await peerContext.close();}
});

test('An already open Journal shows a new coat order from the same resident’s other tab',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const [maker,reader]=await Promise.all([context.newPage(),context.newPage()]);
 const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 try{
  for(const page of [maker,reader])await page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
  await maker.goto(url);
  await button(maker,'Hem').click();
  await reader.goto(url);
  await expect(reader.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await button(reader,'Journal').click();
  const entry=reader.locator('[data-sewing-journal]');
  await expect(entry).toHaveCount(1);
  await expect(entry).toBeHidden();
  await expect(button(maker,'Inspect Sewing table')).toBeEnabled();
  await button(maker,'Inspect Sewing table').click();
  await button(maker,'Sew workshop coat').click();
  await expect(maker.locator('.sewing-order')).toContainText('Workshop coat ready in');
  await expect(entry).toContainText('Workshop coat');
  const readyAt=await maker.evaluate(()=>(window as any).__pilot.town().tailoring.coat.readyAt);
  await expect(entry.locator('time')).toHaveAttribute('datetime',new Date(readyAt).toISOString());
  await expect(entry).toContainText('Ready ');
  await entry.scrollIntoViewIfNeeded();
  await reader.screenshot({path:info.outputPath('desktop-sewing-journal-deadline.png')});
  await expect(button(reader,'Walk to sewing table')).toBeVisible();
 }finally{await context.close();}
});

test('A dyed rain cape stacks with coat and armor and peers see only the worn cape',async({browser},info)=>{
 test.setTimeout(60000);
 const mobile=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([mobile.newPage(),desktop.newPage()]);
 const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const connected=(page:Page)=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
 const own=(name:string)=>button(owner,name);
 const capes=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornCapes);
 try{
  await Promise.all([owner,peer].map(page=>page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}))));
  await owner.goto(url);
  await own('Purl').tap();
  await connected(owner);
  await own('Inspect Sewing table').tap();
  await own('Collect Rain Clerk’s Cape').tap();
  await expect(owner.locator('.sewing-order')).toContainText('Rain Clerk’s Cape packed in Bag.');
  await own('Close panel').tap();
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Rain Clerk’s Cape',true);
  await own('Style cape').tap();
  const fitting=owner.locator('.cape-fitting');
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await fitting.getByRole('combobox',{name:'Cape color'}).selectOption('moss');
  await fitting.getByRole('checkbox',{name:'Wear rain cape'}).check();
  const layers=fitting.locator('.outfit-preview [data-outfit-layer]');
  expect(await layers.evaluateAll(nodes=>nodes.map(node=>(node as SVGElement).dataset.outfitLayer)))
   .toEqual(['cape-back','base','workshop-coat','armor','cape-shoulder','clothing']);
  await own('Save cape').scrollIntoViewIfNeeded();
  await expect(own('Save cape')).toBeInViewport({ratio:1});
  await owner.screenshot({path:info.outputPath('phone-rain-cape-fitting.png')});
  await own('Save cape').tap();
  await expect(fitting).toContainText('Rain Clerk’s Cape worn.');
  await expect.poll(()=>capes(owner)).toMatchObject({own:'rain-cape-moss-shoulder'});
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await own('Close panel').tap();
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await expect(owner.locator('[data-bag-gear-slot=back]')).toContainText('Rain Clerk’s Cape');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=cape-back]')).toHaveCount(1);
  await own('Close panel').tap();
  await own('Places').tap();
  await owner.locator('[data-destination="door"]').tap();
  await own('Enter town square').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await peer.goto(url);
  await button(peer,'Watch').click();
  await connected(peer);
  await expect.poll(()=>capes(peer)).toMatchObject({peers:[{id:'cape-purl',texture:'rain-cape-moss-shoulder'}]});
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Purl’s outfit').click();
  const outfit=peer.locator('.resident-outfit');
  await expect(outfit).toContainText('Rain Clerk’s Cape · Moss green');
  await expect(outfit).toContainText('Workshop coat');
  await expect(outfit).toContainText('Padded vest');
  await peer.screenshot({path:info.outputPath('desktop-nearby-rain-cape.png')});
  await owner.reload();
  await expect.poll(()=>capes(owner)).toMatchObject({own:'rain-cape-moss-shoulder'});
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Rain Clerk’s Cape',true);
  await own('Pack rain cape').tap();
  await expect.poll(()=>capes(peer)).toMatchObject({peers:[]});
  await expect(outfit).not.toContainText('Rain Clerk’s Cape');
  await expect(outfit).toContainText('Workshop coat');
 }finally{await Promise.all([mobile.close(),desktop.close()]);}
});

test('The buckler shows in the offhand on a phone and only observers nearby see it equipped',async({browser},info)=>{
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const bucklers=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornBucklers);
 const own=(name:string)=>button(owner,name);
 try{
  await Promise.all([owner,peer].map(page=>page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}))));
  await Promise.all([owner.goto(url),peer.goto(url)]);
  await own('Reed').tap();
  await button(peer,'Knit').click();
  await Promise.all([owner,peer].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Wicket Buckler',true);
  await own('Equip Wicket Buckler').tap();
  await expect.poll(()=>bucklers(owner)).toMatchObject({own:true});
  await expect.poll(()=>bucklers(peer)).toMatchObject({peers:['buckler-reed']});
  await expect(owner.locator('[data-bag-gear-slot=offhand]')).toContainText('Wicket Buckler');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=buckler]')).toHaveCount(1);
  await owner.screenshot({path:info.outputPath('phone-wicket-buckler-offhand.png')});
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Reed’s outfit').click();
  const outfit=peer.locator('.resident-outfit');
  await expect(outfit).toContainText('Wicket Buckler');
  await peer.screenshot({path:info.outputPath('desktop-wicket-buckler-outfit.png')});
  await inspectBagItem(owner,'Field bow',true);
  await own('Review two-hand fit').tap();
  await expect(owner.locator('.bag-fit-review:visible')).toContainText('The Wicket Buckler goes into Bag');
  await own('Cancel and keep current gear').tap();
  await expect(owner.locator('[data-bag-gear-slot=offhand]')).toContainText('Wicket Buckler');
  await expect.poll(()=>bucklers(peer)).toMatchObject({peers:['buckler-reed']});
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await own('Review two-hand fit').tap();
  const review=owner.locator('.bag-fit-review:visible');
  await expect(review).toBeInViewport({ratio:1});
  const [reviewBox,headerBox]=await Promise.all([review.boundingBox(),owner.locator('.dialog-head').boundingBox()]);
  expect(reviewBox!.y).toBeGreaterThanOrEqual(headerBox!.y+headerBox!.height-1);
  await expect(own('Equip and pack buckler')).toBeInViewport({ratio:1});
  await expect(own('Cancel and keep current gear')).toBeInViewport({ratio:1});
  const facts=owner.locator('.weapon-facts:visible > div');
  const [first,second]=await Promise.all([facts.nth(0).boundingBox(),facts.nth(1).boundingBox()]);
  expect(second!.y).toBeGreaterThan(first!.y);
  await owner.screenshot({path:info.outputPath('phone-two-hand-confirmation.png')});
  await own('Equip and pack buckler').tap();
  await expect.poll(()=>bucklers(peer)).toMatchObject({peers:[]});
  await expect(outfit).not.toContainText('Wicket Buckler');
  await expect(owner.locator('[data-bag-gear-slot=weapon]')).toContainText('Field bow');
  await expect(owner.locator('[data-bag-gear-slot=offhand]')).toContainText('Empty');
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('The maul can be compared, equipped and seen by a nearby resident',async({browser},info)=>{
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const [visitor,owner]=await Promise.all([desktop.newPage(),phone.newPage()]);
 const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const held=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornMauls);
 try{
  await Promise.all([owner,visitor].map(page=>page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}))));
  await Promise.all([owner.goto(url),visitor.goto(url)]);
  await own('Iron').tap();
  await button(visitor,'Elm').click();
  await Promise.all([owner,visitor].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Gatekeeper’s Maul',true);
  const item=owner.locator('[data-pump-bag=maul]');
  await expect(item).toContainText('strong counter');
  await expect(item.locator('.weapon-facts')).toContainText('0.92 s');
  await own('Equip gatekeeper’s maul').tap();
  await expect.poll(()=>held(visitor)).toMatchObject({peers:['maul-iron']});
  await expect(owner.locator('[data-bag-gear-slot=weapon]')).toContainText('Gatekeeper’s Maul');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=weapon]')).toHaveAttribute('href','/art/pumpworks/gatekeepers-maul.svg');
  await owner.screenshot({path:info.outputPath('phone-gatekeepers-maul.png')});
  await button(visitor,'Places').click();
  await visitor.locator('.nearby-outfits summary').click();
  await button(visitor,'See Iron’s outfit').click();
  await expect(visitor.locator('.resident-outfit')).toContainText('Gatekeeper’s Maul');
  await visitor.screenshot({path:info.outputPath('desktop-gatekeepers-maul.png')});
 }finally{await Promise.all([desktop.close(),phone.close()]);}
});

test('Mosswalk Boots follow the existing gait and only project when worn',async({browser},info)=>{
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const boots=(page:Page)=>page.evaluate(()=>{
  const visual=(window as any).__pilot?.metrics().visual;
  return visual?{...visual.wornBoots,actor:visual.variety.actorFrame}:null;
 });
 try{
  await Promise.all([owner,peer].map(page=>page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}))));
  await Promise.all([owner.goto(url),peer.goto(url)]);
  await own('Briar').tap();await button(peer,'Pipwatch').click();
  await Promise.all([owner,peer].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  await expect.poll(()=>boots(peer)).toMatchObject({peers:[]});
  await own('Bag').tap();await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Mosswalk Boots',true);
  await own('Equip Mosswalk Boots').tap();
  await expect(owner.locator('[data-bag-gear-slot=feet]')).toContainText('Mosswalk Boots');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=footwear]')).toHaveCount(1);
  await owner.screenshot({path:info.outputPath('phone-mosswalk-boots.png')});
  await own('Close panel').tap();
  await owner.keyboard.down('ArrowRight');
  try{
   await expect.poll(async()=>{
    const view=await boots(owner);
    return !!view&&view.own!==null&&view.own===view.actor&&Number(view.actor)>=14&&Number(view.actor)<=20;
   }).toBe(true);
  }finally{await owner.keyboard.up('ArrowRight');}
  await expect.poll(async()=>(await boots(peer))?.peers).toEqual([{id:'mosswalk-briar',frame:expect.anything()}]);
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Briar’s outfit').click();
  await expect(peer.locator('.resident-outfit')).toContainText('Mosswalk Boots');
  await peer.screenshot({path:info.outputPath('desktop-mosswalk-boots.png')});
  await owner.reload();
  await expect.poll(async()=>(await boots(owner))?.own??null).not.toBeNull();
  await own('Bag').tap();await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Mosswalk Boots',true);
  await own('Pack Mosswalk Boots').tap();
  await expect.poll(async()=>(await boots(peer))?.peers).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('the earned Brass Visor has one head slot and is visible to nearby residents only while worn',async({browser},info)=>{
 const phone=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 try{
  await Promise.all([owner,peer].map(page=>page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}))));
  await Promise.all([owner.goto(url),peer.goto(url)]);
  await own('Briar').tap();
  await button(peer,'Pipwatch').click();
  await Promise.all([owner,peer].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  await own('Journal').tap();
  await own('Brass Visor · Open in Gear').tap();
  await expect(own('Wear Brass Visor')).toBeVisible();
  const origin=owner.locator('[data-earned-headwear=brass] .item-origin');
  await expect(origin).toContainText('Collector’s Gauge and Archive Chart');
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  const firstWordLines=await origin.locator('span').evaluate(source=>{
   const first=source.firstChild!;
   const word=document.createRange();
   word.setStart(first,0);
   word.setEnd(first,'Collector’s'.length);
   return word.getClientRects().length;
  });
  expect(firstWordLines).toBe(1);
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await own('Wear Brass Visor').tap();
  const slot=owner.locator('[data-bag-gear-slot=headwear]');
  await expect(slot).toContainText('Brass Visor');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=headwear]')).toHaveAttribute('href','/art/headwear/brass.svg');
  await owner.screenshot({path:info.outputPath('phone-brass-visor-gear.png')});
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Briar’s outfit').click();
  const look=peer.locator('.resident-outfit');
  await expect(look).toContainText('Brass Visor');
  await expect(look.locator('[data-outfit-layer=headwear]')).toHaveAttribute('href','/art/headwear/brass.svg');
  await peer.screenshot({path:info.outputPath('desktop-nearby-brass-visor.png')});
  await owner.reload();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await own('Journal').tap();
  await own('Brass Visor · Open in Gear').tap();
  await own('Put visor away').tap();
  await expect(look).not.toContainText('Brass Visor');
  await expect(slot).not.toContainText('Brass Visor');
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('a crowded Gear pocket can show packed clothing without hiding equipped items',async({browser},info)=>{
 const context=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 try{
  const page=await context.newPage();
  const own=(name:string)=>button(page,name);
  const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1';
  await page.goto(url);
  await own('Briar').tap();
  await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await own('Bag').tap();
  await bagPocket(page,'equipment').tap();
  await expect(own('Inspect Gatekeeper’s Maul')).toBeVisible();
  const filter=page.getByRole('combobox',{name:'Show packed gear',exact:true});
  await expect(filter).toHaveValue('all');
  const equipped=page.getByRole('group',{name:'Equipped items'});
  const packed=page.getByRole('group',{name:'Packed items'});
  const revision=()=>page.evaluate(()=>(window as any).__pilot?.town()?.workshop.revision);
  const original=await revision();
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await expect(filter).toBeInViewport();
  await filter.selectOption('clothing');
  await expect(packed.getByRole('button',{name:'Inspect Brass Visor'})).toBeVisible();
  await expect(packed.getByRole('button',{name:'Inspect Gatekeeper’s Maul'})).toHaveCount(0);
  await expect(equipped.getByRole('button',{name:'Inspect Sounding rod'})).toBeVisible();
  await expect(filter).toBeInViewport();
  expect((await filter.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:info.outputPath('phone-filter-packed-clothing.png')});
  await filter.selectOption('field');
  await inspectBagItem(page,'Gatekeeper’s Maul',true);
  await expect(page.locator('[data-pump-bag=maul]')).toContainText('Counter damage');
  await filter.selectOption('all');
  await expect(packed.getByRole('button',{name:'Inspect Brass Visor'})).toBeVisible();
  expect(await revision()).toBe(original);
  await page.setViewportSize({width:1440,height:900});
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await filter.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('desktop-show-packed-gear.png')});
 }finally{await context.close();}
});

test('The Market shirt goes from a ready sewing order to a saved visible layer',async({browser},info)=>{
 test.setTimeout(90_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const url=(process.env.IH2_COAT_TEST_GAME_URL??'http://127.0.0.1:4208')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const shirt=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornShirts);
 const errors:string[]=[];
 for(const page of [owner,peer])page.on('pageerror',error=>errors.push(error.message));
 try{
  await Promise.all([owner,peer].map(page=>page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}))));
  await Promise.all([owner.goto(url),peer.goto(url)]);
  await own('Briar').tap();await button(peer,'Pipwatch').click();
  await Promise.all([owner,peer].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  await expect.poll(()=>shirt(peer)).toMatchObject({peers:[]});
  await Promise.all([owner,peer].map(async page=>{
   await button(page,'Places').click();
   await (await revealPlace(page,'[data-destination=workshop]')).click();
   await expect(button(page,'Enter workshop')).toBeVisible({timeout:15_000});
  }));
  await own('Enter workshop').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','workshop');
  await expect(peer.locator('#location')).toHaveAttribute('data-room','square');
  await walk(owner,'sewing-table');
  await own('Inspect Sewing table').tap();
  await own('Collect Market shirt').tap();
  await expect(own('Market shirt · Open in Gear')).toBeVisible();
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await owner.getByRole('combobox',{name:'Shirt color',exact:true}).selectOption('moss');
  await expect(owner.getByText('Moss · Preview')).toBeVisible();
  await expect(own('Save shirt color')).toBeInViewport();
  const personal=()=>owner.evaluate(()=>(window as any).__pilot.town().tailoring.shirt);
  expect((await personal()).dye).toBeUndefined();
  await owner.screenshot({path:info.outputPath('phone-market-shirt-dye.png')});
  await own('Save shirt color').tap();
  await expect(owner.getByText('Moss · Saved color')).toBeVisible();
  expect((await personal()).wear).toBe(false);
  await own('Market shirt · Open in Gear').tap();
  await expect(own('Wear Market shirt')).toBeFocused();
  await expect(own('Wear Market shirt')).toBeInViewport();
  await expect(owner.locator('[data-market-shirt-bag]')).toContainText('Sewing table after your trail kerchief');
  await expect.poll(()=>shirt(peer)).toMatchObject({peers:[]});
  await own('Wear Market shirt').tap();
  await expect(owner.locator('[data-bag-gear-slot=shirt]')).toContainText('Market shirt');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=market-shirt]')).toHaveAttribute('href','/art/tailoring/market-shirt-moss.svg');
  await owner.screenshot({path:info.outputPath('phone-market-shirt.png')});
  await expect.poll(async()=>(await shirt(peer))?.peers).toEqual([]);
  await own('Close panel').tap();
  await walk(owner,'door');
  await own('Enter town square').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await expect.poll(async()=>(await shirt(peer))?.peers).toEqual([{id:'mosswalk-briar',frame:expect.anything()}]);
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Briar’s outfit').click();
  await expect(peer.locator('.resident-outfit')).toContainText('Market shirt');
  await expect(peer.locator('.resident-outfit')).toContainText('Moss');
  await expect(peer.locator('.resident-outfit [data-outfit-layer=market-shirt]')).toHaveAttribute('href','/art/tailoring/market-shirt-moss.svg');
  await peer.screenshot({path:info.outputPath('desktop-market-shirt.png')});
  await owner.reload();
  await expect.poll(async()=>(await shirt(owner))?.own??null).not.toBeNull();
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Market shirt',true);
  expect((await personal()).dye).toBe('moss');
  await own('Pack Market shirt').tap();
  await expect.poll(async()=>(await shirt(peer))?.peers).toEqual([]);
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('The pike goes from forge collection to a two-hand fit and public outfit',async({browser},info)=>{
 test.setTimeout(85_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const url=(process.env.IH2_HOUSING_TEST_GAME_URL??'http://127.0.0.1:4231')+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const held=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornPikes);
 const errors:string[]=[];
 try{
  await Promise.all([owner,peer].map(async page=>{
   page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
   await page.goto(url);
  }));
  await own('Point').tap();
  await button(peer,'Ash').click();
  await Promise.all([owner,peer].map(page=>expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town')));
  await expect.poll(()=>held(peer)).toMatchObject({peers:[]});
  await walk(owner,'pumpworks-forge');
  await own('Inspect Dry-side forge').tap();
  const collect=own('Collect Ditch-Keeper’s Pike');
  await expect(collect).toBeEnabled();
  await expect(owner.locator('.pumpworks-panel > [data-current-forge-order=pike]:first-child')).toContainText('Ditch-Keeper’s Pike');
  await collect.tap();
  const item=owner.locator('[data-pump-bag=pike]');
  await expect(item).toBeVisible();
  await expect(item).toContainText('1.4–2.95 tiles');
  await expect(item).toContainText('Crafted at the Dry-side forge');
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await own('Review two-hand fit').tap();
  await expect(own('Equip and pack buckler')).toBeInViewport({ratio:1});
  await owner.screenshot({path:info.outputPath('phone-pike-fit.png')});
  await own('Equip and pack buckler').tap();
  await expect(owner.locator('[data-bag-gear-slot=weapon]')).toContainText('Ditch-Keeper’s Pike');
  await expect(owner.locator('[data-bag-gear-slot=offhand]')).toContainText('Empty');
  await expect.poll(()=>held(peer)).toMatchObject({peers:[]});
  await own('Close panel').tap();
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await walk(owner,'pumpworks-bell');
  await expect(owner.locator('#pump-controls')).toContainText('Practice bell · step back');
  await expect(own('Thrust')).toBeDisabled();
  const touchFloor=async(x:number,y:number)=>{
   const position=await owner.evaluate(([px,py])=>(window as any).__pilot.screenPoint(px,py),[x,y]);
   await owner.locator('canvas').tap({position});
  };
  await touchFloor(5.55,9.55);
  await expect(owner.locator('#pump-controls')).toContainText('Practice band · thrust');
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot.metrics().visual.pikePracticeBand)).toBe(true);
  await expect(own('Thrust')).toBeEnabled();
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot.snapshot().walking)).toBe(false);
  await owner.screenshot({path:info.outputPath('phone-pike-practice.png')});
  await own('Thrust').tap();
  await expect(owner.locator('#feedback')).toContainText('practice bell rang');
  await walk(owner,'pumpworks-exit');
  await own('Return to Willow meadow').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await expect.poll(()=>held(peer)).toMatchObject({peers:['pike-point']});
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Point’s outfit').click();
  await expect(peer.locator('.resident-outfit')).toContainText('Ditch-Keeper’s Pike');
  await expect(peer.locator('.resident-outfit svg [data-outfit-layer="weapon"]')).toHaveAttribute('href',/ditch-keeper-pike\.svg$/);
  await peer.screenshot({path:info.outputPath('desktop-pike-nearby.png')});
  await owner.reload();
  await expect.poll(()=>held(owner)).toMatchObject({own:true});
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Ditch-Keeper’s Pike',true);
  await own('Pack ditch-keeper’s pike').tap();
  await expect.poll(()=>held(peer)).toMatchObject({peers:[]});
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('Work trousers are a separate saved outfit layer while the ordinary bench runs',async({browser,browserName,request},info)=>{
 test.setTimeout(145_000);
 const review=process.env.IH2_HOUSING_REVIEW==='1';
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const url='http://127.0.0.1:'+(review?4241:4231)+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const town=()=>owner.evaluate(()=>(window as any).__pilot.town());
 const trousers=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornTrousers);
 const table=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.sewingTable);
 const errors:string[]=[];
 const gearCues=()=>owner.evaluate(()=>(window as any).__gearCues as number);
 await owner.addInitScript(()=>{
  let count=0;
  Object.defineProperty(window,'__gearCues',{get:()=>count});
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args:Parameters<typeof start>){
   if(!this.loop&&this.buffer?.length===1985)count++;
   start.apply(this,args);
  };
 });
 try{
  await Promise.all([owner,peer].map(async page=>{
   page.on('pageerror',error=>errors.push(error.message));
   if(browserName==='chromium')await page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
   await page.addInitScript(()=>{if(localStorage.getItem('ih2:world-effects')===null)localStorage.setItem('ih2:world-effects','off');});
   await page.goto(url);
  }));
  await own('Twillmark').tap();
  await button(peer,'Hemlock Row').click();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await walk(owner,'sewing-table');
  await own('Inspect Sewing table').tap();
  const sewing=owner.locator('.sewing-order');
  const empty=await town();
  expect(empty.workshop.inventory.supplies).toBe(0);
  expect(empty.workshop.job.recipe).toBe('bridge-kit');
  await expect(sewing).toContainText('1 Supply · 20 min');
  const makeTrousers=own('Sew Work trousers');
  await expect(makeTrousers).toBeDisabled();
  await owner.locator('[data-sewing-supply-for="start-trousers"]').tap();
  await expect(owner.locator('#panel-title')).toHaveText('Supplies depot',{timeout:35_000});
  const backToSewing=own('Walk back to the sewing table');
  await expect(backToSewing).toBeVisible();
  await owner.locator('[data-collect=supplies]').tap();
  await expect.poll(async()=>(await town()).workshop.inventory.supplies).toBeGreaterThan(0);
  await backToSewing.tap();
  await expect(makeTrousers).toBeFocused({timeout:35_000});
  const before=await town();
  expect(before.workshop.job).toEqual(empty.workshop.job);
  expect(before.tailoring.trousers).toBeUndefined();
  await makeTrousers.tap();
  await expect(sewing).toContainText('Work trousers ready in');
  const started=await town();
  expect(started.tailoring.trousers.readyAt-started.tailoring.trousers.startedAt).toBe(20*60_000);
  expect(started.workshop.inventory.supplies).toBe(before.workshop.inventory.supplies-1);
  expect(started.workshop.job).toEqual(before.workshop.job);
  await expect(own('Collect Work trousers')).toHaveCount(0);
  await expect(own('Start gold edging · 1 Supplies · 15 min')).toBeDisabled();
  await own('Close panel').tap();
  await expect.poll(()=>table(owner)).toEqual({phase:'working',caption:'Sewing table\nOrder in progress'});
  await owner.screenshot({path:info.outputPath('phone-sewing-in-progress.png')});
  await button(peer,'Places').click();
  await (await revealPlace(peer,'[data-destination=workshop]')).click();
  await button(peer,'Enter workshop').click();
  await expect.poll(()=>table(peer)).toEqual({phase:'idle',caption:'Sewing table'});
  await peer.screenshot({path:info.outputPath('desktop-sewing-private-order.png')});
  await walk(peer,'door');
  await button(peer,'Enter town square').click();
  await expect(peer.locator('#location')).toHaveAttribute('data-room','square');
  const clock=await request.post('http://127.0.0.1:'+(review?4242:4232)+'/advance-six-hours');
  expect(clock.ok()).toBe(true);
  await owner.reload();
  await expect.poll(async()=>(await town())?.tailoring?.trousers?.startedAt).toBe(started.tailoring.trousers.startedAt);
  await expect.poll(()=>table(owner)).toEqual({phase:'ready',caption:'Sewing table\nReady to collect'});
  await owner.screenshot({path:info.outputPath('phone-sewing-ready.png')});
  await own('Sound settings').tap();
  await own('Turn on effects').tap();
  await expect(own('Turn off effects')).toBeVisible();
  await own('Close panel').tap();
  await walk(owner,'sewing-table');
  await own('Inspect Sewing table').tap();
  await own('Collect Work trousers').tap();
  await expect.poll(()=>table(owner)).toEqual({phase:'idle',caption:'Sewing table'});
  const go=own('Work trousers · Open in Gear');
  await expect(go).toBeFocused();
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await owner.getByRole('combobox',{name:'Trouser color',exact:true}).selectOption('brick');
  await expect(sewing).toContainText('Brick · Preview');
  await expect(own('Save trouser color')).toBeInViewport();
  expect(await owner.locator('.work-trousers-order > strong').evaluate(label=>{
   const box=label.parentElement!.getBoundingClientRect(),text=document.createRange();
   text.selectNodeContents(label);
   return [...text.getClientRects()].every(glyph=>glyph.left>=box.left&&glyph.right<=box.right);
  })).toBe(true);
  expect((await town()).tailoring.trousers.dye).toBe('slate');
  await owner.screenshot({path:info.outputPath('phone-work-trousers-dye.png')});
  await own('Save trouser color').tap();
  await expect(sewing).toContainText('Brick · Saved color');
  await go.tap();
  const wear=own('Wear Work trousers');
  await expect(wear).toBeFocused();
  await expect(wear).toBeInViewport();
  await expect(owner.locator('[data-work-trousers-bag]')).toContainText('Sewing table after your trail kerchief');
  expect(await gearCues()).toBe(0);
  await wear.tap();
  await expect.poll(gearCues).toBe(1);
  await expect(owner.locator('[data-bag-gear-slot=legs]')).toContainText('Work trousers');
  const doll=owner.locator('.bag-paper-doll');
  await expect(doll.locator('[data-outfit-layer=work-trousers]')).toHaveAttribute('href','/art/tailoring/work-trousers-brick.svg');
  await expect(doll.locator('[data-outfit-layer=market-shirt]')).toBeVisible();
  await expect(doll.locator('[data-outfit-layer=footwear]')).toBeVisible();
  await owner.screenshot({path:info.outputPath('phone-work-trousers-equipped.png')});
  await expect.poll(()=>trousers(peer)).toMatchObject({peers:[]});
  await own('Close panel').tap();
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await walk(owner,'door');
  await own('Enter town square').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await expect.poll(()=>trousers(peer)).toMatchObject({peers:[{id:'trousers-twill',texture:'work-trousers-brick'}]});
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Twillmark’s outfit').click();
  const outfit=peer.locator('.resident-outfit');
  await expect(outfit).toContainText('Work trousers · Brick');
  await expect(outfit).toContainText('Moss Market shirt');
  await expect(outfit).toContainText('Mosswalk Boots');
  await peer.screenshot({path:info.outputPath('desktop-work-trousers-outfit.png')});
  await owner.reload();
  await expect.poll(()=>trousers(owner)).toMatchObject({own:'work-trousers-brick'});
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Work trousers',true);
  await own('Pack Work trousers').tap();
  await expect.poll(()=>trousers(peer)).toMatchObject({peers:[]});
  await expect.poll(async()=>(await town()).tailoring.trousers.wear).toBe(false);
  const after=await town();
  expect(after.tailoring.trousers).toMatchObject({dye:'brick',wear:false});
  expect(after.tailoring.shirt).toEqual(before.tailoring.shirt);
  expect(after.mosswalkBoots.worn).toBe(true);
  expect(after.workshop.job).toEqual(before.workshop.job);
  expect(after.workshop.inventory.supplies).toBe(started.workshop.inventory.supplies);

  await own('Close panel').tap();
  await own('Places').tap();
  await (await revealPlace(owner,'[data-destination=residential-gate]')).tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','neighborhood',{timeout:35_000});
  const neighbor=(await town()).plots.find((plot:{ownerId:string})=>plot.ownerId==='trousers-hem');
  const {slot,block}=addressForPlot(neighbor.id);
  await own('Places').tap();
  await (await revealPlace(owner,'[data-destination=home-site-'+slot+']')).tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','home-expanded',{timeout:35_000});
  expect((await town()).position).toMatchObject({homePlotId:neighbor.id,districtId:block});
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Work trousers',true);
  const commands:string[]=[],rooms=['home-expanded'];
  let streetArrival:unknown;
  owner.on('response',async response=>{
   const request=response.request();
   if(request.method()!=='POST'||!response.ok())return;
   if(request.url().endsWith('/api/town/command'))commands.push(request.postDataJSON().kind);
   if(!request.url().endsWith('/api/town/movement'))return;
   const receipt=(await response.json()).position;
   if(receipt&&rooms.at(-1)!==receipt.room){
    rooms.push(receipt.room);
    if(receipt.room==='neighborhood')streetArrival=receipt;
   }
  });
  const dyeRoute=owner.locator('[data-bag-dye-route="trousers"]');
  await expect(dyeRoute).toHaveText('Walk to the sewing table to dye');
  await dyeRoute.tap();
  const dye=owner.getByRole('combobox',{name:'Trouser color',exact:true});
  await expect(dye).toBeFocused({timeout:35_000});
  await expect(dye).toHaveValue('brick');
  expect(rooms).toEqual(['home-expanded','neighborhood','square','workshop']);
  expect(streetArrival).toMatchObject(frontForPlot(neighbor.id));
  expect(commands).toEqual([]);
  await owner.screenshot({path:info.outputPath('phone-work-trousers-return-dye.png')});
  await go.tap();
  await expect(own('Wear Work trousers')).toBeFocused();
  await expect(dyeRoute).toHaveText('Choose a color at the sewing table');
  await dyeRoute.tap();
  await expect(dye).toBeFocused();
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  const fitting=owner.locator('[data-dye-garment="trousers"] .sewing-outfit-preview');
  await expect(fitting.locator('svg')).toHaveCount(0);
  await fitting.locator('summary').tap();
  const avatar=fitting.getByRole('img',{name:'Outfit preview with Brick Work trousers'});
  await expect(avatar).toBeVisible();
  await dye.selectOption('oat');
  await expect(sewing).toContainText('Oat · Preview');
  expect((await town()).tailoring.trousers.dye).toBe('brick');
  expect(commands).toEqual([]);
  const preview=fitting.getByRole('img',{name:'Outfit preview with Oat Work trousers'});
  await expect(preview.locator('[data-outfit-layer=work-trousers]')).toHaveAttribute('href','/art/tailoring/work-trousers-oat.svg');
  await expect(preview.locator('[data-outfit-layer=market-shirt]')).toHaveAttribute('href','/art/tailoring/market-shirt-moss.svg');
  await expect(preview.locator('[data-outfit-layer=footwear]')).toBeVisible();
  await preview.scrollIntoViewIfNeeded();
  await owner.screenshot({path:info.outputPath('phone-work-trousers-outfit-preview.png')});
  await own('Save trouser color').tap();
  await expect(sewing).toContainText('Oat · Saved color');
  await go.tap();
  await expect(own('Wear Work trousers')).toBeFocused();
  expect((await town()).tailoring.trousers).toMatchObject({dye:'oat',wear:false});
  expect((await town()).workshop.inventory.supplies).toBe(after.workshop.inventory.supplies);
  expect(commands).toEqual(['tailoring']);
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('A Collector pattern becomes visible specialist plate through the actual forge',async({browser,browserName,request},info)=>{
 test.setTimeout(85_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const reviewContext=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const review=process.env.IH2_HOUSING_REVIEW==='1';
 const url='http://127.0.0.1:'+(review?4241:4231)+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const state=()=>owner.evaluate(()=>(window as any).__pilot.town());
 const errors:string[]=[];
 try{
  await Promise.all([owner,peer].map(async page=>{
   page.on('pageerror',error=>errors.push(error.message));
   // Retain Chromium's background-tab fixture behavior. WebKit needs its real
   // hidden state so this two-context walkthrough does not refetch while unloading.
   if(browserName==='chromium')await page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
   await page.goto(url);
  }));
  await own('Gasket').tap();
  await button(peer,'Hetty').click();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await walk(owner,'pumpworks-forge');
  await own('Inspect Dry-side forge').tap();
  const before=(await state()).workshop.inventory;
  await expect(owner.locator('#panel-body')).toContainText('2 Scrap + 2 Supplies · 60 min');
  await own('Make Sluicekeeper’s Plate').tap();
  const collect=own('Collect Sluicekeeper’s Plate');
  await expect(collect).toBeDisabled();
  await expect(own('Start riveted vest')).toBeDisabled();
  await expect.poll(async()=>(await state()).workshop.inventory).toEqual({...before,scrap:before.scrap-2,supplies:before.supplies-2});
  const advance=await request.post('http://127.0.0.1:'+(review?4242:4232)+'/advance-six-hours');
  expect(advance.ok()).toBe(true);
  await owner.reload();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await walk(owner,'pumpworks-forge');
  await own('Inspect Dry-side forge').tap();
  await expect(collect).toBeEnabled();
  const order=owner.locator('.pumpworks-panel > [data-current-forge-order=plate]:first-child');
  await expect(order).toContainText('Plate ready.');
  await expect(collect).toBeInViewport();
  await owner.screenshot({path:info.outputPath('phone-plate-ready-at-forge.png')});
  await collect.tap();
  const card=owner.locator('[data-pump-bag=plate]');
  await expect(card).toContainText('Condition 72/72');
  await expect(card).toContainText('Rare');
  await expect(card).toContainText('after claiming the Overdue Gauge');
  await expect(card.locator('.bag-armor-comparison')).toHaveText('Armor 1 → 2 · Wearing Padded vest');
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  const equip=own('Equip sluicekeeper’s plate');
  await expect(equip).toBeFocused();
  await expect(equip).toBeInViewport();
  expect(await equip.evaluate(button=>{
   const box=button.getBoundingClientRect(),text=document.createRange();
   text.selectNodeContents(button);
   return [...text.getClientRects()].every(glyph=>glyph.left>=box.left&&glyph.right<=box.right);
  })).toBe(true);
  await owner.screenshot({path:info.outputPath('phone-plate-gear.png')});
  const examples=card.locator('.pump-armor-example');
  const hits=examples.getByText('Unguarded hits · worn → this piece',{exact:true});
  await hits.tap();
  await expect(examples.locator('[data-armor-hit="2"]')).toHaveText('2-point hit · 1 health · 2 → 3 condition lost');
  await expect(examples.locator('[data-armor-hit="3"]')).toHaveText('3-point hit · 2 → 1 health · 2 → 4 condition lost');
  await expect(examples).toBeInViewport();
  await owner.screenshot({path:info.outputPath('phone-plate-hit-examples.png')});
  await hits.tap();
  await equip.tap();
  await expect(owner.locator('[data-bag-gear-slot=armor]')).toContainText('Sluicekeeper’s Plate');
  await expect(owner.locator('.bag-paper-doll [data-outfit-layer=armor]')).toHaveAttribute('href','/art/pumpworks/plate-vest-poses.svg');
  await expect(card.locator('.bag-armor-comparison')).toBeHidden();
  await own('Close panel').tap();
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await walk(owner,'pumpworks-exit');
  await own('Return to Willow meadow').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await expect.poll(async()=>(await metrics(peer))?.peerArmor).toEqual([{id:'plate-gasket',texture:'pumpworks-plate-vest-poses'}]);
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Gasket’s outfit').click();
  await expect(peer.locator('.resident-outfit')).toContainText('Sluicekeeper’s Plate');
  await peer.screenshot({path:info.outputPath('desktop-plate-nearby.png')});
  await owner.reload();
  await expect.poll(async()=>(await metrics(owner))?.fieldArmorArt).toBe('pumpworks-plate-vest-poses');
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Sluicekeeper’s Plate',true);
  await own('Pack sluicekeeper’s plate').tap();
  await expect.poll(async()=>(await metrics(peer))?.peerArmor).toEqual([]);
  await expect(peer.locator('.resident-outfit')).not.toContainText('Sluicekeeper’s Plate');
  await phone.close();
  const reviewer=await reviewContext.newPage();
  reviewer.on('pageerror',error=>errors.push(error.message));
  await reviewer.goto(url);
  await button(reviewer,'Gasket').click();
  await expect(reviewer.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await button(reviewer,'Bag').click();
  await bagPocket(reviewer,'equipment').click();
  await inspectBagItem(reviewer,'Padded vest');
  await button(reviewer,'Equip padded vest').click();
  await expect(reviewer.locator('[data-bag-gear-slot=armor]')).toContainText('Padded vest');
  const packedPlate=button(reviewer,'Inspect Sluicekeeper’s Plate');
  await packedPlate.hover();
  const preview=reviewer.getByRole('tooltip');
  await expect(preview).toContainText('Equipped: Padded vest');
  await expect(preview.locator('dd').last()).toHaveText('1 → 2');
  await reviewer.screenshot({path:info.outputPath('desktop-plate-hover-comparison.png')});
  await packedPlate.click();
  const sample=reviewer.locator('[data-pump-bag=plate] .pump-armor-example');
  const summary=sample.locator('summary');
  await summary.focus();
  await summary.press('Enter');
  await expect(sample.locator('[data-armor-hit="3"]')).toBeVisible();
  await reviewer.screenshot({path:info.outputPath('desktop-plate-hit-examples.png')});
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close(),reviewContext.close()]);}
});

test('Hedgerow Repeater forges, shoots, and reloads while walking across the practice floor',async({browser,request},info)=>{
 test.setTimeout(90_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const owner=await phone.newPage();
 const own=(name:string)=>button(owner,name);
 const field=()=>owner.evaluate(()=>(window as any).__pilot.sharedField());
 const town=()=>owner.evaluate(()=>(window as any).__pilot.town());
 const controls=owner.locator('#pump-controls');
 const shoot=controls.getByRole('button',{name:'Shoot',exact:true});
 const reload=controls.getByRole('button',{name:'Reload',exact:true});
 const errors:string[]=[];
 owner.on('pageerror',error=>errors.push(error.message));
 try{
  await owner.goto('http://127.0.0.1:4231/?town=1&sky-study=1&phase=day&weather=clear');
  await own('Sprocket').tap();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await own('Journal').tap();
  const patterns=owner.locator('[data-forge-patterns]');
  await expect(patterns).toContainText('Hedgerow Repeater');
  await expect(patterns).not.toContainText('Sluicekeeper’s Plate');
  await patterns.getByRole('button',{name:'Walk to the forge',exact:true}).tap();
  await expect(owner.getByRole('dialog',{name:'Dry-side forge'})).toBeVisible({timeout:20_000});
  const before=(await town()).workshop.inventory;
  await own('Make Hedgerow Repeater').tap();
  const collect=own('Collect Hedgerow Repeater');
  await expect(collect).toBeDisabled();
  await expect.poll(async()=>(await town()).workshop.inventory).toEqual({...before,scrap:before.scrap-2,supplies:before.supplies-2});
  expect((await request.post('http://127.0.0.1:4232/advance-six-hours')).ok()).toBe(true);
  await owner.reload();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await walk(owner,'pumpworks-forge');
  await own('Inspect Dry-side forge').tap();
  await expect(owner.locator('.pumpworks-panel > [data-current-forge-order=repeater]:first-child')).toContainText('Repeater ready.');
  await collect.tap();
  const card=owner.locator('[data-pump-bag=repeater]');
  await expect(card).toContainText('3 bolts');
  await expect(card).toContainText('1.4 s');
  const equip=own('Equip hedgerow repeater');
  await expect(equip).toBeFocused();
  await equip.tap();
  await expect(owner.locator('[data-bag-gear-slot=weapon]')).toContainText('Hedgerow Repeater');
  await own('Close panel').tap();
  await walk(owner,'pumpworks-bell');
  await expect.poll(()=>field().then(view=>view.magazine?.rounds)).toBe(3);
  await expect.poll(async()=>(await metrics(owner))?.wornRepeaters?.own).toBe(true);
  for(let rounds=2;rounds>=0;rounds--){
   await expect(shoot).toBeEnabled();
   await shoot.tap();
   await expect.poll(()=>field().then(view=>view.magazine?.rounds)).toBe(rounds);
  }
  await expect(shoot).toBeDisabled();
  await expect(controls).toContainText('0/3 bolts');
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await expect(reload).toBeInViewport();
  const readable=controls.locator('.pump-action-row button:not([hidden])');
  await expect(readable).toHaveCount(4);
  expect(await readable.evaluateAll(buttons=>buttons.every(button=>{
   const text=document.createRange();text.selectNodeContents(button.firstChild!);
   const label=text.getBoundingClientRect(),box=button.getBoundingClientRect();
   return box.height>=44&&label.left>=box.left-.5&&label.right<=box.right+.5;
  }))).toBe(true);
  expect((await owner.locator('canvas').boundingBox())!.height).toBeGreaterThan(150);
  await owner.screenshot({path:info.outputPath('phone-repeater-empty-and-reload.png')});
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await reload.tap();
  await expect.poll(()=>field().then(view=>view.magazine?.reloadAt)).not.toBeNull();
  const step=await owner.evaluate(()=>{
   const pilot=(window as any).__pilot;
   const {x,y}=pilot.snapshot().position;
   return {priorY:y,point:pilot.screenPoint(x,y+.65)};
  });
  await owner.locator('canvas').tap({position:step.point});
  await expect.poll(()=>owner.evaluate(()=>(window as any).__pilot.snapshot().position.y)).toBeGreaterThan(step.priorY+.35);
  await expect.poll(()=>field().then(view=>view.magazine?.rounds)).toBe(3);
  await expect(shoot).toBeEnabled();
  await expect(owner.locator('#feedback')).toContainText('Repeater loaded.');
  await owner.setViewportSize({width:1440,height:900});
  await owner.screenshot({path:info.outputPath('wide-repeater-ready-after-reload.png')});
  expect(errors).toEqual([]);
 }finally{await phone.close();}
});

test('Wren’s Mossbank survey leads to a paid Stormglass casting staff in Gear',async({browser,request},info)=>{
 test.setTimeout(60_000);
 const context=await browser.newContext({viewport:{width:360,height:700},hasTouch:true});
 const owner=await context.newPage(),errors:string[]=[];
 const own=(name:string)=>button(owner,name);
 const town=()=>owner.evaluate(()=>(window as any).__pilot.town());
 owner.on('pageerror',e=>errors.push(e.message));
 try{
  await owner.goto('http://127.0.0.1:4231/?town=1&sky-study=1&phase=day&weather=clear');
  await own('Millrace').tap();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await own('Journal').tap();
  const patterns=owner.locator('[data-forge-patterns]');
  await expect(patterns).toContainText('Stormglass Caster');
  await patterns.getByRole('button',{name:'Walk to the forge',exact:true}).tap();
  await expect(owner.getByRole('dialog',{name:'Dry-side forge'})).toBeVisible({timeout:20_000});
  const paid=(await town()).workshop.inventory;
  await own('Make Stormglass Caster').tap();
  const collect=own('Collect Stormglass Caster');
  await expect(collect).toBeDisabled();
  await expect.poll(async()=>(await town()).workshop.inventory).toEqual({...paid,scrap:paid.scrap-2,supplies:paid.supplies-1});
  expect((await request.post('http://127.0.0.1:4232/advance-six-hours')).ok()).toBe(true);
  await owner.reload();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await walk(owner,'pumpworks-forge');
  await own('Inspect Dry-side forge').tap();
  await expect(owner.locator('.pumpworks-panel > [data-current-forge-order=stormglass]:first-child')).toContainText('Caster ready.');
  await collect.tap();
  const card=owner.locator('[data-pump-bag=stormglass]');
  await expect(card).toContainText('2 Mana · 1.1 s · blocks up to 2 damage from the next pressure burst');
  await expect(card).toContainText('Wren’s Mossbank survey');
  const equip=own('Equip stormglass caster');
  await expect(equip).toBeFocused();
  await equip.tap();
  await expect(owner.locator('[data-bag-gear-slot=weapon]')).toContainText('Stormglass Caster');
  await owner.screenshot({path:info.outputPath('phone-stormglass-gear.png')});
  await own('Close panel').tap();
  await expect.poll(async()=>(await metrics(owner)).wornStormglass.own).toBe(true);
  expect(errors).toEqual([]);
 }finally{await context.close();}
});

test('Copperwork Gloves have their own Hands slot, saved dye and visible walking layers',async({browser,request},info)=>{
 test.setTimeout(80_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desktop.newPage()]);
 const game=process.env.IH2_GLOVES_GAME??'http://127.0.0.1:4231';
 const clock=process.env.IH2_GLOVES_CLOCK??'http://127.0.0.1:4232';
 if(!['http://127.0.0.1:4231|http://127.0.0.1:4232','http://127.0.0.1:4270|http://127.0.0.1:4272'].includes(game+'|'+clock))
  throw Error('Use the assigned disposable sewing test ports.');
 const url=game+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const town=()=>owner.evaluate(()=>(window as any).__pilot.town());
 const worn=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornGloves);
 const errors:string[]=[];
 const titleIntact=(title:import('@playwright/test').Locator)=>title.evaluate(node=>{
  const text=node.firstChild!;
  const word=document.createRange();
  word.setStart(text,0);
  word.setEnd(text,'Copperwork'.length);
  const [line,wrapped]=word.getClientRects();
  const panel=node.closest('li,.gloves-order')!.getBoundingClientRect();
  return !!line&&!wrapped&&line.left>=panel.left&&line.right<=panel.right;
 });
 try{
  await Promise.all([owner,peer].map(async page=>{
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto(url);
  }));
  await own('Copper Heddle').tap();
  await button(peer,'Quiet Weft').click();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await walk(owner,'sewing-table');
  await own('Inspect Sewing table').tap();
  const sewing=owner.locator('.sewing-order');
  const before=await town();
  await expect(sewing.locator('.gloves-order')).toContainText('2 Supplies · 35 min');
  await own('Sew Copperwork Gloves').tap();
  await expect(sewing).toContainText('Copperwork Gloves ready in');
  const started=await town();
  expect(started.tailoring.gloves.readyAt-started.tailoring.gloves.startedAt).toBe(35*60_000);
  expect(started.workshop.inventory.supplies).toBe(before.workshop.inventory.supplies-2);
  await expect(own('Collect Copperwork Gloves')).toHaveCount(0);

  expect((await request.post(clock+'/advance-six-hours')).ok()).toBe(true);
  await owner.reload();
  await walk(owner,'sewing-table');
  await own('Inspect Sewing table').tap();
  await own('Collect Copperwork Gloves').tap();
  const gear=own('Copperwork Gloves · Open in Gear');
  await expect(gear).toBeFocused();
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await owner.getByRole('combobox',{name:'Glove color',exact:true}).selectOption('plum');
  const dye=own('Save glove color');
  await dye.scrollIntoViewIfNeeded();
  await expect(dye).toBeInViewport({ratio:1});
  await expect(sewing).toContainText('Plum · Preview');
  expect(await titleIntact(sewing.locator('.gloves-order > strong'))).toBe(true);
  expect(await sewing.locator('.sewing-hanging > strong').evaluateAll(headings=>headings.every(heading=>{
   const card=heading.parentElement!.getBoundingClientRect(),text=document.createRange();
   text.selectNodeContents(heading);
   return [...text.getClientRects()].every(rect=>rect.left>=card.left&&rect.right<=card.right);
  }))).toBe(true);
  expect((await town()).tailoring.gloves.dye).toBe('saddle');
  await owner.screenshot({path:info.outputPath('gloves-dye-phone200.png')});
  await dye.tap();
  await expect(sewing).toContainText('Plum · Saved color');
  await gear.tap();
  const wear=own('Wear Copperwork Gloves');
  await expect(wear).toBeFocused();
  expect(await titleIntact(owner.locator('[data-copperwork-gloves-bag] > h4'))).toBe(true);
  await wear.tap();
  await expect(owner.locator('[data-bag-gear-slot=hands]')).toContainText('Copperwork Gloves');
  const doll=owner.locator('.bag-paper-doll');
  await expect(doll.locator('[data-outfit-layer=copperwork-gloves]')).toHaveAttribute('href',/\/copperwork-gloves-plum-\w+\.svg$/);
  await expect(doll.locator('[data-outfit-layer=market-shirt]')).toBeVisible();
  await expect.poll(async()=>((await worn(owner))?.own??'')).toMatch(/^copperwork-gloves-plum-/);
  await owner.screenshot({path:info.outputPath('gloves-gear-phone200.png')});

  await expect.poll(()=>worn(peer)).toMatchObject({peers:[]});
  await own('Close panel').tap();
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await walk(owner,'door');
  await own('Enter town square').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await expect.poll(async()=>((await worn(peer))?.peers??[])).toEqual([
   {id:'glove-copper',texture:expect.stringMatching(/^copperwork-gloves-plum-/)},
  ]);
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Copper Heddle’s outfit').click();
  const outfit=peer.locator('.resident-outfit');
  await expect(outfit).toContainText('Copperwork Gloves · Plum');
  await expect(outfit).toContainText('Moss Market shirt');
  await expect(outfit.locator('[data-outfit-layer=copperwork-gloves]')).toBeVisible();
  await peer.screenshot({path:info.outputPath('gloves-nearby-desktop.png')});

  await owner.reload();
  await expect.poll(async()=>((await worn(owner))?.own??'')).toMatch(/^copperwork-gloves-plum-/);
  await expect.poll(async()=>((await worn(peer))?.peers??[])).toEqual([
   {id:'glove-copper',texture:expect.stringMatching(/^copperwork-gloves-plum-/)},
  ]);
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Copperwork Gloves',true);
  await own('Pack Copperwork Gloves').tap();
  await expect.poll(async()=>(await town())?.tailoring?.gloves?.wear).toBe(false);
  await expect.poll(()=>worn(peer)).toMatchObject({peers:[]});
  const after=await town();
  expect(after.tailoring.gloves).toMatchObject({dye:'plum',wear:false});
  expect(after.tailoring.shirt).toEqual(before.tailoring.shirt);
  expect(after.workshop.inventory.supplies).toBe(started.workshop.inventory.supplies);
  expect(errors).toEqual([]);
 }finally{await Promise.all([phone.close(),desktop.close()]);}
});

test('Nella’s Catalog Apron is crafted, swaps into the Coat slot and shows privately packed or publicly worn',async({browser,request},info)=>{
 test.setTimeout(80_000);
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const desk=await browser.newContext({viewport:{width:1440,height:900}});
 const [owner,peer]=await Promise.all([phone.newPage(),desk.newPage()]);
 const game=process.env.IH2_APRON_GAME??'http://127.0.0.1:4231';
 const clock=process.env.IH2_APRON_CLOCK??'http://127.0.0.1:4232';
 if(!['http://127.0.0.1:4231|http://127.0.0.1:4232','http://127.0.0.1:4270|http://127.0.0.1:4272'].includes(game+'|'+clock))
  throw Error('Use the assigned disposable apron fixture.');
 const url=game+'/?town=1&sky-study=1&phase=day&weather=clear';
 const own=(name:string)=>button(owner,name);
 const read=()=>owner.evaluate(()=>(window as any).__pilot.town());
 const layer=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.metrics()?.visual?.wornCoats);
 const errors:string[]=[];
 try{
  await Promise.all([owner,peer].map(async page=>{
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto(url);
  }));
  await own('Birch Ledger').tap();
  await button(peer,'Quiet Weft').click();
  await expect(owner.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await walk(owner,'sewing-table');
  await own('Inspect Sewing table').tap();
  const order=owner.locator('.catalog-apron-order');
  await expect(order).toContainText('2 Supplies · 30 min');
  const before=await read();
  await own('Sew Catalog Apron').tap();
  await expect(owner.locator('.sewing-clock')).toContainText('Catalog Apron ready in');
  const pending=await read();
  expect(pending.tailoring.apron.readyAt-pending.tailoring.apron.startedAt).toBe(30*60_000);
  expect(pending.workshop.inventory.supplies).toBe(before.workshop.inventory.supplies-2);
  await expect(own('Collect Catalog Apron')).toHaveCount(0);
  expect((await request.post(clock+'/advance-six-hours')).ok()).toBe(true);
  await owner.reload();
  await walk(owner,'sewing-table');
  await own('Inspect Sewing table').tap();
  await own('Collect Catalog Apron').tap();
  const open=own('Open Catalog Apron in Gear');
  await expect(open).toBeFocused();
  await owner.evaluate(()=>document.documentElement.style.fontSize='200%');
  await open.evaluate(action=>action.scrollIntoView({block:'center',inline:'nearest'}));
  await expect(open).toBeInViewport({ratio:1});
  await owner.screenshot({path:info.outputPath('phone-catalog-apron-order.png')});
  await open.tap();
  const apr=owner.locator('[data-catalog-apron-bag]');
  const slot=owner.locator('[data-bag-gear-slot=coat]');
  const doll=owner.locator('.bag-paper-doll');
  const wear=own('Wear Nella’s Catalog Apron');
  await expect(wear).toBeFocused();
  await expect(apr).toContainText('Wearing this will pack the Workshop coat');
  await expect(slot).toContainText('Workshop coat');
  expect(await owner.locator('#panel').evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
  await wear.tap();
  await expect(slot).toContainText('Nella’s Catalog Apron');
  await expect(doll.locator('[data-outfit-layer=catalog-apron]')).toBeVisible();
  await expect(doll.locator('[data-outfit-layer=armor]')).toBeVisible();
  await expect.poll(async()=>((await layer(owner))?.own??'')).toMatch(/:catalog-apron$/);
  await owner.screenshot({path:info.outputPath('phone-catalog-apron-gear.png')});
  await own('Close panel').tap();
  await owner.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await walk(owner,'door');
  await own('Enter town square').tap();
  await expect(owner.locator('#location')).toHaveAttribute('data-room','square');
  await expect.poll(async()=>((await layer(peer))?.peers??[])).toEqual([
   {id:'apron-birch',appearance:expect.stringMatching(/:catalog-apron$/)},
  ]);
  await button(peer,'Places').click();
  await peer.locator('.nearby-outfits summary').click();
  await button(peer,'See Birch Ledger’s outfit').click();
  const outfit=peer.locator('.resident-outfit');
  await expect(outfit).toContainText('Nella’s Catalog Apron');
  await expect(outfit).toContainText('Padded vest');
  await expect(outfit).not.toContainText('Workshop coat');
  await peer.screenshot({path:info.outputPath('desktop-catalog-apron-nearby.png')});

  await owner.reload();
  await expect.poll(async()=>((await layer(owner))?.own??'')).toMatch(/:catalog-apron$/);
  await own('Bag').tap();
  await bagPocket(owner,'equipment').tap();
  await inspectBagItem(owner,'Workshop coat',true);
  await expect(owner.locator('[data-workshop-coat-bag]')).toContainText('Wearing this packs the Catalog Apron');
  await own('Wear workshop coat').tap();
  await expect(slot).toContainText('Workshop coat');
  const reopened=await read();
  expect(reopened.tailoring.apron.wear).toBe(false);
  expect(reopened.tailoring.coat).toEqual(before.tailoring.coat);
  expect(reopened.workshop.inventory.supplies).toBe(pending.workshop.inventory.supplies);
  await expect.poll(async()=>((await layer(peer))?.peers??[])).toEqual([
   {id:'apron-birch',appearance:expect.stringMatching(/:oxide$/)},
  ]);
  expect(errors).toEqual([]);
 }finally{
  await Promise.all([phone.close(),desk.close()]);
 }
});


test('Night Shift refit keeps the old light usable and saves the rare lens in Gear',async({browser,request},info)=>{
 test.setTimeout(70_000);
 const game=process.env.IH2_NIGHT_LANTERN_GAME??'http://127.0.0.1:4231';
 const clock=process.env.IH2_NIGHT_LANTERN_CLOCK??'http://127.0.0.1:4232';
 if(!['http://127.0.0.1:4231|http://127.0.0.1:4232','http://127.0.0.1:4270|http://127.0.0.1:4272'].includes(game+'|'+clock))
  throw Error('Use the assigned disposable refit test ports.');
 const phone=await browser.newContext({viewport:{width:320,height:660},hasTouch:true});
 const page=await phone.newPage();
 const own=(name:string)=>button(page,name);
 const world=()=>page.evaluate(()=>(window as any).__pilot?.metrics().visual?.fieldLanternTexture);
 const gears=()=>page.evaluate(()=>(window as any).__pilot.pumpworks());
 const inventory=()=>page.evaluate(()=>(window as any).__pilot.town().workshop.inventory);
 const errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 try{
  await page.goto(game+'/?town=1&sky-study=1&phase=night&weather=clear');
  await own('Night Clerk').tap();
  await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await expect.poll(world).toBe('pumpworks-inspection-lantern');
  const initial=await inventory();
  await own('Journal').tap();
  const patterns=page.locator('[data-forge-patterns]');
  await expect(patterns).toContainText('Night Shift Lantern');
  await patterns.getByRole('button',{name:'Walk to the forge',exact:true}).tap();
  await expect(page.getByRole('dialog',{name:'Dry-side forge'})).toBeVisible();
  const recipe=page.locator('[data-forge-recipe=night-lantern]');
  await expect(recipe).toContainText('2 Scrap + 1 Supply · 45 minutes');
  await own('Start Night Shift refit').tap();
  await expect.poll(async()=>(await gears())?.lantern?.nightRefit?.finishedAt).toBeNull();
  const {nightRefit}= (await gears()).lantern;
  expect(nightRefit.readyAt-nightRefit.startedAt).toBe(45*60_000);
  const paid={...initial,scrap:initial.scrap-2,supplies:initial.supplies-1};
  await expect.poll(inventory).toEqual(paid);
  await expect(recipe).toHaveAttribute('data-current-forge-order','night-lantern');
  await expect(recipe).toContainText('Original lantern stays usable.');
  await expect(own('Fit Night Shift lens')).toBeDisabled();
  await own('Close panel').tap();
  await expect.poll(world).toBe('pumpworks-inspection-lantern');
  await own('Journal').tap();
  const pending=page.locator('[data-forge-journal]');
  await expect(pending.locator('time')).toHaveAttribute('datetime',new Date(nightRefit.readyAt).toISOString());
  await expect(pending).toContainText('Ready ');
  await pending.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath('phone-forge-journal-deadline.png')});
  expect((await request.post(clock+'/advance-six-hours')).ok()).toBe(true);
  await page.reload();
  await expect(page.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await own('Journal').tap();
  await expect(pending).toContainText('Night Shift Lantern');
  await expect(pending).toContainText('Ready to collect.');
  await expect(pending.locator('time')).toHaveCount(0);
  expect(await pending.evaluate(node=>!!(node.compareDocumentPosition(document.querySelector('[data-journal-guidance]')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await pending.getByRole('button',{name:'Walk to the forge',exact:true}).tap();
  await expect(own('Fit Night Shift lens')).toBeEnabled();
  await page.screenshot({path:info.outputPath('phone-night-shift-forge.png')});
  await own('Fit Night Shift lens').tap();
  await expect(recipe).toContainText('Night Shift lens fitted.');
  await own('Close panel').tap();
  await expect.poll(world).toBe('pumpworks-night-shift-lantern');
  await page.screenshot({path:info.outputPath('phone-night-shift-world.png')});
  await own('Bag').tap();
  await bagPocket(page,'equipment').tap();
  await expect(page.locator('.bag-paper-doll [data-outfit-layer=lantern]')).toHaveAttribute('href','/art/pumpworks/night-shift-lantern.svg');
  await inspectBagItem(page,'Night Shift Lantern',true);
  await expect(page.locator('[data-pump-bag=lantern]')).toContainText('Rare');
  await expect(page.locator('[data-pump-bag=lantern]')).toContainText('Dry-side forge after the Collector’s Gauge');
  await page.screenshot({path:info.outputPath('phone-night-shift-gear.png')});
  await own('Close panel').tap();
  await page.setViewportSize({width:1440,height:900});
  await page.reload();
  await expect.poll(world).toBe('pumpworks-night-shift-lantern');
  await page.screenshot({path:info.outputPath('desktop-night-shift-world.png')});
  await page.locator('#interact').tap();
  await own('Fit original inspection lens').tap();
  await expect(recipe).toContainText('Original inspection lens fitted.');
  expect(await inventory()).toEqual(paid);
  expect(errors).toEqual([]);
 }finally{await phone.close();}
});
