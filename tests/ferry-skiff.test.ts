import {test} from 'node:test';
import assert from 'node:assert/strict';
import type Phaser from 'phaser';
import {moorSkiff} from '../src/phaser/FerrySkiff.ts';

test('the moored post boat skips distant frames and settles when motion is disabled',()=>{
 let writes=0,angle=0,y=0,scale=1;
 const boat={
  setOrigin(){return this;},setScale(){return this;},setDepth(){return this;},
  setAngle(value:number){writes++;angle=value;return this;},
  setY(value:number){y=value;return this;}
 };
 const wake={
  setDepth(){return this;},setPosition(){return this;},fillStyle(){return this;},
  fillEllipse(){return this;},lineStyle(){return this;},lineBetween(){return this;},
  setScale(value:number){scale=value;return this;}
 };
 const scene={textures:{exists:()=>true},add:{graphics:()=>wake,image:()=>boat}};
 const advance=moorSkiff(scene as unknown as Phaser.Scene)!;
 const ferry={left:570,right:900,top:150,bottom:450} as Phaser.Geom.Rectangle;
 advance(800,true,{...ferry,top:550,bottom:900} as Phaser.Geom.Rectangle);
 assert.equal(writes,0);
 advance(800,true,ferry);
 assert.ok(angle>0&&angle<=1.8&&Math.abs(y-350)<=1.6&&scale>1);
 advance(805,true,ferry);
 assert.equal(writes,1);
 advance(820,false,ferry);
 assert.deepEqual([angle,y,scale],[0,350,1]);
 advance(10000,false,ferry);
 assert.equal(writes,2);
});
