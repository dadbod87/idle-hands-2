import type Phaser from 'phaser';

// Room props share the work bench's walnut edges and brass corner plates.
// Keep the existing artwork aperture, walking targets and actor sorting.
export function printEasel(scene:Phaser.Scene){
 const g=scene.add.graphics();
 g.fillStyle(0x3b2b22,.28).fillEllipse(3,46,95,15)
  .fillStyle(0x352822,.36).fillEllipse(0,46,77,9);
 for(const side of [-1,1]){
  const x=side*28,foot=side*36;
  g.lineStyle(8,0x362f27).lineBetween(x,27,foot,48)
   .lineStyle(5,0x965332).lineBetween(x,27,foot,48)
   .lineStyle(1.4,0xe5ac64).lineBetween(x-1,29,foot-1,46)
   .fillStyle(0x41362e).fillRoundedRect(foot-5,45,10,6,2);
 }
 g.fillStyle(0x3b3029).fillRoundedRect(-45,-38,90,78,3)
  .fillStyle(0x814730).fillRoundedRect(-43,-36,86,73,2)
  .lineStyle(2,0xd69758).strokeRect(-42,-35,84,69)
  .fillStyle(0x4f3226).fillRect(-39,-32,78,64)
  .fillStyle(0xf5e5bd).fillRect(-36,-29,72,58)
  .lineStyle(1,0xbb884c).strokeRect(-33,-27,66,54);
 for(const x of [-43,43])for(const y of [-36,36]){
  const dx=-Math.sign(x),dy=-Math.sign(y);
  g.fillStyle(0xe7ac54).fillTriangle(x,y,x+dx*12,y,x,y+dy*12)
   .fillStyle(0x754733).fillCircle(x+dx*3,y+dy*3,1.5);
 }
 g.lineStyle(2,0x392d26).fillStyle(0xac7045)
  .fillRoundedRect(-47,33,94,7,2).strokeRoundedRect(-47,33,94,7,2)
  .lineStyle(1.3,0xffd887).lineBetween(-44,35,44,35)
  .fillStyle(0x62452e).fillRoundedRect(-12,31,24,10,2)
  .fillStyle(0xe9b451).fillRoundedRect(-10,33,20,6,1);
 return g;
}

export function exitRunner(scene:Phaser.Scene,x:number,y:number){
 const g=scene.add.graphics().setPosition(x,y).setDepth(0);
 g.fillStyle(0x402d23,.26).fillRoundedRect(-50,-29,104,68,6);
 for(const side of [-1,1])for(let i=-24;i<=24;i+=5)
  g.lineStyle(2,0xe0bd87).lineBetween(46*side,i,(53+(i%3))*side,i+1);
 g.fillStyle(0x303a34).fillRoundedRect(-49,-32,98,64,4)
  .fillStyle(0x27584f).fillRoundedRect(-47,-30,94,60,3)
  .lineStyle(2,0xe7b96d).strokeRect(-43,-26,86,52)
  .lineStyle(1,0xa98757).strokeRect(-39,-22,78,44);
 for(const side of [-1,1]){
  for(const dx of [-31,-16,0,16,31]){
   const yy=side*21;
   g.fillStyle(0xeabd77).fillTriangle(dx-5,yy,dx,yy-4,dx+5,yy)
    .fillTriangle(dx-5,yy,dx,yy+4,dx+5,yy);
  }
 }
}

// Draw only on a finish change. The opening and the feet never move.
export function finishEasel(g:Phaser.GameObjects.Graphics,id:import('../game/print-frame.ts').Frame){
 g.clear();
 if(id==='walnut')return;
 const [edge,face,shine]={
  briar:[0x173b33,0x35634b,0xb4d87c],
  midnight:[0x252440,0x404570,0xa2d9e4],
  post:[0x182f40,0x27737b,0xfff2ce],
  guild:[0x643722,0xb76727,0xffdc6a],
 }[id];
 g.lineStyle(9,edge).strokeRect(-40,-33,80,66);
 g.lineStyle(6,face).strokeRect(-40,-33,80,66);
 g.lineStyle(1.5,shine).lineBetween(-42,32,-42,-35).lineBetween(-42,-35,42,-35);
 g.lineStyle(1.5,0xeac578).strokeRect(-35,-29,70,58);
 for(const side of [-1,1]){
  for(const h of [-1,1]){
   const x=side*40,y=h*33;
   g.fillStyle(edge).fillCircle(x,y,6);
   g.fillStyle(0xedb862).fillCircle(x,y,4);
   g.fillStyle(0xffedbb).fillCircle(x-1,y-1,1.7);
  }
  for(let i=0;i<5;i++){
   const x=side*40,y=i*10-20;
   if(id==='briar'){
    g.fillStyle(shine).fillTriangle(x-side*2,y+4,x-side*2,y-1,x+side*4,y-4);
    g.fillStyle(0xf4b664).fillCircle(x+side*2,y+2,1.6);
   }else if(id==='post'){
    g.lineStyle(3,i%2?0xda5739:shine).lineBetween(x-2,y+2,x+2,y-2);
   }else if(id==='midnight'){
    g.fillStyle(shine).fillCircle(x,y,i%2?1.4:2.5);
    if(i%2===0)g.lineStyle(1,0xfff2cb).lineBetween(x,y-4,x,y+4);
   }else{
    g.lineStyle(1.6,shine).beginPath().moveTo(x-3,y-2).lineTo(x,y-4).lineTo(x+3,y-2)
     .lineTo(x+3,y+2).lineTo(x,y+4).lineTo(x-3,y+2).closePath().strokePath();
   }
  }
 }
 g.fillStyle(edge).fillCircle(0,-36,10);
 g.fillStyle(0xf7ca72).fillCircle(0,-36,7);
 if(id==='midnight')g.fillStyle(edge).fillCircle(3,-38,6);
 else if(id==='briar')g.fillStyle(face).fillTriangle(-5,-32,-2,-39,5,-41).fillTriangle(-5,-32,2,-33,5,-41);
 else if(id==='post'){
  g.fillStyle(shine).fillRect(-8,-41,16,10);
  g.lineStyle(1.4,edge).strokeRect(-8,-41,16,10).lineBetween(-8,-41,0,-35).lineBetween(0,-35,8,-41);
  g.fillStyle(0xbf472c).fillCircle(0,-35,2.5);
 }else g.fillStyle(face).fillCircle(0,-36,4);
 g.fillStyle(0xeeb758).fillRoundedRect(-10,33,20,6,1);
}
