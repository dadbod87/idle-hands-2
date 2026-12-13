import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wardrobe} from '../src/ui/traveler-style.ts';
import {dressSet} from '../src/game/traveler-style.ts';
import {dip} from '../src/game/dye-tub.ts';

// Exercise real controls and request bodies without a browser, account or save.
class Element {
 children=[];attributes={};style={setProperty(){}};classList={toggle(){}};
 isConnected=true;value='';hidden=false;disabled=false;textContent='';
 constructor(tag){this.tag=tag;}
 append(...nodes){this.children.push(...nodes);}
 add(option){this.append(option);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(name,value){this.attributes[name]=value;}
 getContext(){return {clearRect(){}};}
 closest(){return null;}
 focus(){this.focused=true;}
 select(){}
 click(){if(!this.disabled)return this.onclick?.();}
 *walk(){yield this;for(const node of this.children)if(node instanceof Element)yield* node.walk();}
 querySelectorAll(selector){return [...this.walk()].filter(el=>el.className===selector.slice(1));}
}
test('a full wardrobe can edit, cancel, undo, reject stale work and save looks without changing clothes',async()=>{
 const body=new Element('section'),posts=[],applied=[];
 const worn=dressSet('sage'),blue=dip(dressSet('wizard'),'coat','iris');
 const looks=['Orchard','Office','Night shift'].map(name=>({name,dress:blue}));
 const state={revision:3,outfit:worn,looks};
 let conflict=true;
 const mocks={
  document:{createElement:tag=>new Element(tag)},Image:class {naturalWidth=0;},Option:class {},
  fetch:async(url,init)=>{
   assert.equal(url,'/api/town/wardrobe');
   if(!init.method)return Response.json(state);
   const request=JSON.parse(init.body);posts.push(request);
   if(conflict)return Response.json({revision:4,outfit:worn,looks:[...looks.slice(0,2),{name:'Rain',dress:blue}]},{status:409});
   return Response.json({...request,revision:request.revision+1});
  }
 };
 const originals=Object.entries(mocks).map(([key,value])=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});return [key,old];
 });
 const get=label=>{
  const el=[...body.walk()].find(el=>(el.attributes['aria-label']??el.textContent)===label);
  assert.ok(el,'Expected control '+label);return el;
 };
 try{
  await wardrobe(body,'devon',(d,changed)=>applied.push({d,changed}));
  get('Edit Office').click();get('Look name').value='Orchard';get('Apply edit').click();
  assert.ok(get('Look name').focused);
  get('Cancel edit').click();
  get('Edit Office').click();get('Remove Office').click();get('Undo last change').click();
  get('Edit Office').click();get('Look name').value='Workshop';get('Apply edit').click();
  get('Workshop').click();
  const keep=get('Save looks only');
  assert.equal(keep.hidden,false);
  keep.click();keep.click();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(posts.length,1);assert.equal(posts[0].revision,3);
  assert.deepEqual(posts[0].outfit,worn);assert.deepEqual(applied,[]);
  assert.equal(get('Undo last change').hidden,true);
  get('Rain').click();get('Edit Office').click();get('Look name').value='Shop';get('Apply edit').click();
  conflict=false;
  get('Save looks only').click();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(posts.length,2);assert.equal(posts[1].revision,4);
  assert.deepEqual(posts[1].looks.map(l=>l.name),['Orchard','Shop','Rain']);
  assert.deepEqual(posts[1].outfit,worn);assert.deepEqual(applied,[{d:worn,changed:false}]);
 }finally{
  for(const [key,old] of originals)if(old)Object.defineProperty(globalThis,key,old);else Reflect.deleteProperty(globalThis,key);
 }
});
