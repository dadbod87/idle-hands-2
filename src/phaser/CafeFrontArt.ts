import Phaser from 'phaser';
import type {CafePublicState} from '../game/cafe-public.ts';

export type CafeFrontPhase=CafePublicState['phase'];

export class CafeFrontArt {
  private plaque:Phaser.GameObjects.Graphics;
  private title:Phaser.GameObjects.Text;
  private pennants:Phaser.GameObjects.Graphics;
  private phase:CafeFrontPhase='collecting';
  private reveals=0;

  constructor(private scene:Phaser.Scene,private building:Phaser.GameObjects.Image,left:number,top:number,depth:number){
    this.plaque=scene.add.graphics({x:left+23,y:top+150}).setDepth(depth+.12).setVisible(false);
    this.title=scene.add.text(left+104,top+164,'',{
      fontFamily:'Georgia',fontSize:13,fontStyle:'bold',color:'#fff2d5',resolution:2,
    }).setDepth(depth+.16).setOrigin(.5).setVisible(false);
    this.pennants=scene.add.graphics({x:left+20,y:top+143}).setDepth(depth+.19).setVisible(false);
    this.pennants.lineStyle(1.4,0x3d4739,1).beginPath().moveTo(0,-5).lineTo(45,1)
      .lineTo(83,4).lineTo(123,1).lineTo(166,-5).strokePath();
    const colors=[0xc68268,0xf5d389,0x70927b,0xc68268,0xf5d389];
    for(const [i,x] of [23,53,83,113,143].entries()){
      const height=4-Math.abs(83-x)/12;
      this.pennants.fillStyle(colors[i]!,1).fillTriangle(x-5,height-1,x+5,height-1,x,height+6);
      this.pennants.lineStyle(.7,0x3d4739,1).strokeTriangle(x-5,height-1,x+5,height-1,x,height+6);
    }
  }

  show(phase:CafeFrontPhase,reveal=false){
    if(phase===this.phase)return;
    this.phase=phase;
    const active=phase!=='collecting',open=phase==='open';
    this.plaque.clear().setVisible(active);
    this.title.setVisible(active).setText(open?'CAFÉ IS OPEN':'OPENING SOON');
    if(active){
      this.plaque.fillStyle(open?0x355c4b:0x754f3a,1).fillRoundedRect(0,0,162,28,2);
      this.plaque.lineStyle(2,0x343c36,1).strokeRoundedRect(0,0,162,28,2);
      this.plaque.lineStyle(.8,0xc6ad79,1).strokeRoundedRect(4,4,154,20,2);
      this.plaque.fillStyle(0xe5c788).fillCircle(12,14,1.3).fillCircle(150,14,1.3);
    }
    this.settle();
    this.pennants.setVisible(open);
    if(open&&reveal){
      this.reveals++;
      this.pennants.setScale(1,.3);
      this.scene.tweens.add({targets:this.pennants,scaleY:1,duration:620,ease:'Quad.easeOut'});
    }
  }

  settle(){
    this.scene.tweens.killTweensOf(this.pennants);
    this.pennants.setScale(1);
  }

  syncOcclusion(){
    const alpha=this.building.alpha;
    if(this.plaque.alpha===alpha)return;
    this.plaque.setAlpha(alpha);
    this.title.setAlpha(alpha);
    this.pennants.setAlpha(alpha);
  }

  metrics(){
    return {phase:this.phase,text:this.title.visible?this.title.text:'THE ALMOST OPEN CAFÉ',
      pennants:this.pennants.visible,reveals:this.reveals,pennantScale:this.pennants.scaleY};
  }
}
