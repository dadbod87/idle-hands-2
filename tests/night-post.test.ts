import assert from 'node:assert/strict';
import {test} from 'node:test';
import {emptyWickGarden,tendWick,type WickGarden,type WickPlace,type WickAction} from '../src/game/wick-garden.ts';
import {postBook,POST_ACTIONS} from '../src/game/night-post.ts';
import {millStop} from '../src/game/river-mill.ts';
import {canStand} from '../src/game/world.ts';

const meadow={room:'square',position:millStop('commons-west').point};
const market={room:'square',position:millStop('commons-market').point};
const bench={room:'workshop',position:{x:5,y:5}};
const start=():WickGarden=>({...emptyWickGarden(),memories:3,lantern:true,tideSeed:true});
function act(g:WickGarden,p:WickPlace,a:WickAction,t=0,mill=false){
 const original=JSON.stringify(g);
 const next=tendWick(g,t,p,a,g.revision,mill);
 assert(next,a);
 assert.equal(JSON.stringify(g),original);
 assert.equal(next.revision,g.revision+1);
 assert.equal(tendWick(next,t,p,a,g.revision,mill),null,'stale '+a);
 return JSON.parse(JSON.stringify(next)) as WickGarden;
}
function batch(size:number){
 let g=start(),now=0;
 for(let i=0;i<size;i+=2){
  g=act(g,meadow,'plant-lily',now);
  now=g.readyAt!;
  g=act(g,meadow,'cut',now);
  g=act(g,bench,'press-card',now);
  assert.equal(g.flowers,1);
  g=act(g,bench,'press-card',now);
  assert.equal(g.flowers,0);
  assert.equal(postBook(g).cards,i+2);
 }
 return g;
}
test('night post protects story blooms, stations and card capacity',()=>{
 assert(canStand('square',market.position));
 assert(canStand('workshop',bench.position));
 for(const a of POST_ACTIONS){
  const early={...batch(6),memories:2,flowers:1};
  for(const p of [meadow,market,bench])assert.equal(tendWick(early,0,p,a,early.revision),null);
 }
 const full=batch(6),pair=batch(2);
 assert.equal(tendWick({...full,flowers:1},0,bench,'press-card',full.revision),null);
 assert.equal(tendWick(pair,0,bench,'send-pair',pair.revision),null);
 assert.equal(tendWick(pair,0,market,'send-album',pair.revision),null);
 assert.equal(tendWick(pair,0,bench,'press-card',pair.revision),null);
 assert.equal(tendWick({...pair,flowers:1},0,market,'press-card',pair.revision),null);
});
test('three small orders pay six seals, one family album pays eight and can buy permanent lights once',()=>{
 let small=batch(6);
 for(let i=1;i<=3;i++){
  small=act(small,market,'send-pair');
  assert.equal(small.post!.cards,6-2*i);
  assert.equal(small.post!.seals,2*i);
 }
 assert.equal(tendWick(small,0,market,'send-pair',small.revision),null);
 let big=act(batch(6),market,'send-album');
 assert.deepEqual(big.post,{seals:8,albums:1,letters:0,cards:0,garland:false});
 big=act(big,market,'buy-garland');
 assert.equal(big.post!.seals,2);
 assert(big.post!.garland);
 assert.equal(tendWick({...big,post:{...big.post!,seals:10}},0,market,'buy-garland',big.revision),null);
});
test('warm soil stacks with the mill once, never shortens an active crop and cannot be bought twice',()=>{
 for(const mill of [true,false])for(const lily of [true,false]){
  let g=act(batch(2),market,'send-pair');
  g=act(g,meadow,'sow',100,mill);
  const due=g.readyAt!;
  g=act(g,meadow,'warm-soil',200,mill);
  assert.equal(g.readyAt,due);
  assert.equal(g.post!.seals,1);
  assert.equal(tendWick(g,201,meadow,'warm-soil',g.revision),null);
  g=act(g,meadow,'cut',due,mill);
  g=act(g,bench,'press-card',due,mill);
  g=act(g,meadow,lily?'plant-lily':'sow',due,mill);
  assert.equal(g.readyAt,due+(mill?30:40)*60000*(lily?2:1));
  assert.equal(g.warmSoil,false);
 }
});

