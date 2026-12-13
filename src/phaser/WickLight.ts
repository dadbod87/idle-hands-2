import type {Facing} from '../art/kit.ts';
import {lanternLook,type LanternLook} from '../game/lantern-look.ts';
import type Phaser from 'phaser';
import {wickPhase,type WickGarden} from '../game/wick-garden.ts';
import {TILE} from '../game/world.ts';

// Move around the far shoulder when turning, leaving the pack and face clear.
// Continuous phase lets an interrupted turn reverse without a position jump.
export class LanternOrbit{
 private phase=0;
 private last?:number;
 pose(facing:Facing,time:number,reduced:boolean){
  const goal=facing==='west'?1:0;
  if(reduced||this.last===undefined||time<this.last||time-this.last>400)this.phase=goal;
  else{
   const step=(time-this.last)/320;
   this.phase+=Math.max(-step,Math.min(step,goal-this.phase));
  }
  this.last=time;
  const angle=this.phase*Math.PI;
  const behind=Math.sin(angle);
  return {x:Math.cos(angle)*22,y:-31-12*behind+(reduced?0:Math.sin(time/450)*2.5),depth:behind>.4?-1:1};
 }
}

export class WickLight{

 private stone:Phaser.GameObjects.Graphics;
 private lamp:TravelerLight;
 private light:Phaser.GameObjects.Graphics;
 private phase='';

 constructor(scene:Phaser.Scene){
  this.stone=scene.add.graphics().setPosition(23.2*TILE,62.5*TILE).setDepth(62.5*TILE);
  this.lamp=new TravelerLight(scene);
  this.light=scene.add.graphics().setPosition(this.stone.x,this.stone.y).setDepth(this.stone.depth+1);
  const s=this.stone;
  s.fillStyle(0x456141,.22).fillEllipse(-8,6,122,52);
  s.fillStyle(0x486642,.55).fillEllipse(-4,1,85,33);
  for(const [a,b] of [[-44,3],[-37,11],[-27,17],[-15,20],[0,21],[14,19],[27,13],[36,6]]){
   s.fillStyle(0x425443).fillEllipse(a,b,12,9);
   s.fillStyle(0x9caa82).fillEllipse(a,b-2,10,6);
  }
  for(const [a,b] of [[-53,-9],[-47,12],[-31,-5],[29,-9],[41,-3],[32,17],[-20,26]]){
   s.lineStyle(2,0x3f6246).lineBetween(a,b,a-2,b-8);
   s.fillStyle(0xf5dca5).fillCircle(a-2,b-8,2);
  }
  s.fillStyle(0x23382f,.28).fillEllipse(1,3,56,15);
  s.fillStyle(0x384942).fillRoundedRect(-16,-39,32,42,12).fillRect(-19,-7,38,10);
  s.fillStyle(0x738579).fillRoundedRect(-13,-36,26,37,10);
  s.fillStyle(0xb4b49b).fillRoundedRect(-13,-36,22,33,9).fillRect(-16,-5,32,5);
  s.lineStyle(2,0x566258).strokeCircle(-2,-24,5).lineBetween(-8,-15,4,-15).lineBetween(-6,-11,2,-11);
  for(const x of [-20,-14,11,17,22])s.lineStyle(3,0x456441).lineBetween(x,4,x-4,-6).lineBetween(x,4,x+4,-3);
 }
 paint(g:WickGarden,x:number,y:number,time:number,reduced:boolean,now:number,facing:Facing='south'){
  const phase=wickPhase(g,now);
  const key=phase+(g.post?.moonlit?'moon':'')+(g.post?.spire?'dovecote':'')+(g.tideGrowing?'lily':'')+(g.post?.garland?'lights':'')+(g.warmSoil?'warm':'');
  if(this.phase!==key){
   this.phase=key;const l=this.light.clear();
   if(g.post?.spire){
    const x=-65;
    l.fillStyle(0x344638,.35).fillEllipse(x,3,34,10);
    l.lineStyle(6,0x4a352e).lineBetween(x,2,x,-49).lineStyle(3,0xbd8d50).lineBetween(x,1,x,-49);
    l.fillStyle(0x533b2f).fillRoundedRect(x-13,-57,26,30,3).fillStyle(0xfad598).fillRect(x-11,-55,22,25);
    l.fillStyle(0x29383c).fillCircle(x,-45,5).fillTriangle(x-18,-54,x,-72,x+18,-54);
    l.fillStyle(0x449288).fillTriangle(x-13,-56,x,-68,x+13,-56);
    l.fillStyle(0xfdd684).fillCircle(x,-71,3);
    l.fillStyle(0x5d3930).fillRect(x-15,-36,30,3);
    l.fillStyle(0xf8edd3).fillEllipse(x+10,-40,12,8).fillCircle(x+6,-45,4);
    l.fillStyle(0xf6ac4b).fillTriangle(x,-44,x+4,-46,x+4,-43);
    l.fillStyle(0x2c4044).fillCircle(x+5,-46,1);
   }
   if(g.post?.garland){
    for(const x of [-40,40])l.lineStyle(3,0x65442e).lineBetween(x,0,x,-61);
    for(let x=-40;x<=40;x+=10){
     const y=-48-x*x/160;
     if(x<40)l.lineStyle(1.5,0x473932).lineBetween(x,y,x+10,-48-(x+10)**2/160);
     if(g.post.moonlit){
      const glow=x%20===0?0xd6bcff:0x83dfff;
      l.fillStyle(glow,.24).fillCircle(x,y+5,10).fillStyle(0x34274d).fillEllipse(x,y+5,10,8);
      for(const side of [-1,1]){
       l.fillStyle(glow).fillTriangle(x,y+5,x+side*5,y+1,x+side*3,y+7);
       l.fillStyle(0xfff7db).fillCircle(x+side*2,y+7,1.4);
      }
      l.fillStyle(0xffdc87).fillRect(x-1,y+2,2,6);
      continue;
     }
     const color=x%20===0?0xffc56f:0x88ffe6;
     l.fillStyle(color,.22).fillCircle(x,y+4,9).fillStyle(0x453831).fillRoundedRect(x-3,y,6,8,2)
      .fillStyle(color).fillRect(x-2,y+2,4,5);
    }
   }
   if(g.warmSoil)for(const a of [-16,-9,0,9,16])l.fillStyle(0xffc46f).fillCircle(a,9,1.6);
   if(phase!=='empty')for(const [a,height] of [[-23,-13],[-13,-21],[19,-15]]){
    const b=phase==='sprout'?-4:phase==='leaf'?Math.round(height*.65):height;
    const petal=g.tideGrowing?0xffc4e4:0xc1fff3;
    l.lineStyle(2,0x29644d).lineBetween(a,3,a,b);
    l.fillStyle(0x64a989).fillEllipse(a+3,b+2,7,4);
    if(phase!=='sprout')l.fillStyle(0x347d64).fillEllipse(a-3,b+5,8,4);
    if(phase==='bud')l.fillStyle(0x28634e).fillEllipse(a,b,7,10).fillStyle(petal).fillEllipse(a,b-1,4,7);
    if(phase==='bloom'){
     l.fillStyle(0x8fffea,.25).fillCircle(a,b,11);
     l.fillStyle(petal);
     if(g.tideGrowing){
      for(const i of [-1,0,1])l.fillEllipse(a+i*4,b+Math.abs(i)*2,5,12);
      l.fillStyle(0xae5077).fillEllipse(a,b+4,10,4);
     }else l.fillEllipse(a,b,5,12).fillEllipse(a,b,12,5);
     l.fillStyle(0xffca70).fillCircle(a,b,2);
    }
   }
  }
  this.lamp.paint(lanternLook(g),x,y,time,reduced,facing);
 }
 destroy(){this.stone.destroy();this.light.destroy();this.lamp.destroy();}
}

