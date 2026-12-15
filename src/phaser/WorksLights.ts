import type Phaser from 'phaser';

type Brush=Phaser.GameObjects.Graphics;
const iron=0x243a37,brass=0xd29b58;

// Bake these into the room drawing once. Light stays under route and threat marks.
function spill(g:Brush,x:number,y:number,w:number,h:number){
 for(let ring=12;ring>0;ring--){
  const scale=ring/12;
  g.fillStyle(0xffcc72,.025+(1-scale)*.046).fillEllipse(x,y,w*scale,h*scale);
 }
}

function lantern(g:Brush,x:number,y:number){
 g.fillStyle(iron).fillRoundedRect(x-6,y-11,12,19,3);
 g.fillStyle(brass).fillRect(x-5,y-9,10,15);
 g.fillStyle(0xffdf8b).fillRect(x-4,y-7,8,11);
 g.fillStyle(0xfff6bf).fillRect(x-2,y-6,4,8);
 g.fillStyle(iron).fillTriangle(x-8,y-9,x,y-16,x+8,y-9);
 g.fillStyle(0xf1be74).fillTriangle(x-6,y-10,x,y-14,x,y-10);
 g.fillStyle(0xffc15b,.12).fillCircle(x,y-2,15).fillCircle(x,y-2,10);
}

export function pathLight(g:Brush,x:number,y:number){
 spill(g,x,y,158,105);
 g.fillStyle(iron,.32).fillEllipse(x+5,y+3,27,9);
 g.fillStyle(iron).fillEllipse(x,y,18,8);
 g.fillStyle(brass).fillEllipse(x,y-1,14,5);
 lantern(g,x,y-8);
}

export function worksPortal(g:Brush,x:number,y:number,lift:boolean){
 g.fillStyle(iron,.33).fillEllipse(x+6,y+2,76,22);
 g.fillStyle(iron,.18).fillEllipse(x+8,y+4,88,26);
 g.fillStyle(iron).fillRoundedRect(x-25,y-53,50,57,17);
 g.fillStyle(0x81604c).fillRoundedRect(x-22,y-50,44,52,15);
 g.fillStyle(0xb99162).fillRoundedRect(x-22,y-50,42,51,15);
 g.fillStyle(iron).fillRoundedRect(x-18,y-46,36,46,14).fillRect(x-18,y-20,36,20);
 g.fillStyle(lift?0x547775:0x704c3f).fillRect(x-15,y-29,30,29);
 for(let i=-12;i<=12;i+=6){
  g.fillStyle(lift?0x253f41:0x976049).fillRect(x+i-2,y-28,5,28);
  g.fillStyle(lift?0x98b4a0:0xd19262).fillRect(x+i-2,y-28,1,27);
 }
 // Semicircular transom and a brass fan guard above the threshold.
 g.fillStyle(lift?0xb6e6cd:0xffdb85).fillEllipse(x,y-34,26,16);
 g.lineStyle(2,iron,1);
 for(const dx of [-10,0,10])g.lineBetween(x,y-29,x+dx,y-43);
 g.fillStyle(iron).fillRect(x-16,y-31,32,4);
 for(const side of [-1,1]){
  const post=x+side*22;
  g.fillStyle(iron).fillRect(post-5,y-32,10,34);
  g.fillStyle(0x917653).fillRect(post-3,y-31,6,29);
  g.fillStyle(0xf0c583).fillRect(post-3,y-31,2,28);
  lantern(g,post,y-28);
 }
 g.fillStyle(iron).fillCircle(x+9,y-13,4).fillRoundedRect(x-30,y-2,60,8,2);
 g.fillStyle(brass).fillCircle(x+9,y-14,3).fillRect(x-28,y-1,56,3);
 g.fillStyle(0xffe9a7).fillCircle(x+8,y-15,1);
 spill(g,x,y+3,104,40);
}
