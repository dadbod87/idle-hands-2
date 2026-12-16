import type Phaser from 'phaser';
import {illustrate} from '../art/inkwood-wildlife.ts';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';

// A gallery in the two blocked hedges. The jurors duck on commitment,
// look up at an opening and raise their votes only on a confirmed win.
const key='hollow-jury';
function seats(scene:Phaser.Scene){
 if(!scene.textures.exists(key)){
  const sheet=scene.textures.createCanvas(key,432,240);
  if(!sheet)return [];
  for(const [row,id] of (['fox','owl'] as const).entries()){
   for(let i=0;i<3;i++){
    const c=sheet.context;c.save();c.translate(i*144,row*120);
    illustrate(c,id,i);c.restore();
    sheet.add(id+i,0,i*144,row*120,144,120);
   }
  }
  sheet.refresh();
 }
 return (['fox','owl'] as const).map((id,i)=>{
  const side=i?1:-1,x=416+side*139,y=209;
  const animal=scene.add.image(x,y,key,id+'0').setOrigin(.5,.86).setDepth(232).setFlipX(!i);
  const vote=scene.add.graphics().setDepth(233).setVisible(false);
  vote.lineStyle(5,0x3c3029).lineBetween(0,1,0,-26);
  vote.lineStyle(2,0xd6a464).lineBetween(0,1,0,-26);
  vote.fillStyle(0x2a3935).fillRoundedRect(-13,-42,26,24,5);
  vote.fillStyle(0xffdf99).fillRoundedRect(-11,-40,22,20,4);
  vote.fillStyle(0x257167).fillEllipse(0,-27,10,7);
  for(const d of [-1,0,1])vote.fillEllipse(d*5,-35+2*Math.abs(d),4,5);
  return {animal,vote,id,side,x,y};
 });
}

export class HollowJury{
 private members:ReturnType<typeof seats>;
 private stampAt=-Infinity;
 private verdict=false;
 private last=-1;
 constructor(scene:Phaser.Scene){this.members=seats(scene);}
 get votes(){return this.members.reduce((total,m)=>total+Number(m.vote.visible),0);}
 paint(view:BriarPracticeView|null,now:number,reduced:boolean){
  const foe=view?.field.foe,won=foe?.phase==='cleared';
  if(won&&!this.verdict)this.stampAt=now;
  this.verdict=won;
  const tick=reduced?0:Math.floor(now/60);
  const pose=foe?.phase==='warning'?1:foe?.phase==='opening'?2:won?3:!view?.field.health?4:0;
  const frame=tick*5+pose;
  if(frame===this.last)return;
  this.last=frame;
  for(const {animal,vote,id,side,x,y} of this.members){
   const delay=side===1?130:0;
   const progress=reduced?1:Math.min(1,Math.max(0,(now-this.stampAt-delay)/410));
   const cheer=won?Math.sin(progress*Math.PI):0;
   const breathing=reduced?0:Math.sin(tick*.09+side)*1.2;
   const duck=pose===1&&!reduced;
   const face=pose===4||!reduced&&(tick+side*11)%63===1?2:pose===1||pose===2?1:0;
   const scale=side===1?.405:.44;
   animal.setFrame(id+face).setScale(scale,scale*(duck?.75:1))
    .setPosition(x,y+breathing-12*cheer-(pose===2&&!reduced?5:0));
   vote.setVisible(won).setPosition(x-side*16,y-4-progress*18)
    .setRotation(-side*(.10+cheer*.22));
  }
 }
}
