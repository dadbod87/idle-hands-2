import test from 'node:test';
import assert from 'node:assert/strict';
import {drownedPath} from '../src/ui/drowned-path.ts';
import {emptyWickGarden,tendWick} from '../src/game/wick-garden.ts';

// Minimal element tree for exercising control callbacks without a rendering engine.
class Element {
 children=[];style={};dataset={};isConnected=true;
 constructor(tag){this.tag=tag;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(k,v){this[k]=v;}
 focus(){}
 *all(){yield this;for(const child of this.children)yield*child.all();}
 querySelector(selector){
  const match=selector.match(/data-step="(\w+)"/);
  return [...this.all()].find(n=>n.dataset.step&&!n.disabled&&(!match||match[1]===n.dataset.step));
 }
}
test('pond controls survive reopening, ring once per bell and retire after the vault',async t=>{
 t.mock.method(Element.prototype,'focus');
 const previous=globalThis.document;
 globalThis.document={createElement:tag=>new Element(tag)};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const pond={room:'square',position:{x:69,y:68}};
 let garden={...emptyWickGarden(),lantern:true,memories:3},view;
 const tones=[];
 function show(){
  view=new Element('section');
  drownedPath(view,structuredClone(garden),pond,()=>assert.fail('already at the pond'),async d=>{
   const next=tendWick(garden,Date.now(),pond,d,garden.revision);
   assert(next);garden=structuredClone(next);return next;
  },show,cue=>tones.push(cue));
 }
 show();
 const get=fn=>[...view.all()].find(fn);
 assert(get(n=>n.dataset.step==='west').disabled);
 get(n=>n.textContent==='Listen for an echo').onclick();
 assert.match(get(n=>n.role==='status').textContent,/east/);
 for(const letter of 'enewnwnneeseessseennnn'){
  const b=get(n=>n.dataset.step?.[0]===letter);
  assert(b&&!b.disabled);
  const before=garden.revision;
  await Promise.all([b.onclick(),b.onclick()]);
  assert.equal(garden.revision,before+1);
  if(garden.revision===8)show();
 }
 assert.deepEqual(tones,['pond-mid','pond-low','pond-high','gather']);
 show();
 assert(get(n=>n.textContent?.startsWith('Seed lineage')));
 assert(!get(n=>n.dataset.step));
 assert(get(n=>n.innerHTML?.includes('#ffc8ef')));
});
