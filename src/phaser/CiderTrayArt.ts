import type Phaser from 'phaser';

export type CiderTrayState = {batchId:string; pressing:boolean; servings:number} | null;

const SETTLE_MS=560;

/** The court's existing side table. It follows the confirmed batch, including after reload. */
export class CiderTrayArt {
  private table:Phaser.GameObjects.Graphics;
  private contents:Phaser.GameObjects.Graphics;
  private cue:Phaser.GameObjects.Graphics;
  private state:CiderTrayState=null;
  private startedAt:number|null=null;
  private reveals=0;

  constructor(scene:Phaser.Scene,private x:number,private y:number,depth:number){
    this.table=scene.add.graphics({x,y}).setDepth(depth).setVisible(false);
    this.contents=scene.add.graphics({x,y}).setDepth(depth+.01).setVisible(false);
    this.cue=scene.add.graphics({x,y}).setDepth(depth+.02).setVisible(false);
    this.table.fillStyle(0x393a2c,.21).fillEllipse(0,8,50,13)
      .fillStyle(0x9f7c52).fillRoundedRect(-21,-4,42,12,3)
      .lineStyle(1.5,0x453a2c).strokeRoundedRect(-21,-4,42,12,3)
      .lineStyle(1.15,0xd5b588).lineBetween(-15,4,15,4);
  }

  show(state:CiderTrayState,animate:boolean){
    const previous=this.state;
    if(previous?.batchId===state?.batchId&&previous?.pressing===state?.pressing&&previous?.servings===state?.servings)return;
    this.state=state;
    this.table.setVisible(!!state);
    const art=this.contents.clear().setVisible(!!state&&(state.pressing||state.servings>0));
    this.settle();
    if(!state)return;
    if(state.pressing){
      art.fillStyle(0x7d5940).fillRoundedRect(-17,-17,34,18,4)
        .lineStyle(1.3,0x453a2c).strokeRoundedRect(-17,-17,34,18,4);
      for(const x of [-12,-6,0,6,12]){
        art.lineStyle(1.3,0xb18b61).lineBetween(x,-13,x,-2);
      }
      for(const [x,y,fruit] of [[-11,-17,0xab6456],[1,-19,0xbe7d54],[10,-16,0xa75949]] as const){
        art.fillStyle(fruit,1).fillCircle(x,y,5)
          .lineStyle(1,0x453a2c).strokeCircle(x,y,5);
      }
      art.lineStyle(1.2,0x51634c).lineBetween(1,-20,5,-25);
      return;
    }
    for(let i=0;i<state.servings;i++){
      const x=(i-(state.servings-1)/2)*17;
      art.fillStyle(0xe7cc95).fillRoundedRect(x-7,-15,14,15,3)
        .lineStyle(1.3,0x453a2c).strokeRoundedRect(x-7,-15,14,15,3)
        .fillStyle(0xaa744f).fillRect(x-1,-14,2,11).fillRect(x-5,-9,10,2)
        .fillStyle(0x786448).fillCircle(x,-9,1.7);
    }
    if(animate&&previous?.batchId===state.batchId&&previous.pressing&&state.servings>0){
      this.startedAt=performance.now();
      this.reveals++;
      this.update(true,true);
    }
  }

  inView(view:Phaser.Geom.Rectangle){return view.contains(this.x,this.y-7);}

  get animating(){return this.startedAt!==null;}

  update(motion:boolean,inView:boolean){
    if(this.startedAt===null)return;
    const t=(performance.now()-this.startedAt)/SETTLE_MS;
    if(!motion||!inView||t>=1){this.settle();return;}
    this.contents.setY(this.y-7*Math.sin(Math.PI*t));
    const alpha=.72*Math.sin(Math.PI*t);
    const glow=this.cue.clear().setVisible(true);
    for(const [x,y] of [[-18,-19],[17,-18],[0,-27]] as const){
      const top=y-5*t;
      glow.lineStyle(1.4,0xffe4a2,alpha).lineBetween(x-2.5,top,x+2.5,top)
        .lineBetween(x,top-2.5,x,top+2.5);
    }
  }

  settle(){
    this.startedAt=null;
    this.contents.setY(this.y);
    this.cue.setVisible(false);
  }

  metrics(){
    return {pressing:this.state?.pressing??false,servings:this.state?.servings??null,
      reveals:this.reveals,active:this.startedAt!==null};
  }
}
