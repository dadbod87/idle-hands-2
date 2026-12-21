import type Phaser from 'phaser';

type Mark={x:number;y:number};
const ink=0x38292d,pink=0xe59a83,pelt=0xbc7550,cream=0xffe7bb,brass=0xffbe55;

// The three votes determine the refreshment, paperwork and hat.
// Keep the eyes independent so they can follow the resident from the soil.
export class PlanterTenant{
 private root:Phaser.GameObjects.Container;
 private face:Phaser.GameObjects.Container;
 private eyes:Phaser.GameObjects.Graphics;
 private exhibit:Phaser.GameObjects.Graphics;
 private until=-Infinity;
 constructor(scene:Phaser.Scene,x:number,y:number,readonly record:string,readonly petition=false){
  const draw=()=>scene.add.graphics();
  const body=draw(),head=draw(),eyes=this.eyes=draw(),exhibit=this.exhibit=draw();
  this.face=scene.add.container(0,-18,[head,eyes]);
  this.root=scene.add.container(x,y,[body,this.face,exhibit]).setDepth(y+.24);
  body.fillStyle(0x30292b,.29).fillEllipse(1,-1,36,8);
  for(const [color,width] of [[ink,4],[pink,2]]){
   body.lineStyle(width,color).beginPath().moveTo(4,-4).lineTo(13,-3).lineTo(18,-7).lineTo(17,-11).lineTo(14,-12).strokePath();
  }
  body.fillStyle(ink).fillEllipse(0,-9,21,19).fillStyle(0x2d695c).fillEllipse(0,-9,17,16);
  for(const side of [-1,1]){
   body.fillStyle(ink).fillEllipse(6*side,-2,10,5).fillStyle(pink).fillEllipse(6*side,-2,7,3);
   head.fillStyle(ink).fillCircle(side*10,-8,7).fillStyle(pelt).fillCircle(side*10,-8,5.5)
    .fillStyle(pink).fillCircle(side*10,-8,3.5);
  }
  head.fillStyle(ink).fillEllipse(0,0,27,23).fillStyle(pelt).fillEllipse(0,0,24,20);
  head.fillStyle(cream).fillEllipse(0,5,17,9);
  for(const side of [-1,1]){
   const x=side*5;
   head.fillStyle(cream).fillCircle(x,-1,4).lineStyle(1.2,brass).strokeCircle(x,-1,4.6);
   eyes.fillStyle(ink).fillCircle(x,-1,2).fillStyle(0xffffff).fillCircle(x-.5,-2,.75);
   head.lineStyle(1,ink).lineBetween(side*7,5,side*15,4).lineBetween(side*7,6,side*14,8);
  }
  head.fillStyle(ink).fillTriangle(-3,3,3,3,0,6).fillStyle(pink).fillEllipse(0,3,4,2);
  if(record[2]==='1'){
   head.fillStyle(ink).fillRoundedRect(-6,-17,12,9,2).fillRect(-9,-10,18,3);
   head.fillStyle(0x317e75).fillRect(-5,-13,10,3).fillStyle(brass).fillRect(-1,-13,3,3);
  }
  if(petition){
   // The visitor carries a letter. Only a settled tenant wears the ruling.
   exhibit.fillStyle(ink).fillRoundedRect(-11,-7,22,16,2).fillStyle(cream).fillRect(-9,-5,18,12)
    .lineStyle(1,ink).lineBetween(-9,-5,0,2).lineBetween(0,2,9,-5).fillStyle(0xb64127).fillCircle(0,2,3);
   const call=draw();
   call.fillStyle(ink).fillCircle(0,-50,13).fillTriangle(-5,-40,0,-34,5,-40)
    .fillStyle(0xffda72).fillCircle(0,-50,11).fillTriangle(-4,-42,0,-37,4,-42)
    .fillStyle(ink).fillRoundedRect(-2,-58,4,10,1).fillCircle(0,-44.5,2);
   this.root.add(call);
   return;
  }
  if(record[1]==='1'){
   exhibit.fillStyle(ink).fillRoundedRect(-8,-6,16,12,2).fillStyle(cream).fillRect(-7,-5,14,10)
    .lineStyle(1,0x896240).lineBetween(-5,-3,4,-3).lineBetween(-5,-1,1,-1).fillStyle(0xb94b3f).fillCircle(4,2,2);
  }else{
   exhibit.fillStyle(ink).fillEllipse(0,1,17,7).fillStyle(cream).fillEllipse(0,0,15,5);
  }
  const side=record[1]==='1'?-6:0;
  exhibit.fillStyle(ink).fillCircle(side,0,5).fillStyle(record[0]==='1'?brass:0xd99a55).fillCircle(side,0,4);
  if(record[0]==='1')exhibit.lineStyle(1,cream).strokeCircle(side,0,2.5);
  else for(const [x,y] of [[1,2],[-2,0],[1,-2]])exhibit.fillStyle(0x723826).fillCircle(side+x,y,.9);
 }
 get spot(){return {x:this.root.x,y:this.root.y-17,record:this.record};}
 greet(p:Mark,now:number){
  if(this.root.alpha<.9||Math.abs(p.x-this.root.x)>19||Math.abs(p.y-this.root.y+17)>18)return false;
  if(now<this.until)return 'busy';
  this.until=now+1250;
  return true;
 }
 pose(x:number,y:number,time:number,animate:boolean){
  const dx=x-this.root.x,dy=y-this.root.y;
  const close=Math.abs(dx)<33&&dy<56&&dy> -36;
  this.root.setAlpha(close?.24:1);
  const hello=animate&&this.until>time?Math.sin(Math.PI*(this.until-time)/1250):0;
  const bob=animate?Math.sin(time*.003):0;
  this.eyes.setPosition(Math.max(-1,Math.min(1,dx/65)),dy>40?.7:0);
  this.face.setY(-18+bob-hello*4).setAngle(animate?hello*14+Math.sin(time*.0017)*3:0);
  this.exhibit.setPosition(0,-7+Math.max(0,bob)*2-hello*5);
 }
 destroy(){this.root.destroy();}
}
