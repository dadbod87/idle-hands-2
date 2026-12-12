import type Phaser from 'phaser';

/** Street scenery inside the existing lot. Vertical placement does not change access or collision. */
export function drawHouseConstruction(
  art:Phaser.GameObjects.Graphics,footX:number,footY:number,ready:boolean,remodel:boolean,
){
  const ink=0x49463a;
  const oak=0xb88b58;
  const end=0xe3c594;
  art.setPosition(footX,footY);
  if(!remodel){
    // Replace the empty-site sign in the center of the existing fenced plate.
    art.fillStyle(0xd4c7a6).fillRect(-78,-139,156,110);
    art.lineStyle(2,0xad9a75).strokeRect(-78,-139,156,110);
    art.fillStyle(0xb8a27b).fillEllipse(0,-38,139,23);
    art.fillStyle(0xc7b89a).fillRect(-66,-58,132,18);
    art.lineStyle(2,ink).strokeRect(-66,-58,132,18);
    // Dark back beam and two openings give the frame depth at phone scale.
    art.fillStyle(0x8d7554).fillRect(-56,-137,112,10);
    art.lineStyle(2,ink).strokeRect(-56,-137,112,10);
    for(const x of [-60,-16,52]){
      art.fillStyle(oak).fillRect(x,-133,8,78);
      art.lineStyle(2,ink).strokeRect(x,-133,8,78);
    }
    for(const [from,to] of [[-56,-12],[-12,56]] as const){
      art.lineStyle(8,ink).lineBetween(from,-59,to,-126);
      art.lineStyle(4,end).lineBetween(from,-59,to,-126);
    }
    if(ready){
      art.fillStyle(0x7f957c).fillRect(-12,-126,63,61);
      art.lineStyle(2,ink).strokeRect(-12,-126,63,61);
      art.fillStyle(0x506a5d).fillRect(9,-110,24,44);
      art.lineStyle(2,ink).strokeRect(9,-110,24,44);
      art.fillStyle(0xf3d89c).fillCircle(29,-88,2);
    }else{
      art.fillStyle(oak).fillRect(21,-63,38,18).fillRect(26,-68,29,5);
      art.lineStyle(2,ink).strokeRect(21,-63,38,18).lineBetween(39,-63,39,-45);
    }
  }
  const x=remodel?-79:65;
  const y=13;
  // Finished paperwork and work in progress differ in shape as well as colour.
  art.lineStyle(3,ink).lineBetween(x-8,y-13,x-10,y+5).lineBetween(x+8,y-13,x+10,y+5);
  art.fillStyle(ready?0xf3dfac:0xd9a969).fillRect(x-15,y-30,30,19);
  art.lineStyle(2,ink).strokeRect(x-15,y-30,30,19);
  if(ready)art.lineBetween(x-7,y-21,x-2,y-16).lineBetween(x-2,y-16,x+8,y-25);
  else art.lineBetween(x-9,y-16,x-1,y-25).lineBetween(x+1,y-16,x+9,y-25);
}
