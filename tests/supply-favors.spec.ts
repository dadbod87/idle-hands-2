import {test,expect,type Page} from '@playwright/test';
test.use({baseURL:process.env.IH2_FAVOR_TEST_GAME_URL??'http://127.0.0.1:4208'});

const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
const use=(page:Page,name:string,touch=false)=>touch?button(page,name).tap():button(page,name).click();
const revision=(page:Page)=>page.evaluate(()=>(window as any).__pilot?.town().workshop.revision);
const material=(page:Page,id:string)=>page.evaluate(resource=>(window as any).__pilot?.town().workshop.inventory[resource],id);
async function shelf(page:Page,name:string,baseURL:string|undefined,touch=false){
 await page.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
 await page.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
 await use(page,name,touch);
 const inspect=page.locator('#interact');
 await expect(inspect).toHaveAccessibleName('Inspect Café tasting counter');
 await (touch?inspect.tap():inspect.click());
 await use(page,'Visit the parcel shelf',touch);
 await use(page,'Supply favors',touch);
 await expect(page.getByRole('heading',{name:'Supply favors',exact:true})).toBeVisible();
 return page.locator('.supply-favors');
}
test('Two connected residents transfer one supply on confirmed acceptance, with a safe retry',async({browser,baseURL},info)=>{
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const mobile=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const a=await desktop.newPage(),b=await mobile.newPage(),observe=await desktop.newPage();
 try{
  const sender=await shelf(a,'Clove',baseURL);
  const receiver=await shelf(b,'Rae',baseURL,true);
  await observe.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
  await observe.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
  await expect(observe.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await expect.poll(()=>revision(observe)).toBe(await revision(a));
  const beforePost=await revision(observe);
  await expect(receiver).toContainText('No offers for you right now.');
  await a.getByLabel('Neighbor',{exact:true}).selectOption('favor-rae');
  await a.getByLabel('Material',{exact:true}).selectOption('timber');
  await expect(sender).toContainText('In your Bag · 3 Timber');
  await a.screenshot({path:info.outputPath('desktop-supply-offer.png')});
  await use(a,'Post offer');
  await expect(sender).toContainText('Offer posted.');
  await expect.poll(()=>revision(observe)).toBe(beforePost+1);
  await expect(receiver).toContainText('1 Timber from Clove');
  expect(await material(a,'timber')).toBe(3);
  expect(await material(b,'timber')).toBe(0);
  const accept=button(b,'Accept Timber from Clove');
  await accept.scrollIntoViewIfNeeded();
  await expect(accept).toBeInViewport({ratio:1});
  await b.screenshot({path:info.outputPath('phone-supply-incoming.png')});
  let commands:string[]=[];
  await b.route('**/api/town/command',async route=>{
   const request=route.request().postDataJSON();
   if(request.kind!=='supply-favor'||request.action.kind!=='accept'){await route.continue();return;}
   commands.push(request.id);
   if(commands.length===1){
    const response=await route.fetch();
    expect((await response.json()).ok).toBe(true);
    await route.abort();return;
   }
   await route.continue();
  });
  await accept.tap();
  await expect(button(b,'Retry the same favor')).toBeVisible();
  await expect.poll(()=>material(a,'timber')).toBe(2);
  await use(b,'Retry the same favor',true);
  await expect(receiver).toContainText('Timber added to your Bag.');
  await expect.poll(()=>material(b,'timber')).toBe(1);
  expect(commands.length).toBe(2);
  expect(new Set(commands).size).toBe(1);
  await expect(receiver).toContainText('No offers for you right now.');
  await expect(sender).toContainText('Offer a material');
  expect(await material(a,'timber')).toBe(2);

  await a.getByLabel('Neighbor',{exact:true}).selectOption('favor-rae');
  await a.getByLabel('Material',{exact:true}).selectOption('supplies');
  await use(a,'Post offer');
  const decline=button(b,'Decline Supply from Clove');
  await expect(decline).toBeVisible();
  await b.setViewportSize({width:844,height:390});
  await b.evaluate(()=>document.documentElement.style.fontSize='200%');
  await decline.scrollIntoViewIfNeeded();
  await expect(decline).toBeInViewport({ratio:1});
  await expect(receiver.getByText('1 Supply from Clove',{exact:true})).toBeInViewport({ratio:1});
  await b.screenshot({path:info.outputPath('short-supply-decline.png')});
  await decline.tap();
  await expect(receiver).toContainText('Offer declined.');
  await expect(sender).toContainText('Offer a material');
  expect(await material(a,'supplies')).toBe(2);
  expect(await material(b,'supplies')).toBe(0);
 }finally{await desktop.close();await mobile.close();}
});

test('A recipient away from the shelf sees the private notice and can walk there from the Journal',async({browser,baseURL},info)=>{
 const desktop=await browser.newContext({viewport:{width:1440,height:900}});
 const mobile=await browser.newContext({viewport:{width:320,height:640},hasTouch:true});
 const a=await desktop.newPage(),b=await mobile.newPage();
 try{
  await shelf(a,'Clove',baseURL);
  await b.addInitScript(()=>Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}));
  await b.goto(baseURL+'/?town=1&sky-study=1&phase=day&weather=clear');
  await use(b,'Finch',true);
  await expect(b.locator('#location')).toHaveAttribute('data-room','square');
  await expect(b.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  const before=await b.evaluate(()=>(window as any).__pilot.snapshot().position);
  await a.getByLabel('Neighbor',{exact:true}).selectOption('favor-finch');
  await a.getByLabel('Material',{exact:true}).selectOption('supplies');
  await use(a,'Post offer');
  await expect(b.locator('#feedback')).toContainText('A supply favor is waiting at the café.');
  const notice=b.locator('#journal-ready-mark[data-kind=favor]');
  await expect(notice).toBeVisible();
  await expect(button(b,'Journal')).toHaveAccessibleDescription(/supply favor is waiting at the café/);
  await expect(a.locator('#journal-ready-mark[data-kind=favor]')).toHaveCount(0);
  await b.evaluate(()=>Reflect.deleteProperty(document,'hidden'));
  await b.reload();
  await expect(b.getByRole('status',{name:'Town connection'})).toContainText('Connected · practice town');
  await expect(notice).toBeVisible();
  await b.screenshot({path:info.outputPath('phone-pending-favor-journal.png')});
  await use(b,'Journal',true);
  const waiting=b.locator('[data-journal-favor]');
  await expect(waiting.getByRole('heading',{name:'A supply favor is waiting'})).toBeInViewport();
  await expect(b.locator('.journal-activities').getByRole('button',{name:'Check supply favors',exact:true})).toHaveCount(0);
  await waiting.getByRole('button',{name:'Check supply favors',exact:true}).tap();
  await expect(b.locator('.supply-favors')).toContainText('1 Supply from Clove');
  await expect(button(b,'Accept Supply from Clove')).toHaveCount(0);
  expect(await b.evaluate(()=>(window as any).__pilot.snapshot().position)).toEqual(before);
  await expect(b.locator('.supply-favors')).toContainText('Visit the café shelf to accept or decline.');
  await b.route('**/api/town/supply-favors',route=>route.abort(),{times:1});
  await use(a,'Withdraw offer');
  await expect(b.locator('.supply-favors')).toContainText('Could not read the shelf.');
  await use(b,'Refresh shelf',true);
  await expect(b.locator('.supply-favors')).toContainText('No offers for you right now.');
  await expect(notice).toHaveCount(0);
  await expect(b.locator('.supply-favors')).not.toContainText('Could not read the shelf.');
  await use(a,'Post offer');
  await expect(b.locator('.supply-favors')).toContainText('1 Supply from Clove');
  await b.screenshot({path:info.outputPath('phone-supply-journal-route.png')});
  await use(b,'Walk to café shelf',true);
  await expect(button(b,'Accept Supply from Clove')).toBeVisible();
  await expect(button(b,'Accept Supply from Clove')).toBeEnabled();
  expect(await material(b,'supplies')).toBe(0);
 }finally{await desktop.close();await mobile.close();}
});
