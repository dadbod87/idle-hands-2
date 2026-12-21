import {ValveMotion} from '../art/valve-motion.ts';
import {archiveStacks} from './ArchiveStacks.ts';
import {pathLight,worksPortal} from './WorksLights.ts';
import {collectorSteps} from '../art/collector-steps.ts';
import {collectorFloor} from './CollectorFloor.ts';
import {exposedShell} from '../game/lower-target.ts';
import {LowerFall} from './LowerFall.ts';
import {boilerPose,paintCollector,type CollectorPose} from './Collector.ts';
import {chargeLane} from './ChargeLane.ts';
import {lowerRecoverySite} from '../game/lower-recovery.ts';
import {ANNEX_STOPS,emptyAnnex,type SurveyAnnex} from '../game/survey-annex.ts';
import type Phaser from 'phaser';
import {paintPumpworksMasonry} from './PumpworksMasonry.ts';
import {COLLECTOR_BELL, COLLECTOR_SALVAGE_TRAY, levelFor, LANDING_BENCH, LOWER_ROOMS, LOWER_WORLDS, SALVAGE_TRAY_ART, SLUICE_WAYMARKS, WHEELHOUSE_CATWALK, WHEELHOUSE_GUIDE, type LowerRoom} from '../game/lower-pumpworks-room.ts';
import {clearedField, distance, enemiesIn, LOWER_ENEMIES, LOWER_LOOT, PRESSURE_RADIUS, SWEEP_HALF_ANGLE, SWEEP_RADIUS,
  sweepHeading, type LowerClaim, type LowerEnemyId, type LowerView} from '../game/lower-pumpworks.ts';
import {clearSegment, TILE, type Point} from '../game/world.ts';

const outline=0x2e3b33;
const stone={safe:0x998668,work:0xa38a62,water:0x56807a,danger:0x906d5a};
const chamberFinishes:Partial<Record<string,{surface:'wood'|'brick'|'plates';tone:number}>>={
  Stores:{surface:'wood',tone:0xa88a64},
  'Lower walking bridge':{surface:'wood',tone:0x97886a},
  'Survey Annex':{surface:'plates',tone:0x748878},
  'Silt kiln':{surface:'brick',tone:0xa77458},
  'Valve gallery':{surface:'plates',tone:0x7c8c81},
  'Flooded archive':{surface:'plates',tone:0x648b80},
};
const pixel=(n:number)=>(n+.5)*TILE;
const CHEST_REVEAL_MS=600;
// Damp light on the paving, kept off the gold path and behind every warning.
const waterLights={
  'pumpworks-depths':[{x:41.3,y:21.8},{x:46.8,y:27.6},{x:48.9,y:20.1},{x:50.9,y:25.8},{x:48.5,y:12.2}],
  'pumpworks-sluice':[{x:11.8,y:11.5},{x:14.7,y:16.2},{x:21.5,y:9.4},{x:23,y:18.5}],
} satisfies Record<LowerRoom,readonly Point[]>;
type MitePose='still'|'scuttle-left'|'scuttle-right'|'coiled'|'open';
type ChestAppearance='closed'|'locked'|'open';
type FoeArt={ink:Phaser.GameObjects.Graphics;label:Phaser.GameObjects.Text;appearance?:string};

function escapeArrow(cue:Phaser.GameObjects.Graphics,feet:Point,step:Point){
 const x=pixel(step.x),y=pixel(step.y),a=Math.atan2(step.y-feet.y,step.x-feet.x);
 const u=Math.cos(a),v=Math.sin(a);
 cue.fillStyle(0x173839,.92).fillCircle(x,y,13);
 cue.lineStyle(1.75,0x9bffdf,.95).strokeCircle(x,y,13);
 for(const d of [0,6]){
  cue.lineStyle(2.6,0xa4ffdf,1).beginPath()
   .moveTo(x+(d-5)*u+5*v,y+(d-5)*v-5*u)
   .lineTo(x+d*u,y+d*v)
   .lineTo(x+(d-5)*u-5*v,y+(d-5)*v+5*u).strokePath();
 }
}

function hardware(brush:Phaser.GameObjects.Graphics,x:number,y:number,w:number,h:number,fill:number){
  brush.fillStyle(outline,1).fillRoundedRect(x-3,y-3,w+6,h+6,3);
  brush.fillStyle(fill,1).fillRoundedRect(x,y,w,h,2);
  brush.fillStyle(0xffedbd,.46).fillRect(x+2,y+1,w-4,2).fillRect(x+1,y+3,2,h-6);
  brush.fillStyle(0x191c26,.36).fillRect(x+1,y+h-4,w-2,4).fillRect(x+w-4,y+2,4,h-6);
}

function diamond(ink:Phaser.GameObjects.Graphics,x:number,y:number,radius:number,color:number,alpha:number){
  ink.fillStyle(color,alpha).beginPath().moveTo(x,y-radius)
    .lineTo(x+radius*.7,y).lineTo(x,y+radius).lineTo(x-radius*.7,y).closePath().fillPath();
}

