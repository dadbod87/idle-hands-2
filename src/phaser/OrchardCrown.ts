import type Phaser from 'phaser';
import {oval} from '../art/inkwood-verge.ts';

const ripe='variety-tree-fruit-canopy';
export const blossom='orchard-blossom';

// One extra 2x crown, shared by all picked trees. Use the nine fruit
// positions from tools/create-grove.py without modifying the source texture.
export function showCrown(image:Phaser.GameObjects.Image,picked:boolean){
 const key=picked?blossom:ripe;
 if(image.texture.key===key)return;
 const textures=image.scene.textures;
 if(picked&&!textures.exists(key)){
  if(!textures.exists(ripe))return;
  const source=textures.get(ripe).getSourceImage() as HTMLImageElement;
  const t=textures.createCanvas(key,source.width,source.height);
  if(!t)return;
  const c=t.context;
  c.drawImage(source,0,0);
  c.save();c.scale(source.width/112,source.height/104);
  for(const [i,[x,y]] of [[19,45],[36,60],[45,29],[63,48],[81,33],[83,62],[34,34],[55,63],[68,23]].entries()){
   oval(c,x,y+1,7.4,6.6,'#315540');
   oval(c,x,y-1,6.7,5.6,i%2?'#4d7945':'#658948');
   oval(c,x-2,y-3,3,1.6,'#93ab58');
   if(i%3===0)continue;
   for(let k=0;k<5;k++){
    const a=k*2*Math.PI/5;
    oval(c,x+Math.sin(a)*2.5,y+Math.cos(a)*2.3,2,1.9,k<2?'#f1aa92':'#ffe6c2');
   }
   oval(c,x,y,1.6,1.5,'#b96536');
   oval(c,x-.35,y-.45,1,1,'#ffe290');
  }
  c.restore();t.refresh();
 }
 image.setTexture(key);
}
