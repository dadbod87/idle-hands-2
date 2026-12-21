import type Phaser from 'phaser';

// One shared, feathered footprint for all grounded residents. The contact
// stays at their soles while the softer cast trails toward the tree shadows.
export function footShade(scene:Phaser.Scene,indoor:boolean){
 const key='resident-foot-shade';
 if(!scene.textures.exists(key)){
  const texture=scene.textures.createCanvas(key,144,48);
  if(!texture)return;
  const c=texture.context;
  c.scale(2,2);
  function pool(x:number,y:number,w:number,h:number,a:number,rotation:number){
   c.save();c.translate(x,y);c.rotate(rotation);c.scale(w,h);
   const wash=c.createRadialGradient(0,0,.05,0,0,1);
   wash.addColorStop(0,'rgba(19,34,37,'+a+')');
   wash.addColorStop(.58,'rgba(25,39,41,'+a*.75+')');
   wash.addColorStop(1,'rgba(25,39,41,0)');
   c.fillStyle=wash;c.fillRect(-1,-1,2,2);c.restore();
  }
  pool(37,12.5,30,8,.21,.07);
  pool(24,11,18,5,.31,0);
  texture.refresh();
 }
 const shade=scene.add.image(0,0,key).setOrigin(1/3,.5).setDisplaySize(72,24);
 if(indoor)shade.setScale(.35,.41).setAlpha(.68);
 return shade;
}
