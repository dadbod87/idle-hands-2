import type Phaser from 'phaser';
import {ART,facingFor,walkFrame} from '../art/kit.ts';
import {residentFrame,type ResidentId} from '../art/variety.ts';
import type {Point} from '../game/world.ts';

const FRAME_MS=100;
export const COMMONS_WORKERS=[
  {id:'market-carrier',rig:'casey',from:{x:84.5,y:27.65},to:{x:92.5,y:27.65},
    phase:2700,parcel:'crate'},
  {id:'orchard-keeper',rig:'bea',from:{x:101.5,y:48.65},to:{x:108.5,y:48.65},
    phase:6100,parcel:'basket'},
] as const satisfies ReadonlyArray<{
  id:string;rig:ResidentId;from:Point;to:Point;phase:number;parcel:'crate'|'basket';
}>;
type Worker=typeof COMMONS_WORKERS[number];
const foot=(value:number)=>(value+.5)*ART.tile;

function pose(worker:Worker,ms:number,animated:boolean){
  const pause=1600;
  const run=Math.hypot(worker.from.x-worker.to.x,worker.from.y-worker.to.y)/1.35*1000;
  const step=(ms+worker.phase)%(2*(pause+run));
  const forwards=step<pause+run;
  const time=forwards?step:step-pause-run;
  const ratio=Math.min(1,Math.max(0,(time-pause)/run));
  const t=animated?(forwards?ratio:1-ratio):.48;
  const x=foot(worker.from.x+(worker.to.x-worker.from.x)*t);
  const y=foot(worker.from.y+(worker.to.y-worker.from.y)*t);
  const move=animated&&ratio>0&&ratio<1;
  const facing=facingFor((worker.to.x-worker.from.x)*(forwards?1:-1),0,'south');
  const pixels=ratio*run*1.35/1000*ART.tile;
  const direction=animated?facing:'south';
  return {x,y,direction,walking:move,frame:residentFrame(direction,walkFrame(pixels,move,!animated))};
}

// The worker keeps a private animation clock. Pause the route itself so
// the first frame after a greeting never jumps ahead by a full stride.
export class WorkerReaction {
  private paused=0;
  private since=-Infinity;
  private near=false;
  leave(){this.near=false;}
  sample(spec:Worker,now:number,animated:boolean,player?:Point){
    if(!animated)return pose(spec,0,false);
    const held=Math.max(0,600-(now-this.since));
    const frame=pose(spec,now-this.paused+held,true);
    if(!player)return frame;
    const dx=foot(player.x)-frame.x,dy=foot(player.y)-frame.y;
    const range=Math.hypot(dx,dy);
    if(range<64&&!this.near&&now-this.since>=6000){
      this.since=now;
      this.paused+=600;
    }
    if(range<64)this.near=true;
    if(range>96)this.leave();
    if(now-this.since<600){
      frame.direction=facingFor(dx,dy,frame.direction);
      frame.frame=residentFrame(frame.direction,0);
      frame.walking=false;
    }
    return frame;
  }
}

export class CommonsWorkers {
  private readonly workers;
  private shown:Array<{id:Worker['id'];x:number;y:number;frame:number;walking:boolean}>=[];
  private last='';
  constructor(scene:Phaser.Scene){
    this.workers=COMMONS_WORKERS.map(spec=>{
      const person=scene.add.image(0,0,'variety-resident-'+spec.rig,0);
      person.setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(.77*64/person.frame.width).setVisible(false);
      const cargo=scene.add.graphics().setVisible(false);
      if(spec.parcel==='crate'){
        cargo.lineStyle(2,0x384139).fillStyle(0xb98755).fillRoundedRect(-7,-4,14,11,2).strokeRoundedRect(-7,-4,14,11,2);
        cargo.lineStyle(1,0x624935).lineBetween(-5,1,5,1).lineBetween(-5,4,5,4);
      }else{
        cargo.lineStyle(2,0x4e513c).fillStyle(0xc19a65).fillRoundedRect(-7,-2,14,9,3).strokeRoundedRect(-7,-2,14,9,3);
        cargo.lineStyle(1.3,0x5a553b).beginPath().arc(0,-2,4,Math.PI,2*Math.PI).strokePath();
        cargo.fillStyle(0xb56d55).fillCircle(-3,-2,2.4).fillCircle(2,-2,2.4);
      }
      return {spec,person,cargo,reaction:new WorkerReaction()};
    });
  }

  update(ms:number,animated:boolean,view:Phaser.Geom.Rectangle,player?:Point){
    const mask=this.workers.map(({spec})=>view.right>=foot(spec.from.x)-20&&view.left<=foot(spec.to.x)+20&&
      view.bottom>=foot(spec.from.y)-65&&view.top<=foot(spec.from.y)+10&&!document.hidden);
    const tick=animated&&mask.some(Boolean)?Math.floor(ms/FRAME_MS):0;
    const key=mask.join(',')+':'+tick+':'+animated;
    if(key===this.last)return;
    this.last=key;
    this.shown=[];
    for(const [index,worker] of this.workers.entries()){
      const {spec,person,cargo}=worker;
      const show=mask[index];
      person.setVisible(show);
      cargo.setVisible(show);
      if(!show){worker.reaction.leave();continue;}
      const frame=worker.reaction.sample(spec,tick*FRAME_MS,animated,player);
      person.setPosition(frame.x,frame.y).setFrame(frame.frame);
      cargo.setPosition(frame.x+(frame.direction==='east'?8:frame.direction==='west'?-8:4),frame.y-23);
      if(person.depth!==frame.y)person.setDepth(frame.y);
      if(cargo.depth!==frame.y+.04)cargo.setDepth(frame.y+.04);
      this.shown.push({id:spec.id,...frame});
    }
  }

  snapshot(){return this.shown;}
}
