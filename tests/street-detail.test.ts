import {test} from 'node:test';
import assert from 'node:assert/strict';
import {streetDetail,streetInView} from '../src/phaser/StreetDetail.ts';
import {drawTownRoads} from '../src/phaser/TownRoads.ts';
import type Phaser from 'phaser';

test('road detail retains whole marks straddling a seam in either direction',()=>{
 for(const x of [-18,0,511,512,530]){
  assert(streetInView(0,0,{left:x,right:x,top:x,bottom:x}));
 }
 for(const x of [-19,531]){
  assert(!streetInView(0,0,{left:x,right:x,top:0,bottom:100}));
  assert(!streetInView(0,0,{top:x,bottom:x,left:0,right:100}));
 }
});

test('nearby graphics respect native visibility and a camera jump uses the new bounds immediately',()=>{
 const scene={add:{graphics:()=>({setDepth(){return this},willRender(camera:{enabled:boolean}){return camera.enabled}})}};
 const ink=streetDetail(scene as unknown as Phaser.Scene,-990);
 const a=ink(0,0),b=ink(1024,40);
 assert.equal(a,ink(510,409));assert.notEqual(a,b);
 const camera=(x:number,enabled=true)=>({worldView:{left:x,right:x+390,top:0,bottom:844},enabled}) as unknown as Phaser.Cameras.Scene2D.Camera;
 assert(a.willRender(camera(0)));assert(!a.willRender(camera(0,false)));
 assert(!a.willRender(camera(1010)));assert(b.willRender(camera(1010)));assert(!b.willRender(camera(0)));
});

test('partitioning retains all brush commands in both market seal states',()=>{
 const paint=(seal:boolean,split:boolean)=>{
  const calls:unknown[]=[];
  const ink=()=>new Proxy({} as Phaser.GameObjects.Graphics,{get:(target,key,brush)=>(...args:unknown[])=>{
   calls.push([key,...args]);return brush;
  }});
  const ground=ink(),detail=ink();
  drawTownRoads(ground,seal,split?()=>detail:undefined);
  return calls;
 };
 for(const seal of [true,false]){
  const original=paint(seal,false);
  assert(original.length>6000);assert.deepEqual(paint(seal,true),original);
 }
});

import {townWaterLayers} from '../src/phaser/TownWater.ts';
import {COMMONS_PONDS} from '../src/game/town-expansion.ts';
import {TILE} from '../src/game/world.ts';
test('each shore paints once at the first visible camera, survives reversals and respects native visibility',()=>{
 const layers:Array<{calls:number;willRender:(camera:unknown)=>boolean}>=[];
 const scene={add:{graphics(){
  const ink=new Proxy({calls:0,setDepth(){return this},willRender(camera:{enabled:boolean}){return camera.enabled}},{
   get(target,key,receiver){
    if(key in target)return Reflect.get(target,key,receiver);
    return ()=>{target.calls++;return receiver;};
   }
  });
  layers.push(ink);return ink;
 }}};
 townWaterLayers(scene as unknown as Phaser.Scene,4096,-990);
 assert.equal(layers.length,1+COMMONS_PONDS.length);
 const draw=(left:number,top:number,enabled=true)=>layers.map(layer=>layer.willRender({enabled,
   worldView:{left,top,right:left+390,bottom:top+600}}));
 assert.deepEqual(draw(620,520),[false,false,false]);
 assert.deepEqual(draw(230,128,false),[false,false,false]);
 assert(layers.every(g=>g.calls===0));
 assert.deepEqual(draw(230,128),[true,false,false]);
 const river=layers[0].calls;
 assert(river>0);
 for(const [i,[x,y,w,h]]of COMMONS_PONDS.entries()){
  const ink=layers[i+1];
  assert.equal(ink.calls,0);
  assert(draw(x*TILE,y*TILE)[i+1]);
  const count=ink.calls;
  assert(count>0);
  assert(draw((x+w)*TILE+16,(y+h)*TILE+16)[i+1]);
  assert(!draw((x+w)*TILE+100,(y+h)*TILE+100)[i+1]);
  assert(draw(x*TILE,y*TILE)[i+1]);
  assert.equal(ink.calls,count);
 }
 assert(draw(0,400)[0]);
 assert.equal(layers[0].calls,river);
});

import {brushContour,commonsEdgeMarks} from '../src/art/commons-life.ts';
test('a tile of overlap covers every painted bank and roadside contour, including across cell seams',()=>{
 const marks=commonsEdgeMarks();
 assert(marks.some(p=>p.kind==='bank')&&marks.some(p=>p.kind==='verge'));
 for(const [i,p] of marks.entries()){
  const x=p.x*TILE,y=p.y*TILE;
  for(const point of brushContour(x,y,p.rx*TILE,p.ry*TILE,i)){
   assert(Math.abs(point.x-x)<TILE&&Math.abs(point.y-y)<TILE);
  }
 }
});

import {boundInk} from '../src/phaser/StreetDetail.ts';
test('plate bounds slide with the current sign, include the tip and honor native visibility',()=>{
 const plate={x:0,y:20,willRender(camera:{enabled:boolean}){return camera.enabled}};
 boundInk(plate as unknown as Phaser.GameObjects.Graphics,-55,-16,55,21);
 const view={enabled:true,worldView:{left:56,right:320,top:41,bottom:230}};
 const render=()=>plate.willRender(view);
 assert(!render());
 plate.x=1;
 assert(render());
 plate.y--;
 assert(!render());
 plate.y++;
 view.enabled=false;
 assert(!render());
 view.enabled=true;
 plate.x=376;
 assert(!render());
 plate.x=0;view.worldView.left=0;
 assert(render());
});

test('every curve and road edge lies within the bounds of its indivisible drawing',()=>{
 let count=0;
 const base=new Proxy({} as Phaser.GameObjects.Graphics,{get:(_t,_k,self)=>()=>self});
 drawTownRoads(base,true,()=>base,(l,t,r,b,paint)=>{
  count++;
  let radius=0;
  const cover=(x:number,y:number,d:number)=>{
   assert.ok(l<x-d&&r>x+d&&t<y-d&&b>y+d,[l,t,r,b,x,y,d].join(','));
  };
  const layer={
   fillStyle(){return this;},
   lineStyle(w:number){radius=w/2;return this;},
   fillRoundedRect(x:number,y:number,w:number,h:number){cover(x,y,0);cover(x+w,y+h,0);return this;},
   fillCircle(x:number,y:number,d:number){cover(x,y,d);return this;},
   lineBetween(x:number,y:number,u:number,v:number){cover(x,y,radius);cover(u,v,radius);return this;},
  };
  paint(layer as unknown as Phaser.GameObjects.Graphics);
 });
 assert(count>12);
});
