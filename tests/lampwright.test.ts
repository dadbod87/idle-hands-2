import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aligned,blanks,grindLens,lampwright,lensPar,rotateLens,travelLens,type Ring} from '../src/game/lampwright.ts';
import {cuts,fitLamp,lampKey,micaKey,type Cut} from '../src/game/moon-mica.ts';

function fixture(){
 const values=new Map<string,string>([[micaKey,'1'],[lampKey,'lagoon/plain']]);
 return {values,getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v)};
}
const skills={making:0,gathering:0};

test('every lens can reach the star and the advertised precise cut is optimal',()=>{
 for(const cut of Object.keys(cuts) as Cut[]){
  const queue:{a:readonly [number,number,number];moves:Ring[]}[]=[{a:blanks[cut],moves:[]}];
  const visited=new Set<string>();
  while(queue.length){
   const {a,moves}=queue.shift()!;
   if(aligned(a)){assert.equal(moves.length,lensPar(cut));break;}
   if(visited.has(a.join()))continue;
   visited.add(a.join());
   for(const ring of [0,1,2] as const)queue.push({a:rotateLens(a,ring),moves:[...moves,ring]});
  }
  assert.ok(visited.size>1&&visited.size<64);
 }
});
test('precision improves the same pattern, survives packing and cannot be farmed',()=>{
 const store=fixture(),precise:Ring[]=[0,2,2],rough:Ring[]=[2,2,2,2,...precise];
 assert.equal(travelLens(store),null);
 assert.ok(!grindLens(store,skills,'lagoon',[0]));
 assert.ok(grindLens(store,skills,'lagoon',rough));
 assert.deepEqual(travelLens(store),{cut:'lagoon',quality:1});
 assert.ok(!grindLens(store,skills,'lagoon',rough));
 assert.ok(grindLens(store,skills,'lagoon',precise));
 assert.ok(!grindLens(store,skills,'lagoon',rough));
 assert.ok(!grindLens(store,skills,'lagoon',precise));
 assert.deepEqual(lampwright(store),{rank:1,perfect:1,title:'Wick Inspector'});
 assert.ok(fitLamp(store,skills,null,'lagoon/plain'));
 assert.equal(travelLens(store),null);
 assert.ok(!grindLens(store,skills,'lagoon',precise));
 assert.ok(fitLamp(store,skills,{cut:'lagoon',filigree:false},'stored'));
 assert.deepEqual(travelLens(store),{cut:'lagoon',quality:2});
 assert.equal(store.values.size,3);
});
test('no lens for preview, unearned cut, stale finish, unreadable marks or denied storage',()=>{
 const store=fixture(),precise:Ring[]=[0,2,2];
 assert.ok(!grindLens(store,skills,'pearl',[0,0,0,1,1,2]));
 assert.ok(!grindLens({...store,setItem:()=>{throw Error('quota');}},skills,'lagoon',precise));
 assert.equal(travelLens(store),null);
 store.setItem(lampKey,'pearl/plain');
 assert.ok(!grindLens(store,skills,'lagoon',precise));
 assert.ok(!grindLens(store,skills,'pearl',[0,0,0,1,1,2]));
 store.setItem(lampKey,'lagoon/plain');
 const broken=micaKey.replace(/mica$/,'lens:lagoon');
 store.setItem(broken,'future');
 assert.ok(!grindLens(store,skills,'lagoon',precise));
 assert.equal(store.getItem(broken),'future');
});
