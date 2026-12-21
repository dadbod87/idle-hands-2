import assert from 'node:assert/strict';
import {test} from 'node:test';
import {nightPostPanel} from '../src/ui/night-post.ts';
import {emptyWickGarden} from '../src/game/wick-garden.ts';
import {postBook} from '../src/game/night-post.ts';
import {MARKET_SHELTER} from '../src/game/market-shelter.ts';

class ElementStub{
 children:ElementStub[]=[];
 style={};textContent='';open=false;isConnected=true;scrolled=false;
 onclick?:()=>Promise<void>|void;
 append(el:ElementStub){this.children.push(el);}
 closest(){return null;}
 scrollIntoView(){this.scrolled=true;}
 setAttribute(){}
}
test('Night post opens on arrival, groups market trips and submits only one payout at a time',async t=>{
 const stub={createElement:()=>new ElementStub()};
 const prior=Object.getOwnPropertyDescriptor(globalThis,'document');
 const frame=Object.getOwnPropertyDescriptor(globalThis,'requestAnimationFrame');
 Object.defineProperty(globalThis,'document',{configurable:true,value:stub});
 Object.defineProperty(globalThis,'requestAnimationFrame',{configurable:true,value:(f:()=>void)=>f()});
 t.after(()=>{
  for(const [key,desc] of [['document',prior],['requestAnimationFrame',frame]] as const){
   if(desc)Object.defineProperty(globalThis,key,desc);
   else Reflect.deleteProperty(globalThis,key);
  }
 });
 const base=emptyWickGarden();
 const g={...base,lantern:true,memories:3,post:{...postBook(base),cards:6}};
 const page=new ElementStub();
 const calls:string[]=[];
 let conflict=false;
 function open(room:string,position:{x:number;y:number},focus:boolean){
  nightPostPanel(page as unknown as HTMLElement,g,{room,position},(room,id)=>calls.push(room+'/'+id),
   async a=>{if(conflict)throw Object.assign(Error(),{status:409});return calls.push(a);},stale=>calls.push(stale?'recover':'refresh'),focus);
  return page.children.at(-1)!;
 }
 const away=open('workshop',{x:5,y:5},false);
 assert(!away.open);
 const routes=away.children.filter(c=>c.textContent.startsWith('Post route'));
 assert.equal(routes.length,1);
 routes[0].onclick!();
 assert.deepEqual(calls,['square/commons-market']);
 const arrived=open('square',MARKET_SHELTER.point,true);
 assert(arrived.open&&arrived.children[0].scrolled);
 const buttons=arrived.children.filter(c=>c.onclick);
 assert.equal(buttons.length,2);
 await Promise.all([buttons[1].onclick!(),buttons[0].onclick!()]);
 assert.deepEqual(calls,['square/commons-market','send-album','refresh']);
 conflict=true;
 const other=open('square',MARKET_SHELTER.point,true);
 await other.children.find(c=>c.textContent.startsWith('Two letters'))!.onclick!();
 assert.deepEqual(calls,['square/commons-market','send-album','refresh','recover']);
});
