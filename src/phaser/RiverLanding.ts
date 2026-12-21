import type Phaser from 'phaser';
import {nearbyInk} from './StreetDetail.ts';

const landing={x:2256,y:383};
export function onTackleTin(p:{x:number;y:number}){
 return Math.abs(p.x-landing.x-94)<=24&&Math.abs(p.y-landing.y-61)<=22;
}

// The landing lies flush on the bank. Leave both gauges, the footpath
// and the three water targets unobstructed. Only paint on first sight.
export function riverLanding(scene:Phaser.Scene){
 nearbyInk(scene,-980,2090,310,2410,534,g=>{
  const ink=0x463939,rope=0xf0c980,iron=0x365254;
  g.setPosition(landing.x,landing.y);
  // Wet timbers and reflections along the edge of the cut.
  g.fillStyle(0x374933,.17).fillEllipse(2,75,238,128).fillEllipse(8,123,154,35);
  g.fillStyle(0x112e3a,.47).fillRoundedRect(-62,-8,124,13,4);
  for(let i=0;i<7;i++){
   const x=-45+i*16;
   g.lineStyle(2,0x86cdbe,.45).lineBetween(x,-10-i%3,x+9,-10-i%3);
  }
  g.fillStyle(ink).fillRoundedRect(-62,-4,124,130,5);
  for(let i=0;i<10;i++){
   const y=i*13-5,x=-59-(i*7%4);
   g.fillStyle(ink).fillRoundedRect(x-2,y-1,124,15,3)
    .fillStyle([0xb4845c,0xbf9265,0xaa7356,0xb4815e][i%4]).fillRoundedRect(x,y,120,12,2)
    .fillStyle(0xe3b77d,.8).fillRect(x+2,y+1,116,2)
    .fillStyle(0x804e3f,.55).fillRect(x+2,y+10,116,2);
   for(const u of [-49,49])g.fillStyle(ink).fillCircle(u,y+6,1.6);
   const n=-38+(i*113%49);
   g.lineStyle(1,0x623c30,.45).lineBetween(n,y+6,n+25,y+6).strokeEllipse(n+28,y+6,6,3);
  }
  for(const side of [-1,1]){
   const sx=side*65;
   for(const [x,y] of [[sx,13],[sx,62],[sx,112]]){
    g.fillStyle(0x372b28,.24).fillEllipse(x+5,y,27,10);
    g.fillStyle(ink).fillRoundedRect(x-9,y-27,18,29,4).fillStyle(0x916548).fillRect(x-7,y-26,14,25)
     .fillStyle(0xba8d5c).fillRect(x-6,y-23,5,21).fillStyle(iron).fillRect(x-8,y-9,16,5);
    g.fillStyle(ink).fillEllipse(x,y-26,20,11).fillStyle(0xe3b77a).fillEllipse(x,y-26,16,7)
     .lineStyle(1,0x986445).strokeEllipse(x,y-26,9,4);
    for(let j=0;j<3;j++)g.lineStyle(2,rope).lineBetween(x-9,y-20+3*j,x+9,y-18+3*j);
   }
   for(let row=0;row<2;row++){
    const y=row*49-2;
    for(const [width,color] of [[5,ink],[2.7,rope]]){
     g.lineStyle(width,color).beginPath().moveTo(sx,y).lineTo(sx+side*4,y+17)
      .lineTo(sx+side*4,y+31).lineTo(sx,y+49).strokePath();
    }
   }
   for(let i=0;i<8;i++){
    const x=side*(78+i*6),y=4+i*13%24;
    g.fillStyle(0x364e3d,.28).fillEllipse(x+2,y,21,8)
     .fillStyle(i%2?0x637950:0x829355).fillTriangle(x-5,y,x+3,y,x+side*(i%3+2),y-23)
     .lineStyle(2,0x485d44).lineBetween(x,y,x-3,y-22)
     .lineStyle(4,0x905739).lineBetween(x-3,y-20,x-4,y-29);
   }
  }
  // A brass pilot light and the clerk's waterproof tackle tin.
  g.fillStyle(ink).fillRect(-69,-28,8,16).fillStyle(0xb6925a).fillRect(-67,-28,3,14)
   .fillStyle(rope).fillEllipse(-65,-14,10,4).lineStyle(2,ink).strokeCircle(-65,-66,4);
  g.fillStyle(ink).fillRoundedRect(-78,-54,26,29,4).fillTriangle(-82,-52,-48,-52,-65,-65)
   .fillStyle(iron).fillTriangle(-76,-54,-54,-54,-65,-62)
   .fillStyle(rope).fillRoundedRect(-74,-50,18,21,3).fillStyle(0xffeda2).fillEllipse(-66,-39,11,17);
  for(const size of [74,56,39])g.fillStyle(0xffcf59,.09).fillCircle(-65,-40,size/2);
  g.fillStyle(0x362729,.3).fillEllipse(94,79,54,13).fillStyle(ink).fillRoundedRect(73,47,43,33,5)
   .fillStyle(0x356961).fillRoundedRect(75,51,39,26,3).fillStyle(0x5b9481).fillRoundedRect(75,49,39,9,3)
   .lineStyle(2,ink).lineBetween(74,59,114,59).strokeRoundedRect(86,42,15,6,2)
   .fillStyle(rope).fillRect(91,56,7,9).fillStyle(ink).fillCircle(94,61,1)
   .lineStyle(1.5,0x88bc92).lineBetween(79,52,106,52).lineBetween(78,62,78,73)
   .lineStyle(2,0xdab56f).strokeEllipse(80,78,15,6).strokeEllipse(80,81,17,7)
   .fillStyle(0xf2d18a).fillRect(105,64,4,10).fillStyle(0xdf7042).fillRect(105,64,4,4);
 });
}
