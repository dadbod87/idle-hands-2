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
