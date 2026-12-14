import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BROWSER_RESIDENT_KEY, browserResident, readBrowserResident, saveBrowserResident} from '../src/game/browser-resident.ts';

function roomFixture(start:string|null=null){
 const item=new Map<string,string>([['ih2:workshop:v2','personal-progress'],['ih2:pilot-position:v1','feet']]);
 if(start!==null)item.set(BROWSER_RESIDENT_KEY,start);
 let storageDenied=false;
 return {item,storage:{
  getItem:(key:string)=>item.get(key)??null,
  setItem:(key:string,value:string)=>{if(storageDenied)throw new Error('Quota');item.set(key,value);},
 },denyWrites:()=>storageDenied=true};
}

test('browser resident validates a bounded display label and an existing authored look',()=>{
 assert.deepEqual(browserResident('  Lin  D’Arcy  ','bea'),{version:1,name:'Lin D’Arcy',look:'bea'});
 assert.equal(browserResident('游','casey')?.name,'游');
 for(const name of ['', 'a'.repeat(25), 'a\nb','a\u202eb','<img>','🧾']){
  assert.equal(browserResident(name,'devon'),null);
 }
 assert.equal(browserResident('Ada','nobody'),null);
});

test('browser appearance rejects a stale edit and a failed write while keeping the current preference and separate game progress',()=>{
 const f=roomFixture();
 assert.deepEqual(readBrowserResident(f.storage),{status:'ready',raw:null,resident:null});
 const saved=saveBrowserResident(f.storage,null,'Ada','aster');
 assert.equal(saved.status,'saved');
 if(saved.status!=='saved')return;
 assert.equal(saveBrowserResident(f.storage,null,'Casey','casey').status,'changed');
 const before=Array.from(f.item);
 f.denyWrites();
 assert.equal(saveBrowserResident(f.storage,saved.raw,'Drew','devon').status,'save-failed');
 assert.deepEqual(Array.from(f.item),before);
 assert.equal(f.item.get('ih2:workshop:v2'),'personal-progress');
 assert.equal(f.item.get('ih2:pilot-position:v1'),'feet');
 assert.equal(readBrowserResident(f.storage).resident?.look,'aster');
});

test('unreadable or future browser character records are never overwritten',()=>{
 for(const raw of ['{',JSON.stringify({version:2,name:'Ada',look:'aster',extra:true})]){
  const f=roomFixture(raw);
  assert.equal(readBrowserResident(f.storage).status,'unreadable');
  assert.equal(saveBrowserResident(f.storage,raw,'Casey','casey').status,'unreadable');
  assert.equal(f.item.get(BROWSER_RESIDENT_KEY),raw);
 }
 const unavailable={getItem(){throw new Error();},setItem(){throw new Error();}};
 assert.equal(readBrowserResident(unavailable).status,'unavailable');
 assert.equal(saveBrowserResident(unavailable,null,'Casey','casey').status,'unavailable');
});

test('headwear is a separate cosmetic choice that preserves legacy records until an explicit save',()=>{
 const raw=JSON.stringify({version:1,name:'Bea',look:'bea'});
 const f=roomFixture(raw);
 assert.equal(readBrowserResident(f.storage).resident?.version,1);
 assert.equal(f.item.get(BROWSER_RESIDENT_KEY),raw);
 const cap=saveBrowserResident(f.storage,raw,'Bea','bea','clerk');
 assert.equal(cap.status,'saved');
 if(cap.status!=='saved')return;
 assert.deepEqual(readBrowserResident(f.storage).resident,{version:2,name:'Bea',look:'bea',headwear:'clerk'});
 assert.equal(saveBrowserResident(f.storage,raw,'Bea','bea','inkwood').status,'changed');
 assert.equal(browserResident('Bea','bea','mystery'),null);
 assert.equal(f.item.get('ih2:workshop:v2'),'personal-progress');
 const original=saveBrowserResident(f.storage,cap.raw,'Bea','bea',null);
 assert.equal(original.status,'saved');
 assert.equal(f.item.get(BROWSER_RESIDENT_KEY),raw);
});

