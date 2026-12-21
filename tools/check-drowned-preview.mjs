import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const html=await readFile('.local/The-Drowned-Path.html','utf8');
const source=html.match(/<script>([\s\S]+)<\/script>/)[1];
assert(!/<(?:script|img|link)\b[^>]*(?:src|href)=/i.test(html));
class Element {
 children=[];style={};dataset={};isConnected=true;
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(k,v){this[k]=v;}
 focus(){}
 *all(){yield this;for(const child of this.children)yield*child.all();}
 querySelector(){return null;}
}
const data=new Map();
const localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
let nodes;
function open(){
 nodes=new Map(['main','#saved','#sound','#stock','#refill','#restart'].map(id=>[id,new Element()]));
 runInNewContext(source,{document:{querySelector:id=>nodes.get(id),createElement:()=>new Element()},localStorage},{timeout:2000});
}
const state=()=>JSON.parse([...data.values()][0]);
const find=fn=>[...nodes.get('main').all()].find(fn);
const text=re=>find(el=>re.test(el.textContent??''));
open();
for(let i=0;i<4;i++){
 if(i)await text(/^Dive into/).onclick();
 let n=0;
 while(text(/^Listen for an echo/)){
  text(/^Listen for an echo/).onclick();
  const status=find(el=>el.role==='status').textContent;
  const d=status.match(/leads (\w+)\./)[1];
  const control=find(el=>el.dataset.step===d);
  assert(!control.disabled);
  await control.onclick();
  if(++n===4)open();
  assert(n<100);
 }
 assert.equal(state().glass,i);
 assert.equal(state().flowers,3-i);
 assert.equal(state().dives,i);
 assert.equal(state().best[i],n);
 console.log('Chart',i,'solved through preview controls in',n,'steps');
 open();
}
assert.equal(nodes.get('#refill').hidden,false);
nodes.get('#refill').onclick();
assert.equal(state().flowers,3);
await text(/^Wear Moonstone/).onclick();
assert.equal(state().glass,0);
assert.equal(data.size,1);
console.log('Offline bundle logic passed, including four reopens, preview refill and lantern customization.');
for(let i=1;i<=3;i++){
 await text(/^Play the bell song/).onclick();
 let steps=0;
 while(text(/^Listen for an echo/)){
  text(/^Listen for an echo/).onclick();
  const d=find(el=>el.role==='status').textContent.match(/leads (\w+)\./)[1];
  await find(el=>el.dataset.step===d).onclick();
  if(++steps===5)open();
  assert(steps<120);
 }
 assert.equal(state().songs,i);
 assert.equal(state().flowers,3-i);
 assert.equal(state().songBest[i+'-'+state().crossing.score],steps);
 open();
}
assert(text(/Brass crown earned/));
assert(text(/The last watch · 3/));
assert(text(/All ten aboard/));
console.log('Three ordered songs, reloads and the brass crown passed.');
