import type Phaser from 'phaser';

// Cast iron over the sumps. One static drawing, well below the navigation
// stripe and attack shapes. No glowing paths, closed rings or solid props.
export function collectorFloor(g:Phaser.GameObjects.Graphics,x:number,y:number,w:number,h:number){
 const ink=0x243537;
 g.fillStyle(ink).fillRect(x,y,w,h);
 const tones=[0x5d6862,0x666e67,0x6d7267,0x626d67,0x596862];
 for(let row=0;row*64<h;row++){
  const top=y+row*64,height=Math.min(64,y+h-top);
  let column=0;
  for(let left=x;left<x+w;column++){
   const width=Math.min(column===0&&row%2?32:64,x+w-left);
   const seed=(row*17+column*7+row*column*3)%31;
   g.fillStyle(tones[seed%tones.length]).fillRoundedRect(left+1,top+1,width-2,height-2,3);
   g.fillStyle(0xbcc2a2,.52).fillRect(left+3,top+2,width-6,2).fillRect(left+2,top+4,1,height-9);
   g.fillStyle(0x293837,.48).fillRect(left+3,top+height-5,width-6,3).fillRect(left+width-4,top+4,2,height-8);
   // Recessed bolts and scratches. Spare the center of most plates.
   for(const [a,b] of [[left+7,top+7],[left+width-8,top+height-9]]){
    g.fillStyle(ink,.72).fillCircle(a,b,3);
    g.fillStyle(0xb8ae85,.92).fillCircle(a-.5,b-.7,1.7);
   }
   if(width===64&&height===64&&seed%4===0){
    const a=left+10,b=top+18;
    g.fillStyle(0xb1ac8b,.54).fillRoundedRect(a,b+2,44,26,3);
    g.fillStyle(0x243c3b).fillRoundedRect(a,b,44,26,3);
    for(let i=0;i<7;i++){
     g.fillStyle(0x52625d).fillRect(a+3+i*6,b+1,4,24);
     g.fillStyle(0xaab096,.57).fillRect(a+3+i*6,b+2,1,21);
    }
   }else if(seed%3===1){
    const a=left+width*.45,b=top+height*.45;
    g.lineStyle(1,0xd3cda4,.35).lineBetween(a-4,b+4,a+6,b-3).lineBetween(a+1,b+5,a+4,b+3);
   }
   left+=width;
  }
 }
 // A tarnished copper surround, lit by three pairs of recessed furnace slots.
 for(const edge of [8,18,32,52]){
  g.fillStyle(0x10282b,.1).fillRect(x,y,w,edge).fillRect(x,y+h-edge,w,edge)
   .fillRect(x,y,edge,h).fillRect(x+w-edge,y,edge,h);
 }
 for(const side of [0,1]){
  const b=y+side*(h-18);
  g.fillStyle(0x16282a).fillRect(x,b,w,18);
  g.fillStyle(0x8a5439).fillRect(x,b+3,w,10);
  g.fillStyle(0xe1aa68).fillRect(x,b+4,w,2);
  g.fillStyle(0x593b30).fillRect(x,b+11,w,2);
  for(let u=x+22;u<x+w;u+=64){
   g.fillStyle(ink).fillRect(u-2,b,11,16);
   g.fillStyle(0xa68d62).fillRect(u,b+1,6,12);
  }
  for(const fraction of [.2,.5,.8]){
   const a=x+w*fraction;
   for(let i=0;i<8;i++)g.fillStyle(0xffbd58,.047).fillEllipse(a,b+9+(side?-1:1)*47,228-i*22,94-i*9);
   g.fillStyle(0x352b27).fillRoundedRect(a-26,b-1,52,20,4);
   g.fillStyle(0xeb9644).fillRect(a-22,b+3,44,11);
   g.fillStyle(0xffeb9a).fillRect(a-21,b+6,42,6);
   for(const dx of [-15,-5,5,15])g.fillStyle(ink).fillRect(a+dx,b,3,17);
  }
 }
 // Warm reflected light breaks up the cold central metal without suggesting a target.
 for(let i=0;i<8;i++)g.fillStyle(0xffc885,.036).fillEllipse(x+w*.49,y+h*.49,w*.97-i*53,h*.89-i*40);
}
