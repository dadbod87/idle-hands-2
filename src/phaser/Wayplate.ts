import type Phaser from 'phaser';

/** Fixed world signs. Moving labels and hideable prompts keep a single text object. */
export function wayplate(scene:Phaser.Scene,x:number,y:number,title:string,route=false){
  const text=scene.add.text(x,y,title,{
    fontFamily:'Georgia,serif',fontStyle:'bold',fontSize:13,
    color:route?'#382914':'#fff3d1',padding:{x:8,y:4}
  }).setOrigin(route?0:.5,.5).setDepth(y);
  const w=text.width,h=text.height,left=-w/2,top=-h/2;
  const plate=scene.add.graphics().setPosition(x+(route?w/2:0),y).setDepth(y-.01);
  plate.fillStyle(0x182e29,.24).fillRoundedRect(left+1,top+3,w,h,4);
  plate.fillStyle(route?0xffda89:0x183c34).fillRoundedRect(left,top,w,h,4);
  plate.lineStyle(1,0x78582f,.9).strokeRoundedRect(left,top,w,h,4);
  plate.lineStyle(1,0xffebbc,.35).lineBetween(left+4,top+1,w/2-4,top+1);
  plate.beginPath().moveTo(0,h/2-4).lineTo(5,h/2+1).lineTo(0,h/2+6).lineTo(-5,h/2+1).closePath();
  plate.fillStyle(0xffdd92).fillPath().lineStyle(1,0x77582d).strokePath();
  return text;
}