test('a saved arrival story is an independent preference and can be cleared back to the previous format',()=>{
 const base=JSON.stringify({version:2,name:'Bea',look:'bea',headwear:'clerk'});
 const f=roomFixture(base);
 const chosen=saveBrowserResident(f.storage,base,'Bea','bea','clerk','maker');
 assert.equal(chosen.status,'saved');
 if(chosen.status!=='saved')return;
 assert.deepEqual(chosen.resident,{version:3,name:'Bea',look:'bea',headwear:'clerk',story:'maker'});
 assert.deepEqual(readBrowserResident(f.storage).resident,chosen.resident);
 const edit=saveBrowserResident(f.storage,chosen.raw,'Bea Miller','bea',null);
 assert.equal(edit.status,'saved');
 if(edit.status!=='saved')return;
 assert.deepEqual(edit.resident,{version:3,name:'Bea Miller',look:'bea',headwear:null,story:'maker'});
 assert.equal(saveBrowserResident(f.storage,chosen.raw,'Bea','bea','clerk',null).status,'changed');
 const clear=saveBrowserResident(f.storage,edit.raw,'Bea','bea','clerk',null);
 assert.equal(clear.status,'saved');
 assert.equal(f.item.get(BROWSER_RESIDENT_KEY),base);
 assert.equal(f.item.get('ih2:workshop:v2'),'personal-progress');
 assert.equal(f.item.get('ih2:pilot-position:v1'),'feet');
});

test('unknown arrival stories are refused without modifying a saved resident',()=>{
 assert.equal(browserResident('Ada','aster',null,'toString'),null);
 assert.equal(browserResident('Ada','aster',null,'invented'),null);
 const bad=JSON.stringify({version:3,name:'Ada',look:'aster',headwear:null,story:'invented'});
 const f=roomFixture(bad);
 assert.equal(readBrowserResident(f.storage).status,'unreadable');
 assert.equal(saveBrowserResident(f.storage,bad,'Ada','aster',null,'maker').status,'unreadable');
 assert.equal(f.item.get(BROWSER_RESIDENT_KEY),bad);
});

import {firstPortrait} from '../src/game/portrait.ts';

test('a custom portrait shares the atomic profile write and survives older callers',()=>{
 const f=roomFixture();
 const saved=saveBrowserResident(f.storage,null,'Ada','bea','clerk','maker',firstPortrait);
 assert.equal(saved.status,'saved');
 if(saved.status!=='saved')return;
 assert.equal(saved.resident.version,4);
 assert.deepEqual(readBrowserResident(f.storage).resident,saved.resident);
 const edited=saveBrowserResident(f.storage,saved.raw,'Nell','casey',null);
 if(edited.status!=='saved')assert.fail();
 assert.deepEqual(edited.resident,{version:4,name:'Nell',look:'casey',headwear:null,story:'maker',portrait:firstPortrait});
 const restore=saveBrowserResident(f.storage,edited.raw,'Nell','casey',null,undefined,null);
 if(restore.status!=='saved')assert.fail();
 assert.equal(restore.resident.version,3);
});
test('original eight-feature portraits survive a save and can grow a silver forked beard',()=>{
 const {brows,beardColor,...old}=firstPortrait;
 const raw=JSON.stringify({version:4,name:'Lin',look:'aster',headwear:null,story:null,portrait:old});
 const f=roomFixture(raw);
 assert.equal(readBrowserResident(f.storage).resident?.version,4);
 assert.equal(f.item.get(BROWSER_RESIDENT_KEY),raw);
 const edited=saveBrowserResident(f.storage,raw,'Lin','aster',null,undefined,{...old,brows:'notch',beard:'fork',beardColor:'silver'});
 if(edited.status!=='saved')assert.fail();
 assert.deepEqual(readBrowserResident(f.storage).resident,edited.resident);
});
test('unknown features and invalid palette entries are never silently replaced',()=>{
 for(const portrait of [{...firstPortrait,style:'unknown'},{...firstPortrait,shape:'constructor'},{...firstPortrait,other:1},{...firstPortrait,brows:'constructor'},{...firstPortrait,beardColor:null},null]){
  const raw=JSON.stringify({version:4,name:'Lin',look:'aster',headwear:null,story:null,portrait});
  const f=roomFixture(raw);
  assert.equal(readBrowserResident(f.storage).status,'unreadable');
  assert.equal(saveBrowserResident(f.storage,raw,'Lin','bea').status,'unreadable');
  assert.equal(f.item.get(BROWSER_RESIDENT_KEY),raw);
 }
});