import {postRequest,postTitle} from '../src/game/night-post.ts';
test('an embossed eight-card job banks partial fills across harvests, pays once and unlocks the dovecote',()=>{
 let g=act(batch(6),market,'send-pair');
 g=act(g,market,'take-large');
 assert.equal(tendWick(g,0,market,'take-small',g.revision),null);
 assert.equal(tendWick(g,0,market,'pass-order',g.revision),null);
 g=act(g,bench,'fill-order');
 assert.equal(g.post!.order!.filled,4);
 assert.equal(g.post!.cards,0);
 const destination={room:'square',position:postRequest(g.post!).destination.point};
 assert.equal(tendWick(g,0,destination,'deliver-order',g.revision),null);
 for(let i=0;i<3;i++){
  g=act(g,meadow,'plant-lily',i*1e7);
  g=act(g,meadow,'cut',g.readyAt!);
  if(i<2){
   g=act(act(g,bench,'press-card'),bench,'press-card');
   g=act(g,bench,'fill-order');
  }
 }
 g=act(g,bench,'emboss-order');
 assert.equal(g.flowers,1);
 assert.equal(tendWick(g,0,bench,'emboss-order',g.revision),null);
 assert.equal(tendWick(g,0,market,'deliver-order',g.revision),null);
 g=act(g,destination,'deliver-order');
 assert.equal(g.post!.seals,19);
 assert.equal(g.post!.marks,4);
 assert.equal(g.post!.order,undefined);
 assert.equal(postTitle(g.post!.marks!),'Letterbinder');
 assert.equal(tendWick(g,0,destination,'deliver-order',g.revision),null);
 g=act(g,market,'buy-spire');
 assert.equal(g.post!.seals,7);
 assert.equal(g.post!.marks,4);
 assert.equal(tendWick({...g,post:{...g.post!,seals:25}},0,market,'buy-spire',g.revision),null);
});
test('a new customer costs a seal, small requests bind only what is needed and leave ordinary post usable',()=>{
 let g=batch(6);
 assert.equal(tendWick(g,0,market,'take-small',g.revision),null);
 g=act(g,market,'send-pair');
 g=act(g,market,'pass-order');
 assert.equal(g.post!.seals,1);
 assert.equal(postRequest(g.post!).destination.id,'commons-pond');
 g=act(g,market,'take-small');
 g=act(g,bench,'fill-order');
 assert.equal(g.post!.cards,1);
 assert.equal(g.post!.order!.filled,3);
 assert.equal(tendWick(g,0,bench,'fill-order',g.revision),null);
 g=act(g,{room:'square',position:millStop('commons-pond').point},'deliver-order');
 assert.equal(g.post!.seals,6);
 assert.equal(g.post!.marks,1);
 assert.equal(postRequest(g.post!).destination.id,'commons-riverwalk');
 assert.equal(tendWick(g,0,market,'buy-spire',g.revision),null);
});
test('catalog honors rank, equipment, remaining seals and free pattern changes',()=>{
 let g:WickGarden={...start(),flowers:1,post:{...postBook(start()),letters:2,seals:60,marks:11,cards:3}};
 const change=(update:Partial<ReturnType<typeof postBook>>)=>({...g,post:{...g.post!,...update}});
 const denied=(action:WickAction)=>assert.equal(tendWick(g,0,market,action,g.revision),null);
 denied('buy-stamp');
 g=change({marks:12});
 g=act(g,market,'buy-stamp');
 assert.equal(g.post!.seals,36);
 denied('buy-stamp');
 g=act(g,market,'take-small');
 g=act(g,bench,'fill-order');
 g=act(g,bench,'emboss-order');
 g=act(g,{room:'square',position:postRequest(g.post!).destination.point},'deliver-order');
 assert.deepEqual(g.post!.receipt,{customer:'The pear keeper',marks:2,seals:8,signature:'Master printer'});
 assert.equal(g.post!.marks,14);
 g=change({marks:30});
 denied('buy-pattern');
 g=act(g,market,'buy-garland');
 g=change({marks:29});
 denied('buy-pattern');
 g=change({marks:30,seals:35});
 denied('buy-pattern');
 g=change({seals:36});
 g=act(g,market,'buy-pattern');
 assert.equal(g.post!.moonlit,true);
 assert.equal(g.post!.seals,0);
 g=change({seals:36});
 denied('buy-pattern');
 denied('switch-pattern');
 g=act(g,meadow,'switch-pattern');
 assert.equal(g.post!.moonlit,false);
 g=act(g,meadow,'switch-pattern');
 assert.equal(g.post!.moonlit,true);
 assert.equal(g.post!.seals,36);
 assert.equal(postTitle(g.post!.marks!),'Keeper of the night post');
});
test('the four finishes reward distinct trips, never duplicate a proof, and preserve the chosen signature',()=>{
 let g:WickGarden={...start(),post:{...postBook(start()),marks:4,letters:2,completed:1}};
 assert.equal(tendWick(g,0,market,'sign-master',g.revision),null);
 g=act(g,market,'sign-apprentice');
 for(let i=0;i<5;i++){
  g=act({...g,post:{...g.post!,cards:3}},market,'take-small');
  const {source,destination,request}=postRequest(g.post!);
  const trip={room:'square',position:source.point};
  const end={room:'square',position:destination.point};
  assert(canStand('square',source.point));
  assert.equal(tendWick(g,0,trip,'finish-order',g.revision),null);
  g=act(g,bench,'fill-order');
  assert.equal(tendWick(g,0,end,'finish-order',g.revision),null);
  g=act(g,trip,'finish-order');
  assert.equal(tendWick(g,0,trip,'finish-order',g.revision),null);
  assert.equal(g.post!.seals,i*8);
  g=act(g,end,'deliver-order');
  assert.equal(g.post!.proofs!.length,Math.min(i+1,4));
  assert.equal(g.post!.receipt!.finish,request.finish);
  assert.equal(g.post!.receipt!.signature,'Apprentice printer');
 }
 assert.equal(g.post!.seals,40);
 assert.equal(g.post!.marks,14);
 g=act(g,market,'sign-auto');
 assert.equal(g.post!.signature,undefined);
 assert.equal(g.post!.receipt!.signature,'Apprentice printer');
});
