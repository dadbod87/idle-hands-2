import assert from 'node:assert/strict';
import {test} from 'node:test';
import {neighborMarkers,residentLabels} from '../src/art/resident-labels.ts';
import {companyArrival} from '../server/company.ts';

const camera={left:0,top:0,right:1200,bottom:1100};
const party=Array.from({length:10},(_,i)=>{
 const id='crew-bea-'+(i+1),{position}=companyArrival(id);
 return {id,x:(position.x+.5)*32,y:(position.y+.5)*32,width:68,height:20,wave:false};
});
test('nine arriving names fit around ten faces and stay stable under roster reorder',()=>{
 const others=party.slice(1);
 const labels=residentLabels(camera,party[0],others,[]);
 assert.equal(labels.size,9);
 assert.deepEqual(labels,residentLabels(camera,party[0],others.reverse(),[]));
 for(const [id,p] of labels){
  for(const feet of party)assert.ok(Math.abs(feet.x-p.x)>=52||p.y<feet.y-57||p.y-20>feet.y+4);
  for(const [other,b] of labels)if(other!==id)assert.ok(Math.abs(b.x-p.x)>=68||Math.abs(b.y-p.y)>=20);
 }
});
test('crowded names yield to waves, speech and camera edges',()=>{
 const group=party.map((a,i)=>({...a,x:13,y:135,wave:i===7}));
 const bounds={top:0,left:0,right:280,bottom:180};
 const results=residentLabels(bounds,party[0],group,[{left:0,right:80,top:150,bottom:179}]);
 assert.ok(results.size<group.length);
 assert.deepEqual(results.get(group[7].id),{x:39,y:72});
 assert.equal(residentLabels(bounds,party[0],[{...group[0],x:-2}],[]).size,0);
});
test('the caretaker yields to the local gold tag without obscuring the player',()=>{
 const local={x:500,y:400};
 const names=[
  {id:'town:caretaker',x:548,y:416,width:128,height:18,wave:false,priority:-1},
  {id:'self',...local,width:32,height:20,wave:false,priority:2},
 ];
 const layout=residentLabels(camera,local,names,[]);
 assert.deepEqual(layout.get('self'),{x:500,y:337});
 const worker=layout.get('town:caretaker')!;
 assert.ok(worker.y>420||worker.y<317);
});
test('edge markers group nearby arrivals, point toward them and disappear on screen or at a distance',()=>{
 const view={top:0,left:0,right:300,bottom:400};
 const peers=[{x:350,y:180},{x:370,y:193},{x:-50,y:120},{x:45,y:60},{x:620,y:55}];
 assert.deepEqual(neighborMarkers(view,peers),[
  {x:282,y:154,dx:1,dy:0,count:2},
  {x:18,y:94,dx:-1,dy:0,count:1}
 ]);
 assert.equal(neighborMarkers(view,[{x:100,y:-35}])[0].dy,-1);
});
test('an offscreen neighbor never covers a visible neighbor at the edge',()=>{
 const view={top:0,left:0,right:300,bottom:400};
 const edge={x:120,y:-50};
 assert.equal(neighborMarkers(view,[edge,{x:120,y:42}]).length,0);
 assert.equal(neighborMarkers(view,[edge,{x:170,y:42}]).length,1);
});

test('a wizard hat reserves space above the usual hairline',()=>{
 const wizard={...party[1],clearance:80};
 const label=residentLabels(camera,party[0],[wizard],[]).get(wizard.id)!;
 assert.ok(label.y<=wizard.y-83);
});
