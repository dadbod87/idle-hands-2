import {HoneyMoths} from './HoneyMoths.ts';
import type Phaser from 'phaser';
import {drawPatch,drawJar,drawFruitPost} from '../art/hollow-fruit.ts';
import {batches,fruitAt,patches,type pantry} from '../game/hollow-preserves.ts';
import {TILE,type Point} from '../game/world.ts';

type Stock=ReturnType<typeof pantry>;
export class PreserveDisplay{
 private visitors:HoneyMoths;
 private shelf?:Phaser.GameObjects.Graphics;
 private bees:Phaser.GameObjects.Graphics[]=[];
 private posts:Phaser.GameObjects.Image[]=[];
 private last=-1;
 private images:Phaser.GameObjects.Image[]=[];
 constructor(scene:Phaser.Scene,workshop:boolean){
  this.visitors=new HoneyMoths(scene,workshop);
  if(workshop){
   const shelf=scene.add.graphics().setDepth(91).setPosition(128,90);
   shelf.fillStyle(0x251e26,.36).fillRoundedRect(-34,3,71,7,2);
   shelf.fillStyle(0x302a2a).fillRoundedRect(-35,-2,70,7,2);
   shelf.fillStyle(0xaf6940).fillRect(-33,0,66,3);
   shelf.fillStyle(0xffd182).fillRect(-33,-1,66,1);
   for(const x of [-29,29])shelf.fillStyle(0x332931).fillRect(x,4,5,5);
   this.shelf=shelf;
   for(const [i,id] of (['berry','plum','both'] as const).entries()){
    const key='preserve-'+id;
    if(!scene.textures.exists(key)){
     const t=scene.textures.createCanvas(key,48,48);
     if(!t)continue;
     drawJar(t.context,24,45,batches[id].color);t.refresh();
    }
    this.images.push(scene.add.image(109+i*19,80,key).setScale(.46).setDepth(92).setVisible(false));
   }
  }else for(const patch of patches){
   const id=fruitAt(patch);
   for(const ripe of [true,false]){
    const key=id+(ripe?'-fruit':'-flower');
    if(scene.textures.exists(key))continue;
    const t=scene.textures.createCanvas(key,156,128);
    if(!t)continue;
    drawPatch(t.context,id,ripe);t.refresh();
   }
   const sign=id+'-fingerpost';
   if(!scene.textures.exists(sign)){
    const t=scene.textures.createCanvas(sign,64,54);
    if(t){drawFruitPost(t.context,id);t.refresh();}
   }
   this.posts.push(scene.add.image(416+(id==='berry'?-108:108),562,sign).setDepth(511));
   const x=(patch.point.x+.5)*TILE+(id==='plum'?31:-32);
   const y=(patch.point.y+.5)*TILE-3;
   const bee=scene.add.graphics().setDepth(y-1);
   bee.fillStyle(0x283238,.9).fillEllipse(0,0,14,9);
   bee.fillStyle(0xffc64e).fillEllipse(0,0,11,6);
   bee.fillStyle(0x27312d).fillRect(-2,-3,2.5,6).fillCircle(4,0,2.5);
   bee.fillStyle(0xfff7cc,.88).fillEllipse(-3,-5,7,6).fillEllipse(1,-6,5,6);
   this.bees.push(bee.setVisible(false).setPosition(x,y-40));
   this.images.push(scene.add.image(x,y,id+'-fruit').setOrigin(.5,110/128).setDepth(y-2));
  }
 }
 update(stock:Stock,workshop:boolean){
  this.visitors.set(stock);
  if(workshop){
   this.shelf?.setVisible(stock.rank>0);
   const show=[stock.jam,stock.butter,stock.blend];
   this.images.forEach((jar,i)=>jar.setVisible(!!show[i]));
  }else this.images.forEach((plant,i)=>{
   const id=fruitAt(patches[i]!);
   this.posts[i]!.setVisible(!stock[id]);
   this.bees[i]!.setVisible(stock[id]);
   this.last=-1;
   plant.setTexture(id+(stock[id]?'-flower':'-fruit'));
  });
 }
 visit(ms:number,animate:boolean){
  this.visitors.fly(ms,animate);
  if(!this.bees.length)return;
  const frame=animate?Math.floor(ms/75):0;
  if(frame===this.last)return;
  this.last=frame;
  for(let i=0;i<this.bees.length;i++){
   const bee=this.bees[i]!;
   if(!bee.visible)continue;
   const plant=this.images[i]!,a=frame*.064+i*1.74;
   bee.setPosition(plant.x+Math.sin(a)*35,plant.y-(i?80:44)+Math.sin(a*2)*11+Math.cos(a*4)*4)
    .setScale(Math.cos(a)>0?1:-1,1);
  }
 }
 atWick(p:Point){return this.visitors.atWick(p.x,p.y);}
 hit(p:Point){
  const guide=this.visitors.guide(p.x,p.y);
  if(guide>=0)return patches[guide];
  const post=this.posts.findIndex(sign=>sign.visible&&Math.abs(p.x-sign.x)<=28&&Math.abs(p.y-sign.y)<=22);
  if(post>=0)return patches[post];
  const index=this.images.findIndex((plant,i)=>Math.abs(p.x-plant.x)<52&&p.y<=plant.y+1&&p.y>=plant.y-(i?96:58));
  return patches[index];
 }
}
