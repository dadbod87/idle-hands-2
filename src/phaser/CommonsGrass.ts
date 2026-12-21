import type Phaser from 'phaser';

/** Reuse small meadow tiles beyond the original square. No per-frame brushwork. */
const size=512;
export function prepareGrass(scene:Phaser.Scene,index:0|1){
  const key='commons-grass-'+index;
  if(scene.textures.exists(key))return true;
  const texture=scene.textures.createCanvas(key,size,size);
  if(!texture)return;
  const c=texture.context;
  let state=7163+index*271;
  const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  for(let i=0;i<26;i++){
   const radius=24+rand()*63,x=radius+rand()*(size-2*radius),y=radius+rand()*(size-2*radius);
   const glow=c.createRadialGradient(x,y,0,x,y,radius);
   glow.addColorStop(0,i%3?'#41684443':'#f6e99859');glow.addColorStop(1,i%3?'#41684400':'#f6e99800');
   c.fillStyle=glow;c.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  for(let i=0;i<61;i++){
   const x=17+rand()*(size-34),y=16+rand()*(size-32);
   c.fillStyle='#304b3e38';c.beginPath();c.ellipse(x+2,y+1,7,2,0,0,Math.PI*2);c.fill();
   for(let j=-1;j<=1;j++){
    const a=x+2*j,b=a+5*j+rand()*3,h=y-3-rand()*6;
    c.fillStyle=['#55795b99','#648756aa','#87954fcc'][j+1];
    c.beginPath();c.moveTo(a-2,y);c.lineTo(b,h);c.lineTo(a+1,y);c.fill();
   }
   if(i%5===0){
    for(let j=-1;j<=1;j++){
     const u=x+5*j,v=y-5-rand()*4;
     c.fillStyle=i%2?'#ffefc8':'#dc8460';c.beginPath();c.arc(u,v,2.4,0,Math.PI*2);c.fill();
     c.fillStyle='#8a5c34';c.fillRect(u-1,v-1,2,2);
    }
   }
  }
  texture.refresh();
  return true;
}

export function commonsGrass(scene:Phaser.Scene,width:number,height:number){
 if(!prepareGrass(scene,0)||!prepareGrass(scene,1))return;
 for(let y=0;y<height;y+=size)for(let x=0;x<width;x+=size){
  if(x<1536&&y<1536)continue;
  const col=x/size,row=y/size;
  scene.add.image(x,y,'commons-grass-'+((col+row)%2)).setOrigin(0).setDepth(-1099)
   .setFlipX((col+row*2)%3===0);
 }
}
