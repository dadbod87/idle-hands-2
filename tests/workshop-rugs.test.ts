import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentRug,saveRug,RUG_KEY} from '../src/game/workshop-rugs.ts';

test('Rug choices check the current reward, leave unrelated saves alone and survive storage errors',()=>{
 const map=new Map([['ih2:workshop:v2','untouched']]);
 const store={getItem:(key:string)=>map.get(key)??null,setItem:(key:string,value:string)=>{map.set(key,value);}};
 const none={stamp:false,planter:false},maker={stamp:false,planter:true},dry={stamp:true,planter:false};
 assert.equal(currentRug(store,none),'hearth');
 assert.equal(saveRug(store,none,'marigold'),false);
 assert.equal(saveRug(store,maker,'marigold'),true);
 assert.equal(currentRug(store,maker),'marigold');
 assert.equal(saveRug(store,maker,'sluice'),false);
 assert.equal(currentRug(store,dry),'hearth');
 assert.equal(saveRug(store,dry,'sluice'),true);
 assert.equal(currentRug(store,dry),'sluice');
 assert.equal(currentRug(store,none),'hearth');
 assert.equal(map.get(RUG_KEY),'sluice');
 assert.equal(saveRug({...store,setItem(){throw Error();}},dry,'hearth'),false);
 assert.equal(saveRug({...store,setItem(){}},dry,'hearth'),false);
 assert.equal(currentRug({...store,getItem(){throw Error();}},dry),'hearth');
 map.set(RUG_KEY,'unknown');
 assert.equal(currentRug(store,dry),'hearth');
 assert.equal(map.get('ih2:workshop:v2'),'untouched');
});

test('a full four-stamp book unlocks the crown and a missing book falls back safely',()=>{
 const map=new Map<string,string>();
 const store={getItem:(key:string)=>map.get(key)??null,setItem:(key:string,v:string)=>{map.set(key,v);}};
 const complete={planter:false,stamp:true,fullBook:true};
 assert.equal(saveRug(store,{...complete,stamp:false},'laundry'),false);
 assert.equal(saveRug(store,complete,'laundry'),true);
 assert.equal(currentRug(store,{...complete,fullBook:false}),'hearth');
 assert.equal(currentRug(store,complete),'laundry');
});

test('Floor of appeals requires star enamel even after fitting and preserves the previous choice',()=>{
 const map=new Map<string,string>();
 const store={getItem:(key:string)=>map.get(key)??null,setItem:(key:string,value:string)=>{map.set(key,value);}};
 const basic={planter:true,stamp:true,fullBook:true},star={...basic,star:true};
 assert.equal(saveRug(store,basic,'marigold'),true);
 assert.equal(saveRug(store,basic,'appeal'),false);
 assert.equal(currentRug(store,basic),'marigold');
 assert.equal(saveRug(store,star,'appeal'),true);
 assert.equal(currentRug(store,basic),'hearth');
 assert.equal(currentRug(store,star),'appeal');
});
