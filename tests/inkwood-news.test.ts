import {test} from 'node:test';
import assert from 'node:assert/strict';
import {townNews} from '../src/game/inkwood-news.ts';
import {recordParcel,parcelMarks} from '../src/game/unclaimed-parcel.ts';
import {lightKey} from '../src/game/moonpool.ts';
import {capKey,pearlKey} from '../src/game/counterclerk.ts';
import {wildlifeKey} from '../src/game/inkwood-wildlife.ts';
import {teaKey} from '../src/game/tiny-tea.ts';

function setup(){
 const values=new Map<string,string>();
 const store={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,v:string)=>{values.set(key,v);}};
 for(const mark of parcelMarks.slice(0,5))assert(recordParcel(store,mark));
 return {values,store};
}

test('Pip and Marlow remember different halves of the same delivery without writing',()=>{
 const {values,store}=setup();
 const before=[...values];
 for(const id of ['courier','clerk']){
  const note=townNews(id,'Nell',store);
  assert.equal(note?.picture,'nest');
  assert.match(note!.line,/Nell, .*worm/);
 }
 assert.deepEqual([...values],before);
 assert.equal(townNews('cafe','Nell',store),null);
 assert.equal(townNews('courier','Nell',{...store,getItem(){throw Error('blocked');}}),null);
 values.delete('ih2:solo:unclaimed:v1:trailhead');
 assert.equal(townNews('courier','Nell',store),null);
});

test('Jun follows the last wildlife sketch and ignores a broken field book',()=>{
 const {store}=setup();
 for(const last of ['owl','fox','snail']){
  store.setItem(wildlifeKey,JSON.stringify({active:null,pages:[last]}));
  assert.equal(townNews('caretaker',undefined,store)?.picture,last);
 }
 store.setItem(wildlifeKey,'{');
 assert.equal(townNews('caretaker',undefined,store)?.picture,'nest');
});

test('Pip notices a resting moth, the tea round and a worn cap. Marlow verifies the pearl first',()=>{
 const {store}=setup();
 const pip=()=>townNews('courier','Fern',store)?.line??'';
 const clerk=()=>townNews('clerk','Fern',store)?.line??'';
 store.setItem(lightKey+'letter','1');assert.match(pip(),/sleep/);
 store.setItem(lightKey+'follow','1');assert.match(pip(),/jam/);
 store.setItem(teaKey,JSON.stringify({active:null,carrying:false,served:['quince','mint','blueberry'],bag:null}));
 assert.match(pip(),/kettle/);
 store.setItem(lightKey+'mica','1');assert.match(clerk(),/summons/);
 store.setItem(pearlKey,'1');assert.match(clerk(),/four broken seals/);
 store.setItem(capKey,'stored');assert.match(clerk(),/outranks/);assert.match(pip(),/kettle/);
 store.setItem(capKey,'worn');assert.match(pip(),/deputy/);
 store.setItem(lightKey+'mica','0');assert.doesNotMatch(pip(),/deputy/);
});

test('Pip remembers the lamp, discovery and selected print without taking over a tea delivery',()=>{
 const {store,values}=setup();
 for(const [k,v] of [['mica','1'],['lamp','lagoon/plain'],['lens:lagoon','2']])store.setItem(lightKey+k,v);
 const ask=()=>townNews('courier','Moss',store);
 assert.equal(ask()?.visit,'bridge');
 store.setItem(lightKey+'postmark','1');
 assert.equal(ask()?.visit,'post-boat');
 store.setItem('ih2:river-print:v1','post-boat');
 const before=[...values];
 assert.match(ask()!.line,/Moss.*Wick Inspector/);assert.deepEqual([...values],before);
 store.setItem(lightKey+'letter','1');store.setItem(lightKey+'follow','1');
 store.setItem(teaKey,JSON.stringify({active:'mint',carrying:false,served:[],bag:null}));
 assert.equal(ask()?.visit,'cafe');
 store.setItem(lightKey+'lamp','stored');values.delete(teaKey);
 assert.equal(ask()?.picture,'stamp');
});

test('Jun recognizes the worn brass animal over a later sketch, without inventing a missing page',()=>{
 const {values,store}=setup();
 store.setItem(wildlifeKey,JSON.stringify({active:null,pages:['snail','owl']}));
 const before=[...values];
 assert.match(townNews('caretaker','Fern',store,'snail')!.line,/Fern, your brass spiral/);
 assert.equal(townNews('caretaker','Fern',store,'fox')?.picture,'owl');
 assert.equal(townNews('caretaker','Fern',store)?.picture,'owl');
 assert.deepEqual([...values],before);
});

import {wildComb} from '../src/game/hollow-hive.ts';
import {taperKey} from '../src/game/hive-candle.ts';
import {gatherFruit} from '../src/game/hollow-preserves.ts';
test('Jun follows the actual wick and last ripe fruit, then goes back to wildlife gossip',()=>{
 const {values,store}=setup();
 const news=()=>townNews('caretaker','Nell',store);
 values.set(wildComb,'1');
 assert.equal(news()?.visit,'wax');
 values.set(taperKey,'cool');
 assert.match(news()!.line,/WHY/);
 values.set(taperKey,'lit');
 assert.equal(news()?.visit,'hollow');
 assert.match(news()!.line,/both paths/);
 assert.equal(gatherFruit(store,'berry'),true);
 assert.match(news()!.line,/gold plums on the right/);
 assert.equal(gatherFruit(store,'plum'),true);
 assert.equal(news()?.picture,'nest');
 values.set(taperKey,'unknown');
 assert.equal(news()?.picture,'nest');
});