// Peers use only the lamp, never the owner’s garden or its timers.
export class TravelerLight{
 private orbit=new LanternOrbit();
 private lamp:Phaser.GameObjects.Graphics;
 private tint=-1;
 private crowned=false;
 constructor(scene:Phaser.Scene){this.lamp=scene.add.graphics();}
 destroy(){this.lamp.destroy();}
 paint(look:LanternLook|undefined,x:number,y:number,time:number,reduced:boolean,facing:Facing){
  this.lamp.setVisible(!!look);
  if(!look)return;
  const {tint,crowned}=look;
  const pose=this.orbit.pose(facing,time,reduced);
  const f=this.lamp.setPosition(x+pose.x,y+pose.y).setDepth(y+pose.depth);

  if(this.tint===tint&&this.crowned===crowned)return;
  this.crowned=crowned;
  this.tint=tint;
  f.clear().fillStyle(tint,.16).fillCircle(0,0,16).fillStyle(tint,.24).fillCircle(0,0,10);
  // Two small glints taper below the lit glass.
  f.fillStyle(tint,.7).fillCircle(-2,11,1.45).fillCircle(1,15,.85);
  f.lineStyle(2,0x413d32).strokeCircle(0,-8,3);
  f.fillStyle(0x413d32).fillRoundedRect(-5,-6,10,14,2).fillRect(-6,-6,12,2);
  if(crowned){
   f.fillStyle(0xffc35b).fillRect(-7,-9,14,3);
   for(const i of [-5,0,5])f.fillTriangle(i-2,-9,i+2,-9,i,i===0?-16:-13);
   f.fillStyle(0xffffcd).fillCircle(0,-10,1.5);
  }
  f.fillStyle(tint).fillRect(-3,-4,6,9).fillStyle(0xfffee0).fillEllipse(0,1,3,6);
 }
}
