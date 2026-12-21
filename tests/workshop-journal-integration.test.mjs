// Drive real Journal event handlers and the live workshop reducer. This
// harness provides no rendering or layout; those checks belong in Chrome.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as modules from 'node:module';
import {applyWorkshop,createWorkshop} from '../src/game/live-workshop.ts';
import {planKey} from '../src/game/room-plans.ts';

class Node {
 constructor(tag){this.tag=tag;}
 children=[];dataset={};isConnected=true;hidden=false;disabled=false;value='';textContent='';
 append(...nodes){this.children.push(...nodes);}
 prepend(...nodes){this.children.unshift(...nodes);}
 replaceChildren(...nodes){
  for(const node of this.children)if(typeof node==='object')node.isConnected=false;
  this.children=nodes;
 }
 getAttribute(key){return this[key]??null;}
 setAttribute(key,value){this[key]=value;}
 focus(){this.focused=true;}
 querySelector(tag){return this.children.find(n=>n.tag===tag);}
 click(){assert.ok(this.isConnected&&!this.hidden&&!this.disabled,this.textContent);this.onclick();}
 button(label){
  const node=this.children.find(n=>n.tag==='button'&&n.textContent.startsWith(label));
  assert.ok(node,label);return node;
 }
}
test('Journal handles previews, competing edits, lost ownership and choices across reopens',{skip:!modules.registerHooks},async()=>{
 const values=new Map();
 const previous=new Map();
 const hooks=modules.registerHooks({resolve(id,ctx,next){
  return id.endsWith('.css')?{shortCircuit:true,url:'data:text/javascript,export default null'}:next(id,ctx);
 }});
 try{
  for(const [key,value] of Object.entries({
   document:{createElement:tag=>new Node(tag)},Option:class{constructor(text,value){Object.assign(this,{text,value});}},
   localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},
  })){
   previous.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
   Object.defineProperty(globalThis,key,{value,configurable:true});
  }
  const {paintSkills}=await import('../src/ui/workshop-progress.ts');
  const skills=new Node('div'),student=createWorkshop(1);
  paintSkills(skills,student);
  assert.deepEqual(skills.children.map(n=>n.dataset.discipline),['gathering','making','gardening','carpentry','cooking']);
  const start=skills.children[0];
  paintSkills(skills,student);
  assert.equal(skills.children[0],start);
  student.garden.practice=3;
  student.carpentry.practice=18;
  student.cafe.totalServes=3;
  let reviewed='';
  paintSkills(skills,student,{cooking:{label:'Café counter',open:()=>reviewed='café'}},id=>reviewed=id);
  skills.children[4].button('Café counter').click();
  assert.equal(reviewed,'café');
  skills.children[4].button('Review Cooking title').click();
  assert.equal(reviewed,'master-cooking');
  assert.equal(skills.children[2].querySelector('progress').value,1);
  assert.equal(skills.children[2].querySelector('progress').max,4);
  assert.equal(skills.children[3].querySelector('progress'),undefined);
  assert.match(skills.children[4].querySelector('small').textContent,/Knight of the Round Ladle · Mastered/);
  const {gearSets,rackKey}=await import('../src/ui/gear-sets.ts');
  let inspected=0;
  const gear=[{key:'gear:coat',name:'Coat',amount:'Worn',open:()=>inspected++}];
  let training={strength:1,dexterity:0},compared;
  const rack=gearSets('ada',()=>gear,()=>({training,fieldTraining:goal=>{compared=goal;}}));
  rack.open=true;
  assert.equal(rack.querySelector('input').disabled,true);
  assert.equal(rack.querySelector('select').disabled,true);
  rack.ontoggle();
  assert.equal(rack.querySelector('input').disabled,false);
  assert.equal(rack.querySelector('select').disabled,false);
  rack.querySelector('input').value='Tea party';
  rack.button('Save worn').click();
  assert.equal(inspected,0);
  training={strength:0,dexterity:1};
  gear[0].amount='Packed';rack.ontoggle();
  rack.button('Preview saved training').click();
  assert.deepEqual(compared,{strength:1,dexterity:0});
  assert.equal(training.dexterity,1);
  assert.equal(rack.querySelector('input').value,'Tea party');
  assert.equal(rack.button('Replace').disabled,true);
  rack.querySelector('ul').children[0].button('Packed').click();
  assert.equal(inspected,1);
  assert.equal(rack.open,false);
  assert.equal(gear[0].amount,'Packed');
  rack.open=true;rack.ontoggle();
  const gearName=rack.querySelector('input');
  gearName.value='Banquet';gearName.oninput();
  rack.button('Rename set').click();
  const rackId=rackKey('ada',0);
  const renamed=values.get(rackId);
  assert.equal(JSON.parse(renamed).name,'Banquet');
  assert.deepEqual(JSON.parse(renamed).training,compared);
  assert.equal(JSON.parse(renamed).pieces[0].name,'Coat');
  rack.button('Forget set').click();rack.button('Cancel').click();
  assert.equal(values.get(rackId),renamed);
  rack.button('Forget set').click();
  values.set(rackId,renamed.replace('Banquet','Brunch'));
  rack.button('Confirm forget').click();
  assert.equal(gearName.value,'Brunch');
  rack.button('Forget set').click();rack.button('Confirm forget').click();
  assert.equal(values.has(rackId),false);
  assert.equal(gear[0].amount,'Packed');
  assert.equal(rack.button('Rename set').hidden,true);
  const {mountFieldTraining}=await import('../src/ui/field-training.ts');
  const {freshPumpworks,applyPumpworks}=await import('../src/game/pumpworks.ts');
  const body=new Node('body');
  let section,edits=0,atBench=false;
  const element=document.createElement;
  document.createElement=tag=>{
   const node=element(tag);
   if(tag==='section')node.isConnected=false;
   return node;
  };
  document.createComment=()=>({isConnected:true,before:node=>{section=node;node.isConnected=true;}});
  let field={...freshPumpworks(),reported:true,cleared:true,training};
  const deskTraining=mountFieldTraining({
   body,read:()=>field,load:async()=>{},solo:true,atBench:()=>atBench,
   pipCompleted:()=>false,gaugeClaimed:()=>false,walkLabel:'Walk',walk:()=>{},
   change:async(action,revision)=>{
    assert.equal(revision,field.revision);
    const response=applyPumpworks(field,action,'training',10,{earnedTraining:1});
    assert.ok(response.ok);
    field=response.state;edits++;
    return response;
   },
  });
  document.createElement=element;
  assert.ok(deskTraining.compare(compared));
  const comparison=section.querySelector('details');
  const locate=comparison.button('Show next move');
  assert.equal(locate.hidden,true);
  atBench=true;deskTraining();
  const [power,agility]=section.querySelector('ul').children;
  locate.click();
  const refund=agility.querySelector('div').button('Return');
  assert.equal(refund.focused,true);
  assert.equal(edits,0);
  refund.click();await Promise.resolve();
  locate.click();
  const train=power.querySelector('div').button('Train');
  assert.equal(train.focused,true);
  train.click();await Promise.resolve();
  assert.equal(edits,2);
  assert.equal(field.training.strength,1);
  assert.equal(locate.hidden,true);
  field={...field,shiftAward:'bell',revision:field.revision+1};
  assert.ok(deskTraining.compare(compared));
  assert.equal(comparison.querySelector('select').selectedIndex,0);
  assert.equal(edits,2);
  const {roomPlans}=await import('../src/ui/room-plans.ts');
  const {mouseHearing,residentDeeds}=await import('../src/ui/mouse-hearing.ts');
  let owner='ada',s=createWorkshop(10),submissions=0,preview;
  s.owned.stool=1;s.placements['north-west']='stool';
  const host={read:()=>s,owner:()=>owner,inside:()=>true,
   render:room=>{preview=room;return new Node('sample');},
   submit:cmd=>{
    const result=applyWorkshop(s,{...cmd,id:'restore-nook-'+(++submissions)},10);
    assert.ok(result.ok,result.message);s=result.state;return result;
   }};
  const open=()=>{
   const view=roomPlans(host);view.open=true;view.ontoggle();return view;
  };
  const first=open();
  first.querySelector('input').value='Tea time';
  first.button('Save current').click();
  const key=planKey(owner,0),saved=values.get(key);
  assert.ok(saved);
  s=applyWorkshop(s,{kind:'place',prop:'stool',slot:'south-west',fromSlot:'north-west',id:'other-place',expectedRevision:0},10).state;
  const second=open();
  assert.equal(preview['north-west'],'stool');
  second.button('Show current').click();
  assert.equal(preview['south-west'],'stool');
  second.button('Show saved').click();
  second.button('Replace').click();second.button('Cancel').click();
  assert.equal(values.get(key),saved);
  owner='other';
  second.button('Move').click();assert.equal(submissions,0);
  owner='ada';
  values.set(key,'{');
  second.button('Move').click();assert.equal(submissions,0);
  values.set(key,saved);
  const stalePlan=open();
  s.placements['south-west']=null;
  stalePlan.button('Move').click();
  assert.equal(submissions,0);
  s.placements['south-west']='stool';
  const third=open();
  third.button('Move').click();
  assert.equal(submissions,1);assert.equal(s.placements['north-west'],'stool');
  assert.equal(s.owned.stool,1);
  const planName=third.querySelector('input');
  planName.value='Teatime';planName.oninput();
  third.button('Rename plan').click();
  assert.equal(JSON.parse(values.get(key)).name,'Teatime');
  third.button('Forget plan').click();
  owner='other';third.button('Confirm forget').click();
  assert.ok(values.has(key));owner='ada';
  third.button('Confirm forget').click();
  assert.equal(values.has(key),false);
  assert.equal(submissions,1);assert.equal(s.placements['north-west'],'stool');
  let destination='';
  const showroom=()=>roomPlans({...host,
   garden:()=>destination='garden',cafe:()=>destination='cafe',
   recipe:id=>destination=id,planter:()=>({label:'Find planter',open:()=>destination='planter'}),
  });
  const design=showroom();
  const plans=design.querySelector('select');
  const page=i=>{plans.value=String(i);plans.onchange();};
  page(8);
  const list=design.querySelector('details');
  assert.ok(!list.hidden);
  assert.match(list.querySelector('summary').textContent,/4 new jobs/);
  assert.match(list.querySelector('ul').children.map(el=>el.textContent).join(' '),/4 Making XP/);
  page(3);
  assert.ok(list.hidden);
  page(8);
  design.button('Find planter').click();
  assert.equal(destination,'planter');
  assert.equal(design.button('Save current room').hidden,true);
  const resume=showroom();resume.open=true;resume.ontoggle();
  assert.equal(resume.querySelector('select').value,'8');
  const staged=structuredClone(s);
  s.stats.planterPlacedAfterCraft=true;
  Object.assign(s.owned,{planter:1,'damp-boot-rack':1,'two-person-bench':1});
  page(8);design.button('Walk to the garden').click();assert.equal(destination,'garden');
  s.garden.produce.radish=1;
  page(8);design.button('Walk to the café').click();assert.equal(destination,'cafe');
  s.owned.teapot=1;
  page(8);design.button('Check recipe').click();assert.equal(destination,'apothecary-cabinet');
  assert.equal(submissions,1);
  s=staged;page(0);
  const {roomDesigns}=await import('../src/game/room-plans.ts');
  const {furnishAllDesigns}=await import('./helpers/furnish.ts');
  const furnished=furnishAllDesigns();
  const mystery=design.children.find(child=>child.className==='biscuit-inquest');
  assert.equal(mystery.hidden,true);
  const priorRoom=s;
  s=furnished;
  for(const [index,room] of roomDesigns.entries()){
   s.placements={...room.layout};
   page(3+index);
   const guest=design.querySelector('section');
   const seat=guest.button('Invite');
   owner='other';seat.click();owner='ada';
   assert.equal(residentDeeds(owner,s,undefined,true).find(d=>d.id==='open-house').goals[0].have,index);
   seat.click();
   assert.ok(seat.hidden);
   assert.match(guest.querySelector('p').textContent,/—/);
   if(index===0){
    assert.equal(mystery.hidden,false);
    mystery.querySelector('div').button('Find The tenant').click();
    assert.equal(plans.value,'4');
   }
  }
  assert.ok(residentDeeds(owner,s,undefined,true).find(d=>d.id==='open-house').earned);
  assert.ok(!residentDeeds('other',s,undefined,true).find(d=>d.id==='open-house').earned);
  assert.ok(!residentDeeds(owner,s).some(d=>d.id==='open-house'));
  const award=()=>residentDeeds(owner,s,undefined,true).find(d=>d.id==='biscuits').earned;
  const answer=label=>mystery.querySelector('div').button(label).click();
  assert.ok(!award());
  const findings=mystery.querySelector('details');
  assert.ok(findings.hidden);
  answer('Eight');
  assert.ok(findings.hidden);
  assert.match(mystery.querySelector('p').textContent,/bell/);
  owner='other';answer('Nine');owner='ada';
  answer('Nine');
  page(8);
  assert.equal(findings.hidden,false);
  assert.equal(findings.querySelector('ol').children.length,1);
  assert.equal(findings.querySelector('ol').children[0].querySelector('strong').textContent,'Nine');
  answer('Under the bench');
  answer('The tenant');
  assert.ok(award());
  assert.equal(findings.querySelector('ol').children.length,3);
  assert.match(mystery.querySelector('p').textContent,/Six baby mice/);
  owner='other';assert.ok(!award());owner='ada';
  s=priorRoom;page(0);
  assert.ok(findings.hidden||mystery.hidden);
  assert.ok(!award());
  assert.ok(!residentDeeds(owner,s,undefined,true).find(d=>d.id==='open-house').earned);
  const {titleOffice,selectedTitle}=await import('../src/ui/title-office.ts');
  const office=()=>titleOffice(host.owner,()=>residentDeeds(owner,s));
  const desk=office();
  const choose=desk.querySelector('select');
  choose.value='pantry';choose.onchange();
  desk.button('Track this title').click();
  const summary=()=>office().querySelector('summary').children[0]?.textContent;
  assert.match(summary(),/Duke of Radishes.*0.3/);
  owner='other';assert.equal(summary(),undefined);
  owner='ada';s.garden.harvested.radish=3;
  assert.match(summary(),/marigold/);
  s.garden.harvested.marigold=1;
  assert.match(summary(),/Ready to wear/);
  assert.equal(selectedTitle(owner,residentDeeds(owner,s)),undefined);
  office().button('Stop tracking').click();
  assert.equal(summary(),undefined);
  s.garden.harvested.radish=s.garden.harvested.marigold=0;
  let changed=0;
  const trial=()=>mouseHearing(host.owner,host.read,()=>changed++).querySelector('section');
  assert.equal(trial().button('Ask for rent').disabled,true);
  s.stats.planterPlacedAfterCraft=true;
  trial().button('Ask for rent').click();
  assert.equal(trial().button('Put it in writing').disabled,true);
  s.garden.harvested.radish=1;
  trial().button('Put it in writing').click();
  s.cafe.totalServes=1;
  const stale=trial();
  trial().button('Demand a ruling').click();
  stale.button('Settle over lunch').click();
  assert.equal(changed,3);
  assert.equal(residentDeeds(owner,s).at(-1).name,'Tenant of the Year');
  assert.equal(residentDeeds('other',s).some(d=>d.id.startsWith('hearing-')),false);
  trial().button('Reconsider').click();
  trial().button('Settle over lunch').click();
  assert.equal(residentDeeds(owner,s).at(-1).name,'Toll Collector');
 }finally{
  hooks.deregister();
  for(const [key,old] of previous)if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key];
 }
});
