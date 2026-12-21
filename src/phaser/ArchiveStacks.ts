import type Phaser from 'phaser';

type Ink=Phaser.GameObjects.Graphics;

// The town saved every receipt. Unfortunately it also saved the water.
// Outside the playable plates, a retaining wall drops into a second stack.
export function archiveStacks(g:Ink,east:number,south:number,width:number,height:number){
 const x=east+8,y=south+8,top=south-height;
 const black=0x132325;
 g.fillStyle(black).fillRect(x,top,104,height+86).fillRect(east-width,y,width+10,78);
 for(let i=0;i<height/32;i++){
  const v=top+32*i;
  g.fillStyle(0x354444).fillRoundedRect(x,v,32,30,3);
  g.fillStyle(0x627065,.65).fillRect(x,v,4,29).fillRect(x,v,30,2);
 }
 for(let u=east-width;u<east;u+=32){
  g.fillStyle(0x374948).fillRoundedRect(u,y,30,46,3);
  g.fillStyle(0x5a6a5c).fillRect(u,y,30,5).fillRect(u,y,3,40);
  g.fillStyle(0x142625,.55).fillRect(u,y+24,31,22);
 }
 // Deep shelves. Gaps and pale spine labels break up the rows.
 const cloth=[0x7c4335,0x3a6964,0x876646,0x4c4a56,0x965941];
 for(let i=0;i<7;i++){
  const v=top+14+i*46;
  g.fillStyle(0x271f1e).fillRect(x+35,v,62,45);
  for(let k=0;k<6;k++){
   if((k+i*2)%7===1)continue;
   const u=x+39+k*9,h=19+((k*7+i*5)%15);
   g.fillStyle(cloth[(i*3+k)%5]).fillRoundedRect(u,v+36-h,8,h,1);
   g.fillStyle(0xdebe82,.55).fillRect(u+1,v+39-h,6,2).fillRect(u+2,v+29,4,4);
   g.fillStyle(0x0e191b,.3).fillRect(u+6,v+36-h,2,h);
  }
  g.fillStyle(0x694632).fillRect(x+32,v+36,68,7);
  g.fillStyle(0xaa8756).fillRect(x+32,v+36,68,2);
 }
 for(const [w,tone] of [[20,black],[15,0x6a4532],[11,0xa66c43],[4,0xd2a364]]){
  const d=w===4?-3:0;
  g.lineStyle(w,tone).beginPath().moveTo(x+15+d,top).lineTo(x+15+d,y+11+d)
   .lineTo(x+5+d,y+21+d).lineTo(east-width,y+21+d).strokePath();
 }
 for(let v=top+14;v<south;v+=64){
  g.fillStyle(black).fillRect(x+2,v,26,12);
  g.fillStyle(0x966d42).fillRect(x+4,v+1,22,8);
  g.fillStyle(0xe0bb79).fillRect(x+5,v+1,17,2);
 }
 for(let i=0;i<4;i++){
  g.fillStyle(0x245154,.6-i*.1).fillRect(east-width,y+39+i*12,width+111,12);
  for(let j=0;j<9;j++){
   const u=east-width+((j*59+29*i)%width);
   g.fillStyle(0x8fc3ad,.25).fillEllipse(u,y+45+12*i,12+j%4*4,2);
  }
 }
 for(const [r,tone] of [[25,black],[22,0xae7846],[19,0xe3bc77],[17,0x393633],[15,0xd2bf8f]]){
  g.fillStyle(tone).fillCircle(x+17,top+172,r);
 }
 for(let i=-3;i<=3;i++){
  const a=i*.65;
  g.lineStyle(2,i>1?0x8f392e:0x514433).lineBetween(x+17+Math.sin(a)*11,top+172-Math.cos(a)*11,
    x+17+Math.sin(a)*14,top+172-Math.cos(a)*14);
 }
}