export class LowerWorksArt {
  private readonly fall:LowerFall;
  private readonly valve=new ValveMotion();
  private archiveDial?:Phaser.GameObjects.Graphics;
  private readonly floor:Phaser.GameObjects.Graphics;
  private annex?:Phaser.GameObjects.Graphics;
  private readonly waterLight:Phaser.GameObjects.Graphics;
  private wheel?:Phaser.GameObjects.Graphics;
  private waterPhase:number|null=null;
  private readonly ward:Phaser.GameObjects.Graphics;
  private readonly ground:Phaser.GameObjects.Graphics;
  private readonly brace:Phaser.GameObjects.Graphics;
  private readonly recoveryPack:Phaser.GameObjects.Graphics;
  private readonly residentMark:Phaser.GameObjects.Graphics;
  private readonly cue:Phaser.GameObjects.Graphics;
  private readonly chestGlint:Phaser.GameObjects.Graphics;
  private chestReveal:{kind:LowerClaim;point:Point;startedAt:number}|null=null;
  private lastRevealedChest:LowerClaim|null=null;
  private readonly landmarks:Array<{label:Phaser.GameObjects.Text;point:Point;offset:number}>=[];
  private readonly labels:Phaser.GameObjects.Text[]=[];
  private readonly foes=new Map<LowerEnemyId,FoeArt>();
  private readonly chests:Array<{kind:LowerClaim;ink:Phaser.GameObjects.Graphics;label:Phaser.GameObjects.Text;point:Point;appearance:ChestAppearance|null}>=[];
  private lastView:LowerView|null=null;
  private lastReducedMotion=false;
  private mitePose:MitePose|null=null;
  private strikeReadyMark=false;
  private miteFoot:Point|null=null;
  private miteDistance=0;
  private boilerFoot:Point|null=null;
  private stride=0;
  private bellLabel?:Phaser.GameObjects.Text;
  private tray?:{label:Phaser.GameObjects.Text;part:Phaser.GameObjects.Graphics};
  constructor(private readonly scene:Phaser.Scene, private readonly room:LowerRoom){
    this.fall=new LowerFall(scene);
    this.floor=scene.add.graphics().setDepth(-1000);
    this.waterLight=scene.add.graphics().setDepth(-999).setVisible(false);
    this.cue=scene.add.graphics().setDepth(0);
    this.chestGlint=scene.add.graphics().setVisible(false);
    this.ward=scene.add.graphics().setVisible(false);
    this.ground=scene.add.graphics().setVisible(false);
    this.brace=scene.add.graphics().setVisible(false);
    this.residentMark=scene.add.graphics().setVisible(false);
    this.recoveryPack=scene.add.graphics().setVisible(false);
    this.recoveryPack.fillStyle(outline,.34).fillEllipse(0,1,36,12);
    hardware(this.recoveryPack,-14,-18,28,16,0x967250);
    this.recoveryPack.fillStyle(0xd8bd90,1).fillRect(-10,-15,20,9);
    this.recoveryPack.lineStyle(2,outline,1).strokeRoundedRect(-5,-23,10,7,3);
    this.recoveryPack.lineStyle(2,0x694a35,1).lineBetween(0,-16,0,-5);
    this.recoveryPack.fillStyle(0xe8cd7e,1).fillCircle(0,-9,2);
    // Open foot brackets stay distinct from the enemy's rectangular opening cue.
    for(const [weight,color] of [[5,outline],[2,0xf9efcb]] as const){
      this.residentMark.lineStyle(weight,color,1);
      for(const side of [-1,1]){
        this.residentMark.beginPath().moveTo(side*23,3)
          .lineTo(side*23,9).lineTo(side*13,12).strokePath();
      }
    }
    // The low shield marker leaves the resident, the Ward ring and the enemy warning readable.
    this.brace.fillStyle(outline,1).beginPath().moveTo(-10,3).lineTo(0,1)
      .lineTo(10,3).lineTo(9,13).lineTo(0,20).lineTo(-9,13).closePath().fillPath();
    this.brace.fillStyle(0xc5dfc3,1).beginPath().moveTo(-7,5).lineTo(0,4)
      .lineTo(7,5).lineTo(6,12).lineTo(0,16).lineTo(-6,12).closePath().fillPath();
    this.brace.lineStyle(1.5,outline,1).lineBetween(0,6,0,13);
    this.ward.lineStyle(5,outline,.95).strokeEllipse(0,-24,47,55);
    this.ward.lineStyle(2,0xd8ede2,1).strokeEllipse(0,-24,47,55);
    this.ward.lineBetween(-5,-49,5,-49).lineBetween(0,-54,0,-44);
    this.ground.lineStyle(3,0x304b41,1).strokeEllipse(0,0,57,32);
    this.ground.lineStyle(2,0xe4eac4,1).strokeEllipse(0,0,51,26);
    this.ground.lineBetween(-12,11,12,11).lineBetween(-7,15,7,15);
    for(const id of enemiesIn(room)){
      const enemy=LOWER_ENEMIES[id],{x,y}=enemy.origin;
      this.foes.set(id,{ink:scene.add.graphics(),label:this.label(pixel(x),pixel(y)+16,enemy.name).setVisible(false)});
    }
    const {world,spaces,passages,markers}=levelFor(room);
    this.floor.fillStyle(0x20312f,1).fillRect(0,0,world.width*TILE,world.height*TILE);
    for(const space of spaces)this.paintChamber(space);
    const corridor=new Set<number>();
    for(const [left,top,width,height] of passages){
      for(let y=top;y<top+height;y++)for(let x=left;x<left+width;x++){
        const tile=y*world.width+x;
        if(corridor.has(tile)||spaces.some(({bounds:[a,b,w,h]})=>x>=a&&x<a+w&&y>=b&&y<b+h))continue;
        corridor.add(tile);
        const color=(x+y)%5===0?0x82816a:0x7b795f;
        this.floor.fillStyle(color,1).fillRect(x*TILE,y*TILE,TILE,TILE);
        this.floor.lineStyle(1,0x3a473b,.27).lineBetween(x*TILE,y*TILE,x*TILE,(y+1)*TILE);
      }
    }
    paintPumpworksMasonry(this.floor,room);
    const stacks=spaces.find(s=>s.name==='Flooded archive');
    if(stacks){
      const [left,top,w,h]=stacks.bounds;
      const east=(left+w)*TILE,south=(top+h)*TILE;
      archiveStacks(this.floor,east,south,w*TILE,h*TILE);
      this.archiveDial=scene.add.graphics().setPosition(east+25,top*TILE+172).setDepth(-998);
      this.archiveDial.fillStyle(0x733022).fillTriangle(-2,2,2,2,0,-12).fillCircle(0,0,3);
    }
    this.paintStripes();
    for(const marker of markers){
      const x=pixel(marker.point.x),y=pixel(marker.point.y);
      if(marker.kind==='door'){
        worksPortal(this.floor,x,y,marker.id.startsWith('lift'));
        const name=marker.id==='exit'?'Upper Pumpworks':marker.name;
        this.landmark(marker.point,name,19);
      }
      const claim=marker.id==='store-chest'?'tool-chest':marker.id==='mite-cache'?'mite-cache':marker.id==='collector-chest'?'collector-reward':
        marker.id==='kiln-chest'||marker.id==='archive-chest'?marker.id:null;
      if(claim)this.chests.push({
        kind:claim,point:marker.point,ink:scene.add.graphics(),label:this.label(x,y+17,LOWER_LOOT[claim].name).setVisible(false),
        appearance:null,
      });
    }
    if(room===LOWER_ROOMS[0]){
      const x=pixel(LANDING_BENCH.point.x),y=pixel(LANDING_BENCH.point.y);
      this.floor.fillStyle(outline,.3).fillEllipse(x+4,y+4,72,16);
      hardware(this.floor,x-26,y-23,52,19,0xae7750);
      this.floor.lineStyle(2,0x654531,1).lineBetween(x-24,y-14,x+24,y-14);
      pathLight(this.floor,x-27,y-14);
      hardware(this.floor,x+5,y-27,16,13,0x76503a);
      this.floor.fillStyle(0xfce2ad).fillRect(x+7,y-25,12,8);
      this.floor.fillStyle(outline,1).fillRect(x-19,y-5,5,8).fillRect(x+14,y-5,5,8);
      this.landmark(LANDING_BENCH.point,LANDING_BENCH.name,8);
      this.drawSign({x:15.1,y:25.4},'Stores / stairs →');
      this.drawSign({x:11.4,y:20.2},'Gallery ↑');
      this.drawSign({x:43.2,y:23.9},'Stairs ↗');
      this.drawSign({x:28.6,y:22},'Survey Annex ↑');
      this.annex=scene.add.graphics().setDepth(-998);
      this.drawAnnex(emptyAnnex);
      for(const stop of Object.values(ANNEX_STOPS))this.landmark(stop.point,stop.name,20);

    }else{
      this.drawSign({x:23.8,y:28.2},'Kiln →');
      this.drawSign({x:17.4,y:23.2},'Spillway ↑');
      this.drawWheelhouse();
      const x=pixel(COLLECTOR_BELL.point.x),y=pixel(COLLECTOR_BELL.point.y);
      hardware(this.floor,x-12,y-27,24,28,0x77634d);
      this.floor.fillStyle(0xd4a456,1).fillCircle(x,y-17,7).fillRect(x-9,y-16,18,5);
      this.floor.fillStyle(0x563b2b,1).fillCircle(x,y-9,2.5);
      this.bellLabel=this.label(x,y+12,COLLECTOR_BELL.name).setVisible(false);
      const trayX=pixel(SALVAGE_TRAY_ART.x),trayY=pixel(SALVAGE_TRAY_ART.y);
      hardware(this.floor,trayX-16,trayY-23,32,21,0x78684d);
      this.floor.fillStyle(0x534d3c,1).fillRect(trayX-13,trayY-20,26,10);
      this.floor.fillStyle(0xcfb17f,1).fillRect(trayX-13,trayY-4,26,3).fillRect(trayX-5,trayY-8,10,2);
      const part=scene.add.graphics().setDepth(trayY).setVisible(false);
      part.fillStyle(outline,1).fillCircle(trayX,trayY-16,7);
      part.fillStyle(0xe4c581,1).fillCircle(trayX,trayY-16,5);
      part.fillStyle(outline,1).fillCircle(trayX,trayY-16,2);
      this.tray={part,label:this.label(trayX,trayY+12,COLLECTOR_SALVAGE_TRAY.name).setVisible(false)};
    }
  }
  drawAnnex(state:SurveyAnnex){
    const ink=this.annex;
    if(!ink)return;
    ink.clear();
    const positions=Object.fromEntries(Object.entries(ANNEX_STOPS).map(([id,{point}])=>
      [id,{x:pixel(point.x),y:pixel(point.y)}]));
    const desk=positions.permit;
    hardware(ink,desk.x-34,desk.y-14,68,21,0x6d7668);
    ink.fillStyle(state.permit?0x535c4e:state.intake&&state.drain?0xf1d488:0x8b9b80,1)
      .fillRect(desk.x-16,desk.y-11,32,9);
    for(const key of ['intake','drain'] as const){
      const {x,y}=positions[key],done=state[key];
      const channel=done?0xa8d5bd:0x68837a;
      ink.lineStyle(12,outline,1).lineBetween(x,y-12,x,desk.y-8).lineBetween(x,desk.y-8,desk.x,desk.y-8);
      ink.lineStyle(6,channel,1).lineBetween(x,y-12,x,desk.y-8).lineBetween(x,desk.y-8,desk.x,desk.y-8);
      hardware(ink,x-22,y-20,44,27,0x6e7462);
      ink.fillStyle(outline,1).fillCircle(x,y-9,13);
      ink.lineStyle(3,0xe3bd77,1).strokeCircle(x,y-9,10);
      if(done){
        ink.lineStyle(3,0xe0ecd1,1).lineBetween(x-5,y-9,x-1,y-4).lineBetween(x-1,y-4,x+6,y-15);
      }else ink.lineStyle(3,0xd4a66b,1).lineBetween(x-8,y-9,x+8,y-9).lineBetween(x,y-17,x,y-1);
    }
  }
  private paintChamber({name,kind,bounds:[left,top,width,height]}:ReturnType<typeof levelFor>['spaces'][number]){
    const x=left*TILE,y=top*TILE,w=width*TILE,h=height*TILE,ink=this.floor;
    const finish=chamberFinishes[name];
    const wood=finish?.surface==='wood';
    const brick=finish?.surface==='brick';
    const plates=finish?.surface==='plates';
    ink.fillStyle(outline,1).fillRoundedRect(x-5,y-5,w+10,h+10,6);
    if(name==='Collector chamber')return collectorFloor(ink,x,y,w,h);
    ink.fillStyle(finish?.tone??stone[kind],1).fillRect(x,y,w,h);
    // Paint a shallow return at the wall. Keep the walking surface free of
    // bright bands that could read as warning rings or trail markings.
    for(const edge of [5,12,23]){
      ink.fillStyle(0x1b1b25,.085).fillRect(x,y,w,edge)
        .fillRect(x,y+edge,edge,h-edge).fillRect(x+w-edge,y+edge,edge,h-edge);
    }
    ink.fillStyle(0xf3cc95,.25).fillRect(x+1,y+h-3,w-2,2);
    if(kind==='safe'&&!wood){
      // Stagger the flagstones. Pairs of lit and dark edges pick up the low lamps.
      for(let row=0;row<height;row++){
        const ty=y+row*TILE;
        for(let col=-(row%2);col<width;col+=2){
          const tx=x+Math.max(0,col)*TILE;
          const span=(Math.min(width,col+2)-Math.max(0,col))*TILE;
          const seed=(row*13+col*7+11)%9;
          ink.fillStyle(outline,.22).fillRoundedRect(tx,ty,span,TILE,3);
          ink.fillStyle(seed<3?0x947f62:seed<6?0x9d896c:0xa68f6f,1)
            .fillRoundedRect(tx+1,ty+1,span-2,TILE-3,3);
          ink.fillStyle(0xffedbb,.25).fillRect(tx+4,ty+1,span-8,1);
          ink.fillStyle(0x45362c,.23).fillRect(tx+3,ty+TILE-3,span-6,2);
          if(seed<4)ink.fillStyle(outline,.23).fillEllipse(tx+9,ty+11,5,2).fillCircle(tx+15,ty+8,1);
        }
      }
      return;
    }
    if(wood||brick){
      const course=wood?16:12,length=wood?113:46;
      for(let row=0;row*course<h;row++){
        const from=y+row*course,depth=Math.min(course,y+h-from);
        ink.fillStyle(row%2?0x392f24:0xf8dcab,.07).fillRect(x,from,w,depth);
        ink.lineStyle(1,0x4c4134,.38).lineBetween(x,from,x+w,from);
        if(depth>2)ink.fillStyle(0xffeac1,.16).fillRect(x,from+1,w,1);
        for(let joint=x+length-(row%2?length*.5:0);joint<x+w;joint+=length){
          ink.lineBetween(joint,from,joint,from+depth);
          if(wood&&joint+9<x+w){
            ink.fillStyle(outline,.46).fillCircle(joint+5,from+5,1.5);
            ink.fillStyle(0xf8d4a0,.36).fillRect(joint+4,from+4,2,1);
          }
        }
      }
      return;
    }
    for(let row=0;row<height;row++)for(let column=0;column<width;column++){
      const tx=x+column*TILE,ty=y+row*TILE;
      ink.fillStyle((row+column)%2?0xefdfb1:0x352f27,plates ? .055 : .10).fillRect(tx+1,ty+1,TILE-2,TILE-2);
      if(plates){
        ink.lineStyle(1,outline,.24).strokeRect(tx+.5,ty+.5,TILE-1,TILE-1);
        ink.fillStyle(0xffeab8,.22).fillRect(tx+2,ty+1,TILE-4,1).fillRect(tx+1,ty+2,1,TILE-4);
        ink.fillStyle(0x182330,.20).fillRect(tx+2,ty+TILE-3,TILE-3,2).fillRect(tx+TILE-3,ty+2,2,TILE-5);
        if((row+column)%2===0){
          ink.fillStyle(outline,.52).fillCircle(tx+5,ty+5,2).fillCircle(tx+TILE-5,ty+TILE-5,2);
          ink.fillStyle(0xf3dbac,.68).fillCircle(tx+4.5,ty+4.5,1).fillCircle(tx+TILE-5.5,ty+TILE-5.5,1);
        }
        if((row*13+column*7)%9===0){
          ink.lineStyle(1,0xffe1ab,.22).lineBetween(tx+9,ty+17,tx+16,ty+11).lineBetween(tx+14,ty+17,tx+17,ty+14);
        }
      }else if((row*13+column*7)%11===0)ink.fillStyle(outline,.30).fillRect(tx+10,ty+8,8,2);
    }
    if(kind==='water'){
      // Shallow water follows the chamber lip. It leaves the middle route and warnings clear.
      ink.fillStyle(0x2d4944,.22).fillRect(x,y,w,14);
      ink.lineStyle(1,0xb4c6a5,.55).lineBetween(x,y+14,x+w,y+14);
      for(let i=1;i<width;i++){
        const sx=x+i*TILE+((i*7)%23-11),sy=y+6+(i%3)*3;
        ink.lineStyle(1,0xc0d0af,.44).lineBetween(sx-8,sy,sx-2,sy+1).lineBetween(sx-2,sy+1,sx+9,sy);
      }
    }
  }
  private drawWheelhouse(){
    const ink=this.floor;
    for(const [x,y,w,h] of WHEELHOUSE_CATWALK){
      ink.fillStyle(0x8b7755,1).fillRect(x*TILE,y*TILE,w*TILE,h*TILE);
      for(let row=0;row<h*2;row++){
        const left=x*TILE,top=y*TILE+row*TILE/2,width=w*TILE;
        ink.fillStyle(row%3===0?0xf7d28e:0x502c23,.10).fillRect(left,top,width,TILE/2);
        ink.fillStyle(outline,.48).fillRect(left,top,width,2);
        ink.fillStyle(0xfbe2ae,.33).fillRect(left+2,top+2,width-4,1);
        for(let offset=9;offset<width-12;offset+=TILE*2){
          const u=left+offset;
          ink.fillStyle(0x4e3225,.35).fillRect(u,top+5+(row*3)%7,14+row%8,1);
          ink.fillStyle(0x332b27,.62).fillCircle(u,top+8,1.5);
          ink.fillStyle(0xffdb98,.58).fillCircle(u-.4,top+7.4,.8);
        }
      }
    }
    // Leave the inside of each turn and each mouth open at the rail.
    const rails=[
      [29.12,16.6,29.12,22.88],[31.88,16.6,31.88,20.88],
      [31.88,20.88,36.88,20.88],[29.12,23.88,33.88,23.88],
      [33.88,23.88,33.88,24.85],[36.88,20.88,36.88,24.85],
    ] as const;
    for(const [x,y,toX,toY] of rails){
      ink.lineStyle(7,0x291b20,.33).lineBetween(x*TILE+3,y*TILE+4,toX*TILE+3,toY*TILE+4);
      ink.lineStyle(6,outline,1).lineBetween(x*TILE,y*TILE,toX*TILE,toY*TILE);
      ink.lineStyle(2,0xc59a68,1).lineBetween(x*TILE,y*TILE,toX*TILE,toY*TILE);
      ink.fillStyle(0xddb88a,1).fillCircle(x*TILE,y*TILE,3).fillCircle(toX*TILE,toY*TILE,3);
    }
    const x=pixel(33.1),y=pixel(19.35);
    // Axle and reflected light stay fixed while the slats turn behind them.
    ink.fillStyle(0x142523,.62).fillEllipse(x+4,y+22,91,54);
    ink.fillStyle(0x396763,.9).fillEllipse(x,y+28,96,25);
    ink.fillStyle(outline,1).fillCircle(x,y+3,43);
    ink.fillStyle(0x633e30,1).fillCircle(x,y+3,40);
    ink.fillStyle(0x315951,1).fillCircle(x,y,33);
    ink.fillStyle(0x152d32,.47).fillEllipse(x,y-6,63,49);
    const wheel=this.wheel=this.scene.add.graphics().setPosition(x,y).setDepth(-998);
    wheel.lineStyle(13,outline,1).strokeCircle(0,0,36);
    wheel.lineStyle(8,0xb3794b,1).strokeCircle(0,0,36);
    wheel.lineStyle(2,0xe4b575,1).strokeCircle(0,0,38);
    for(let spoke=0;spoke<8;spoke++){
      const angle=spoke*Math.PI/4,u=Math.cos(angle),v=Math.sin(angle);
      wheel.lineStyle(8,outline,1).lineBetween(0,0,u*35,v*35);
      wheel.lineStyle(5,0xbd8957,1).lineBetween(0,0,u*36,v*36);
      wheel.lineStyle(1.5,0xf6c889,1).lineBetween(v,-u,u*35+v,v*35-u);
      wheel.fillStyle(outline,1).fillCircle(u*36,v*36,3);
      wheel.fillStyle(0xf5d18d,1).fillCircle(u*36,v*36,1.6);
    }
    const axle=this.scene.add.graphics().setDepth(-997);
    axle.fillStyle(outline,1).fillCircle(x,y,12);
    axle.fillStyle(0xb27c45,1).fillCircle(x,y,9);
    axle.fillStyle(0xf2ca7f,1).fillCircle(x-1,y-2,7);
    axle.fillStyle(outline,1).fillCircle(x,y,4);
    axle.fillStyle(0xffedc4,1).fillCircle(x-4,y-5,2);
    axle.lineStyle(2,0xffdaa1,.78).beginPath().arc(x,y,39,3.45,4.85).strokePath();
    axle.lineStyle(2,0xaddacc,.68).lineBetween(x-44,y+29,x-30,y+29)
      .lineBetween(x-35,y+34,x-26,y+34).lineBetween(x+26,y+33,x+40,y+33);
    this.paintRoute(WHEELHOUSE_GUIDE,0xf4d19e);
    this.drawSign({x:29.8,y:16.8},'Wheelhouse ↓');
    this.drawSign({x:37.2,y:24.55},'Spillway ↑');
  }
  private label(x:number,y:number,text:string){
    const label=this.scene.add.text(x,y,text,{
      fontFamily:'Georgia,serif',fontSize:13,color:'#fff2ca',backgroundColor:'#193c38',fontStyle:'bold',
      padding:{x:6,y:3},
    }).setOrigin(.5,0).setDepth(y+3);
    this.labels.push(label);
    return label;
  }
  keepLabelsReadable(zoom:number){
    const scale=Math.max(1,1/zoom);
    for(const label of this.labels)label.setScale(scale);
  }
  private drawSign(point:Point,text:string){
    const x=pixel(point.x),y=pixel(point.y);
    this.floor.fillStyle(0x594d36,1).fillRect(x-4,y-22,7,27);
    this.label(x,y-27,text);
  }
  private paintStripes(){
    const route:Array<[number,number]>=this.room===LOWER_ROOMS[0]?
      SLUICE_WAYMARKS.map(({x,y})=>[x+.5,y+.5]):
      [[18.5,29.5],[18.5,14.5],[35.5,14.5]];
    this.paintRoute(route,0xf4d58a);
    const lamps=this.room===LOWER_ROOMS[0]?[[8,26],[12,19],[12,11],[24,9],[39,9],[49,10]]:[[18,33],[19,27],[18,21],[18,14],[30,13]];
    for(const [x,y] of lamps){
      const cx=pixel(x!),cy=pixel(y!);
      pathLight(this.floor,cx,cy);
    }
  }
  private paintRoute(route:readonly (readonly [number,number])[],ink:number){
    this.floor.lineStyle(3,ink,.95);
    for(let index=1;index<route.length;index++){
      const [a,b]=route[index-1]!,[x,y]=route[index]!;
      const dx=(x-a)*TILE,dy=(y-b)*TILE,length=Math.hypot(dx,dy);
      for(let step=0;step<length;step+=18){
        const start=step/length,end=Math.min(length,step+10)/length;
        this.floor.lineBetween(a*TILE+dx*start,b*TILE+dy*start,a*TILE+dx*end,b*TILE+dy*end);
      }
    }
  }
  revealChest(kind:string){
    const chest=this.chests.find(item=>item.kind===kind);
    if(!chest)return false;
    this.chestReveal={kind:chest.kind,point:chest.point,startedAt:performance.now()};
    this.lastRevealedChest=chest.kind;
    return true;
  }
  waterLightState(){return this.waterLight.visible?this.waterPhase:null;}
  paintWaterLight(now:number,reduced:boolean){
    const frame=this.scene.cameras.main.worldView;
    if(this.wheel){
      const wheel=this.wheel;
      const visible=wheel.x+48>=frame.left&&wheel.x-48<=frame.right&&wheel.y+48>=frame.top&&wheel.y-48<=frame.bottom;
      if(wheel.visible!==visible)wheel.setVisible(visible);
      if(visible)wheel.setRotation(reduced?0:now*Math.PI/12000);
    }
    const anchors=waterLights[this.room];
    const near=anchors.some(({x,y})=>frame.contains(pixel(x),pixel(y)));
    if(this.waterLight.visible!==near)this.waterLight.setVisible(near);
    if(!near)return;
    const phase=reduced?0:1+Math.floor(now/140)%50;
    if(phase===this.waterPhase)return;
    this.waterPhase=phase;
    const ink=this.waterLight.clear();
    for(const [index,point] of anchors.entries()){
      const x=pixel(point.x),y=pixel(point.y);
      const shimmer=.5+.5*Math.sin(phase*Math.PI/25+index*1.7);
      const width=13+shimmer*9;
      ink.fillStyle(0x9dd3be,.16).fillEllipse(x,y+1,57,12);
      ink.lineStyle(1.5,0xcae5cd,.32+shimmer*.18);
      ink.lineBetween(x-width,y,x-3,y-1).lineBetween(x+2,y-1,x+width,y);
      ink.lineBetween(x-6,y+5,x+13,y+4);
    }
  }
  braceActive(){return this.brace.visible;}
  groundActive(){return this.ground.visible;}
  residentMarkActive(){return this.residentMark.visible;}
  chestReward(){return {kind:this.lastRevealedChest,visible:this.chestGlint.visible};}
  paintChestReward(reduced:boolean){
    const reveal=this.chestReveal;
    if(!reveal)return;
    const progress=(performance.now()-reveal.startedAt)/CHEST_REVEAL_MS;
    if(progress>=1||reduced){
      this.chestReveal=null;
      this.chestGlint.clear().setVisible(false);
      return;
    }
    const x=pixel(reveal.point.x),y=pixel(reveal.point.y),ink=this.chestGlint;
    const spread=1-(1-progress)**2,alpha=1-progress*.93;
    const gilded=reveal.kind==='collector-reward';
    ink.clear().setVisible(true).setDepth(y+2);
    for(const [side,rise,size] of [[-1,11,5],[0,20,7],[1,8,4]]){
      const cx=x+side*(9+12*spread),cy=y-37-rise*spread;
      const radius=size+(gilded?2:0);
      diamond(ink,cx,cy,radius+1.5,outline,alpha);
      diamond(ink,cx,cy,radius,gilded?0xffe5a0:0xf3d5a5,alpha);
    }
  }
  chestLabels(){
    return this.chests.flatMap(({label,appearance})=>label.visible?[{text:label.text,appearance,bounds:label.getBounds()}]:[]);
  }
  private landmark(point:Point,name:string,offset:number){
    const label=this.label(pixel(point.x),pixel(point.y)+offset,name);
    this.landmarks.push({point,label,offset});
  }
  private positionLandmarkLabel(label:Phaser.GameObjects.Text,point:Point,feet:Point,belowOffset:number){
    const camera=this.scene.cameras.main,frame=camera.worldView,margin=6/camera.zoom;
    const x=pixel(point.x),y=pixel(point.y),widthNeeded=label.displayWidth+margin*2;
    const visible=distance(feet,point)<6&&frame.contains(x,y-12)&&widthNeeded<=frame.width;
    if(label.visible!==visible)label.setVisible(visible);
    if(!visible)return;
    const inset=widthNeeded/2;
    const textX=Math.min(frame.right-inset,Math.max(x,frame.left+inset));
    const below=y+belowOffset,above=y-54-label.displayHeight;
    const bottom=frame.bottom-margin-label.displayHeight;
    const textY=Math.max(frame.top+margin,below<=bottom?below:above);
    if(label.x!==textX||label.y!==textY)label.setPosition(textX,textY);
  }
  private drawChests(view:LowerView|null,feet:Point){
    for(const chest of this.chests){
      const loot=LOWER_LOOT[chest.kind];
      const appearance=view?.progress[loot.field]?'open':loot.guard&&!view?.progress[loot.guard]?'locked':'closed';
      const suffix=appearance==='open'?' · empty':appearance==='locked'?' · locked':'';
      const label=loot.name+suffix;
      if(chest.label.text!==label)chest.label.setText(label);
      this.positionLandmarkLabel(chest.label,chest.point,feet,17);
      if(chest.appearance===appearance)continue;
      chest.appearance=appearance;
      const x=pixel(chest.point.x),y=pixel(chest.point.y);
      const width=chest.kind==='collector-reward'?54:44;
      const wood=chest.kind==='collector-reward'?0x996448:0xb28350;
      const edge=x-width/2;
      const ink=chest.ink.clear().setDepth(y);
      ink.fillStyle(outline,.26).fillEllipse(x,y+3,width+16,13);
      if(chest.kind==='mite-cache'){
        hardware(ink,x-15,y-20,30,17,0x728373);
        ink.fillStyle(0x434e40,1).fillRoundedRect(x-12,y-18,24,9,3);
        ink.lineStyle(1,0xa5a588,1).lineBetween(x-12,y-7,x+12,y-7);
        if(appearance==='locked')ink.fillStyle(0x343b31,1).fillRect(x-3,y-14,6,8);
        if(appearance==='closed'){
          ink.lineStyle(3,0xefce86,1).strokeCircle(x-4,y-13,4).lineBetween(x,y-11,x+9,y-7);
          ink.lineBetween(x+6,y-8,x+8,y-12);
        }
        continue;
      }
      if(appearance==='open'){
        // The raised lid, visible interior and lowered front make the empty shape distinct.
        hardware(ink,edge+2,y-45,width-4,19,wood);
        ink.fillStyle(0x604835,1).fillRoundedRect(edge+6,y-42,width-12,12,2);
        ink.fillStyle(0xd2a276,1).fillRect(edge+8,y-40,width-16,2);
        hardware(ink,edge,y-26,width,26,wood);
        ink.fillStyle(0x3e352b,1).fillRoundedRect(edge+3,y-24,width-6,11,2);
        ink.fillStyle(0xd2a276,1).fillRect(edge+2,y-13,width-4,3);
        ink.fillStyle(outline,1).fillRect(x-4,y-12,8,7);
        ink.fillStyle(0xbda16d,1).fillRect(x-3,y-11,6,4);
        continue;
      }
      hardware(ink,edge,y-25,width,26,wood);
      ink.fillStyle(0xd1a579,1).fillRect(edge+4,y-22,width-8,4);
      ink.fillStyle(outline,1).fillRect(edge,y-15,width,3);
      ink.fillStyle(0x654c39,1).fillRect(edge+4,y-25,3,26).fillRect(edge+width-7,y-25,3,26);
      if(appearance==='locked'){
        ink.lineStyle(5,outline,1).strokeCircle(x,y-19,5);
        ink.lineStyle(2,0xc4c7b4,1).strokeCircle(x,y-19,5);
        ink.fillStyle(outline,1).fillRoundedRect(x-7,y-17,14,13,2);
        ink.fillStyle(0xc4c7b4,1).fillRoundedRect(x-5,y-15,10,9,2);
        ink.fillStyle(outline,1).fillCircle(x,y-11,1.5);
      }else{
        ink.fillStyle(outline,1).fillRoundedRect(x-5,y-18,10,11,2);
        ink.fillStyle(0xf4cc83,1).fillRoundedRect(x-3,y-17,6,8,1);
      }
    }
  }
  miteAppearance(){return this.mitePose;}
  strikeMarkVisible(){return this.strikeReadyMark;}
  private drawMite(art:FoeArt,feet:Point,engaged:boolean,pose:MitePose){
    const x=pixel(feet.x),y=pixel(feet.y);
    const ink=art.ink.clear().setDepth(y);
    const crouch=pose==='coiled',open=pose==='open';
    const carry=crouch?4:open?-3:0;
    const gait=pose==='scuttle-left'?-1:pose==='scuttle-right'?1:0;
    ink.fillStyle(outline,.30).fillEllipse(x,y+1,crouch?47:44,14);
    ink.lineStyle(4,outline,1);
    for(const side of [-1,1])for(let leg=0;leg<3;leg++){
      const lift=gait*(leg===1?-1:1)*side;
      const reach=23-leg+(crouch&&leg===0?5:0)+(open?2:0);
      ink.lineBetween(x+side*12,y-12+leg*4+carry,x+side*reach,y-9+leg*5+lift*3);
    }
    ink.fillStyle(outline,1).fillEllipse(x,y-14+carry,crouch?43:39,crouch?20:24);
    ink.fillStyle(open?0xe5bb78:0x738e64,1).fillEllipse(x,y-15+carry,crouch?35:32,crouch?15:18);
    if(open)ink.lineStyle(1.5,0x805e3c,1).lineBetween(x-8,y-22,x+8,y-22);
    ink.fillStyle(0xe5d894,1).fillCircle(x-6,y-11+carry,4).fillCircle(x+6,y-11+carry,4);
    ink.fillStyle(outline,1).fillCircle(x-6,y-10+carry,1.6).fillCircle(x+6,y-10+carry,1.6);
    art.label.setPosition(x,y+9).setDepth(y+10).setVisible(!engaged);
  }
  private drawCrawler(art:FoeArt,feet:Point,engaged:boolean,opening:boolean,sweepAngle:number|null,stroke:number){
    const x=pixel(feet.x),y=pixel(feet.y);
    const ink=art.ink.clear().setDepth(y);
    ink.fillStyle(outline,.35).fillEllipse(x,y+1,54,16);
    if(sweepAngle!==null){
      // The bronze rake turns into the same lane as the marked fan.
      const dx=Math.cos(sweepAngle),dy=Math.sin(sweepAngle);
      // The rake winds back, then releases only on a confirmed opening.
      // Water trails below the actor, leaving its shell clear for a tap.
      const hubY=y-25,reach=stroke?SWEEP_RADIUS*TILE-5:39;
      const tipX=x+dx*reach,tipY=stroke?y-6+dy*reach:y-43+dy*27;
      if(stroke){
        const start=sweepAngle-2*SWEEP_HALF_ANGLE*stroke;
        for(let i=0;i<3;i++){
          const r=reach-i*10;
          ink.lineStyle(3-i*.6,0xc3f3db,.8-i*.19).beginPath()
            .arc(x,y,r,Math.max(start,sweepAngle-.78+i*.12),sweepAngle).strokePath();
          ink.fillStyle(0xdaf2cf,.82).fillCircle(x+dx*(r+8)-dy*i*6,y+dy*(r+8)+dx*i*6,2.5-i*.35);
        }
      }
      ink.lineStyle(9,outline,1).lineBetween(x,hubY,tipX,tipY);
      ink.lineStyle(5,0x899889,1).lineBetween(x,hubY,tipX,tipY);
      ink.lineStyle(2,0xe4d69b,1).lineBetween(x+dx*14,hubY+dy*14,tipX,tipY);
      for(const d of [-9,0,9]){
        const u=tipX-dy*d,v=tipY+dx*d;
        ink.lineStyle(4,outline).lineBetween(u,v,u+dx*8,v+dy*8);
        ink.lineStyle(2,0xf4cd83).lineBetween(u,v,u+dx*7,v+dy*7);
      }
      ink.lineStyle(9,outline,1).lineBetween(tipX+dy*12,tipY-dx*12,tipX-dy*12,tipY+dx*12);
      ink.lineStyle(5,0xe2ab71,1).lineBetween(tipX+dy*12,tipY-dx*12,tipX-dy*12,tipY+dx*12);
    }
    hardware(ink,x-24,y-14,15,14,0x536760);
    hardware(ink,x+9,y-14,15,14,0x536760);
    hardware(ink,x-17,y-28,34,19,0x7e9d91);
    ink.fillStyle(outline,1).fillCircle(x,y-27,13).fillRect(x-2,y-46,4,21);
    ink.fillStyle(opening||sweepAngle!==null?0xf7dd8c:0xbb7b54,1).fillCircle(x,y-27,9);
    ink.lineStyle(2,outline,1).lineBetween(x-7,y-27,x+7,y-27).lineBetween(x,y-34,x,y-20);
    ink.fillStyle(0xe8d6a7,1).fillCircle(x,y-27,3).fillRect(x-12,y-13,24,3);
    art.label.setPosition(x,y+9).setDepth(y+10).setVisible(!engaged);
  }
  private drawCollector(art:FoeArt,feet:Point,engaged:boolean,pose:CollectorPose,side:number,swing:number,load:number){
    const x=pixel(feet.x),y=pixel(feet.y);
    const ink=art.ink.clear().setDepth(y);
    ink.setPosition(x,y).fillStyle(outline,.40).fillEllipse(0,2,88,23);
    paintCollector(ink,pose,side,swing,load);
    art.label.setPosition(x,y+11).setDepth(y+13).setVisible(!engaged);
  }
  paint(view:LowerView|null,feet:Point,reduced:boolean){
    const current=view?.room===this.room?view:null;
    const warded=!!current?.wardUntil&&current.wardUntil>current.serverAt;
    const grounding=warded&&current.weapon==='stormglass';
    this.ward.setVisible(warded&&!grounding);
    this.ground.setVisible(grounding);
    if(warded)(grounding?this.ground:this.ward).setPosition(pixel(feet.x),pixel(feet.y)).setDepth(pixel(feet.y)+1);
    const foe=current?.enemy;
    const overlapping=!!foe&&Math.abs(foe.position.x-feet.x)<(foe.id==='collector'?1.05:.8)
      &&Math.abs(foe.position.y-feet.y)<1;
    if(this.residentMark.visible!==overlapping)this.residentMark.setVisible(overlapping);
    if(overlapping)this.residentMark.setPosition(pixel(feet.x),pixel(feet.y)).setDepth(pixel(feet.y)+3);
    const braced=current?.braced===true;
    if(this.brace.visible!==braced)this.brace.setVisible(braced);
    if(braced)this.brace.setPosition(pixel(feet.x),pixel(feet.y)).setDepth(pixel(feet.y)+2);
    for(const {label,point,offset} of this.landmarks)this.positionLandmarkLabel(label,point,feet,offset);
    this.drawChests(current,feet);
    if(this.bellLabel)this.positionLandmarkLabel(this.bellLabel,COLLECTOR_BELL.point,feet,12);
    if(this.tray){
      const ready=current?.progress.rematchSalvage?.ready===true||current?.collectorChallenge?.salvagePending===true;
      if(this.tray.part.visible!==ready)this.tray.part.setVisible(ready);
      const label=ready?'Salvage tray · 1 Scrap':COLLECTOR_SALVAGE_TRAY.name;
      if(this.tray.label.text!==label)this.tray.label.setText(label);
      this.positionLandmarkLabel(this.tray.label,SALVAGE_TRAY_ART,feet,12);
    }
    this.fall.paint(this.lastView,current,reduced);
    if(current===this.lastView&&reduced===this.lastReducedMotion)return;
    this.lastView=current;
    this.lastReducedMotion=reduced;
    const site=current?lowerRecoverySite(current.progress.recovery,current.serverAt):undefined;
    const visible=site?.room===this.room;
    this.recoveryPack.setVisible(visible);
    if(visible){
      const point=site.stop.point;
      const parcelOffset=.85;
      const side=[parcelOffset,-parcelOffset].find(dx=>
        clearSegment(this.room,point,{x:point.x+dx,y:point.y},LOWER_WORLDS[this.room]));
      const x=side===undefined?pixel(point.x)+11:pixel(point.x+side);
      const y=pixel(point.y);
      this.recoveryPack.setPosition(x,y).setDepth(y-.5);
    }
    const cue=this.cue.clear();
    this.strikeReadyMark=false;
    const engaged=current?.enemy;
    const rake=this.valve.read(current,this.scene.time.now,reduced);
    if(this.archiveDial){
      const load=rake?.load??(engaged?.id==='crawler'&&engaged.phase==='chase'?.32:0);
      this.archiveDial.setRotation(-1.9+3.8*load);
    }
    if(engaged?.id==='collector'&&engaged.phase==='chase'&&!reduced){
      if(this.boilerFoot)this.stride+=distance(this.boilerFoot,engaged.position);
      this.boilerFoot=engaged.position;
    }else{
      this.boilerFoot=null;this.stride=0;
    }
    const motion=boilerPose(this.stride,engaged?.phase==='windup'?engaged.until-current!.serverAt:0,
      LOWER_ENEMIES.collector.windup,reduced);
    const chasingMite=engaged?.id==='mite'&&engaged.phase==='chase'&&!reduced;
    if(chasingMite){
      if(this.miteFoot)this.miteDistance+=distance(this.miteFoot,engaged.position);
      this.miteFoot=engaged.position;
    }else{
      this.miteFoot=null;
      this.miteDistance=0;
    }
    this.mitePose=null;
    for(const [id,art] of this.foes){
      const challenge=current?.collectorChallenge?.status;
      const show=!!current&&(!current.progress[clearedField(id)]||id==='collector'&&(challenge==='armed'||challenge==='fighting'));
      art.ink.setVisible(show);
      if(!show){art.label.setVisible(false);continue;}
      const active=engaged?.id===id?engaged:null;
      const origin=active?.position??LOWER_ENEMIES[id].origin;
      const opening=active?.phase==='opening'&&!current?.collectorCounterUsed;
      const mitePose:MitePose=active?.phase==='windup'?'coiled':opening?'open':
        chasingMite&&this.miteDistance>0?(Math.floor(this.miteDistance/.21)%2?'scuttle-right':'scuttle-left'):'still';
      if(id==='mite')this.mitePose=mitePose;
      const warning=active?.phase==='windup'?active.warning:null;
      const sweepAngle=id==='crawler'?rake?.angle??null:null;
      const collectorPose:CollectorPose=warning?.kind==='pressure'||warning?.kind==='lunge'?
        warning.kind:opening?'open':'still';
      const leanSide=warning?.kind==='lunge'&&warning.target.x<warning.from.x?-1:1;
      const pose=id==='mite'?mitePose:id==='collector'?collectorPose:opening;
      const cueOrientation=id==='collector'&&collectorPose==='lunge'?leanSide:sweepAngle;
      const appearance=[origin.x,origin.y,!!active,pose,cueOrientation,id==='collector'?motion.load:0].join(':');
      if(art.appearance===appearance){art.label.setVisible(!active);continue;}
      art.appearance=appearance;
      if(id==='mite')this.drawMite(art,origin,!!active,mitePose);
      else if(id==='crawler')this.drawCrawler(art,origin,!!active,opening,sweepAngle,rake?.stroke??0);
      else this.drawCollector(art,origin,!!active,collectorPose,leanSide,motion.swing,motion.load);
    }
    const warning=engaged?.warning;
    if(engaged&&warning?.kind==='lunge'){
      const {from,target}=warning;
      const x=pixel(target.x),y=pixel(target.y),radius=LOWER_ENEMIES[engaged.id].radius*TILE;
      chargeLane(cue,pixel(from.x),pixel(from.y),x,y,radius);
      cue.lineStyle(3,0x6e3928,1).strokeCircle(x,y,radius);
      cue.lineBetween(x-10,y,x+10,y).lineBetween(x,y-10,x,y+10);
    }else if(warning?.kind==='sweep'){
      const x=pixel(warning.from.x),y=pixel(warning.from.y);
      const start=sweepHeading(warning.from,warning.target)-SWEEP_HALF_ANGLE;
      cue.beginPath().moveTo(x,y);
      for(let step=0;step<=18;step++){
        const angle=start+step*SWEEP_HALF_ANGLE/9;
        cue.lineTo(x+Math.cos(angle)*SWEEP_RADIUS*TILE,y+Math.sin(angle)*SWEEP_RADIUS*TILE);
      }
      cue.closePath().fillStyle(0xeaad51,.51).fillPath();
      cue.lineStyle(3,0x6e3928,1).strokePath();
    }else if(warning?.kind==='pressure'){
      const x=pixel(warning.from.x),y=pixel(warning.from.y),radius=PRESSURE_RADIUS*TILE;
      cue.fillStyle(0xe6a458,.40).fillCircle(x,y,radius);
      cue.lineStyle(5,0x652e27,1).strokeCircle(x,y,radius);
      cue.lineStyle(2,0xffe9b3,1).strokeCircle(x,y,radius-6).strokeCircle(x,y,radius-13);
    }
    if(engaged?.id==='collector'&&warning&&!current?.clearOfWarning){
      for(const step of collectorSteps(warning,feet))escapeArrow(cue,feet,step);
    }
    if(engaged){
      const x=pixel(engaged.position.x),y=pixel(engaged.position.y),collector=engaged.id==='collector';
      const crawler=engaged.id==='crawler';
      const meter=collector?68:crawler?44:36,meterY=y-(collector?94:crawler?55:40);
      cue.fillStyle(outline,1).fillRoundedRect(x-meter/2-2,meterY,meter+4,7,3);
      cue.fillStyle(0xf2dda3,1).fillRect(x-meter/2,meterY+2,meter*engaged.health/engaged.maxHealth,3);
      if(engaged.phase==='opening'&&!current?.collectorCounterUsed){
        const {width:w,height:h,lift}=exposedShell[engaged.id];
        cue.lineStyle(2,0xffe5a4,1).strokeRoundedRect(x-w/2,y-h+3,w,h,6);
        if(current?.strikeCue==='ready'){
          const centerY=y-h/2+3;
          for(const side of [-1,1]){
            const centerX=x+side*(w/2+9);
            diamond(cue,centerX,centerY,8,outline,1);
            diamond(cue,centerX,centerY,4.5,0xdef2bd,1);
          }
          // Glints sit on the opened shell, inside the tappable area.
          const cy=y-lift;
          for(const side of [-1,1]){
            const tip=x+side*w*.26;
            cue.lineStyle(4,outline,.9).lineBetween(tip,cy-5,tip-side*4,cy).lineBetween(tip-side*4,cy,tip,cy+5);
            cue.lineStyle(2,0xffef9d).lineBetween(tip,cy-5,tip-side*4,cy).lineBetween(tip-side*4,cy,tip,cy+5);
          }
          this.strikeReadyMark=true;
        }
      }
    }
    if(current?.impact){
      const impact=current.impact;
      const x=pixel(impact.point.x),y=pixel(impact.point.y)-14;
      if('weapon' in impact){
        const startX=pixel(impact.from.x),startY=pixel(impact.from.y)-14;
        const dx=x-startX,dy=y-startY,angle=Math.atan2(dy,dx);
        if(impact.weapon==='bow'||impact.weapon==='repeater'){
          cue.lineStyle(5,0x354038,1).lineBetween(startX,startY,x,y);
          cue.lineStyle(2,0xffe6ad,1).lineBetween(startX,startY,x,y);
          for(const side of [-1,1]){
            const tip=angle+side*.48;
            cue.lineBetween(x,y,x-11*Math.cos(tip),y-11*Math.sin(tip));
          }
        }else if(impact.weapon==='stormglass'){
          cue.lineStyle(7,0x56756a,1).lineBetween(startX,startY,x,y);
          cue.lineStyle(2,0xd6e0a9,1).lineBetween(startX,startY,x,y).strokeEllipse(x,y+8,33,16);
        }else if(impact.weapon==='staff'){
          cue.lineStyle(12,0x88ccc1,.45).lineBetween(startX,startY,x,y);
          cue.lineStyle(2,0xd8f9e4,1).lineBetween(startX,startY,x,y).strokeCircle(x,y,15);
        }else if(impact.weapon==='pike'){
          cue.lineStyle(7,0x314642,1).lineBetween(startX,startY,x,y);
          cue.lineStyle(2,0xc9ebe5,1).lineBetween(startX,startY,x,y);
        }else{
          const reach=Math.max(11,Math.hypot(dx,dy));
          cue.lineStyle(3,impact.weapon==='blade'?0xf3f4df:0xffdc86,1).beginPath()
            .arc(startX,startY,reach,angle-.48,angle+.48).strokePath();
        }
      }
      if(impact.kind==='bind'){
        cue.lineStyle(3,0xc7eae1,1).strokeEllipse(x,y+8,34,13).strokeEllipse(x,y-3,29,11);
        cue.lineBetween(x-9,y+14,x-9,y-6).lineBetween(x+9,y+14,x+9,y-6);
      }
      const radius=impact.kind==='clear'?25:17;
      if(impact.kind!=='bind')cue.lineStyle(3,impact.kind==='heal'?0xd7f3bf:impact.kind==='damage'?0xf3a786:impact.kind==='ward'?0xd8ede2:0xffdc86,1).strokeCircle(x,y,radius);
      if(impact.kind==='heal')cue.lineBetween(x-5,y,x+5,y).lineBetween(x,y-5,x,y+5);
    }
  }
}
