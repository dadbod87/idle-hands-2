import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {homeExteriorForPlot,HOUSING_ASSETS} from '../src/art/residential.ts';
import type {ExteriorArt} from '../src/art/residential.ts';
import type Phaser from 'phaser';

test('street finishes keep all twelve facades at their original sizes and reuse textures',async({page},info)=>{
 const plans=[
  ...([1,2] as const).flatMap(level=>['1','2','3'].map(id=>homeExteriorForPlot(id,level))),
  ...HOUSING_ASSETS.map(a=>homeExteriorForPlot('1',a.id.endsWith('-1')?1:2,a.id.slice(8)))
 ];
 expect(new Set(plans.map(p=>p.id)).size).toBe(12);
 await page.setViewportSize({width:1540,height:1350});
 await page.goto('/art/housing/catalog.json');
 await page.setContent('<body style="margin:0;background:#aabb8e"></body>');
 await page.addScriptTag({path:'node_modules/phaser/dist/phaser.min.js'});
 // Exercise the same painter as WorldScene with the locally installed Phaser.
 const painter=stripTypeScriptTypes(readFileSync('src/phaser/HouseFront.ts','utf8'));
 await page.addScriptTag({content:painter.replaceAll('export function','function')});
 const result=await page.evaluate((plans)=>new Promise(resolve=>{
  const {Phaser:P,finishHouse}=window as unknown as {
   Phaser:typeof Phaser; finishHouse:(scene:Phaser.Scene,meta:ExteriorArt)=>void
  };
  new P.Game({type:P.AUTO,audio:{noAudio:true},width:1540,height:1350,backgroundColor:'#aabb8e',scene:{
   preload(this:Phaser.Scene){
    for(const m of plans){
     const file=m.id.startsWith('housing-')?'housing/'+m.id.slice(8):
      m.id.startsWith('residential-')?'residential/'+m.id:'homes/'+m.id;
     this.load.svg(m.id,'/art/'+file+'.svg');
    }
   },
   create(this:Phaser.Scene){
    const values=[];
    for(const [i,m] of plans.entries()){
     const x=130+i%6*256,y=i<6?285:953;
     this.add.image(x,y,m.id).setOrigin(.5,m.foot.y/m.height);
     finishHouse(this,m);
     const texture=this.textures.get(m.id);
     finishHouse(this,m);
     const image=this.add.image(x,y+(i<6?295:360),m.id).setOrigin(.5,m.foot.y/m.height);
     values.push([image.texture.key,image.width,image.height,image.texture===texture,
      texture.getSourceImage() instanceof HTMLCanvasElement]);
    }
    for(const [y,title] of [[0,'Original homes · Before'],[302,'Original homes · After'],
     [602,'Building plans · Before'],[970,'Building plans · After']] as const){
     this.add.rectangle(0,y,1540,33,0x193d37).setOrigin(0);
     this.add.text(20,y+6,title,{fontFamily:'Georgia',fontSize:18,color:'#ffedc0'});
    }
    this.time.delayedCall(250,()=>resolve(values));
   }
  }});
 }),plans);
 expect(result).toEqual(plans.map(m=>[m.id,m.width,m.height,true,true]));
 await page.screenshot({path:info.outputPath('street-finishes.png')});
});
