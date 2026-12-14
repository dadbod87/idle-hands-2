import type Phaser from 'phaser';
import {ART} from '../art/kit.ts';
import type {ResidentId} from '../art/variety.ts';
import {WAVE_VISIBLE_MS} from '../game/town-wave.ts';

// South-facing shoulder centres and fabric from create-town-variety.py.
const bodies={
 aster:{sx:21.5,skin:'#d8a57c',coat:'#547e77',sleeve:'#6b9588'},
 bea:{sx:19,skin:'#91684f',coat:'#b7745c',sleeve:'#c48b70'},
 casey:{sx:22.5,skin:'#edc8a0',coat:'#aaa078',sleeve:'#c0b38a'},
 devon:{sx:20,skin:'#be8b6b',coat:'#69758c',sleeve:'#8490a2'},
};
const ink='#343c36';
const steps=72;

export function wavePose(remaining:number,reduced:boolean){
 const t=Math.max(0,Math.min(1,1-remaining/WAVE_VISIBLE_MS));
 const rise=reduced?1:Math.min(1,t*8,(1-t)*7);
 const lift=rise*rise*(3-2*rise);
 const sweep=reduced?0:Math.sin(6*Math.PI*t);
 return {upper:lift*(1.78+.08*sweep),lower:lift*(2.99+.44*sweep),palm:lift*(3.04+.64*sweep)};
}

type Actor=Phaser.GameObjects.Image;
type Pose={image:Actor,canvas:Phaser.Textures.CanvasTexture,frame:number,glove?:string,rig:ResidentId};
const poses=new WeakMap<Actor,Pose>();
let serial=0;
export function gestureFrame(actor:Actor){return poses.get(actor)?.frame??-1;}

function createPose(scene:Phaser.Scene,actor:Actor,rig:ResidentId){
 const key='wave-pose-'+(++serial);
 const manager=scene.textures;
 const canvas=manager.createCanvas(key,160,160);
 if(!canvas)return;
 const image=scene.add.image(actor.x,actor.y,key).setOrigin(.5,ART.actorAnchor.y).setScale(ART.actorScale/2);
 const pose:Pose={image,canvas,frame:-1,rig};
 poses.set(actor,pose);
 actor.once('destroy',()=>{
  poses.delete(actor);
  image.destroy();
  if(manager.exists(key))manager.remove(key);
 });
 return pose;
}

// Keep the original shadow, face and resting hand. Only replace the sleeve
// on the viewer's left. Padding leaves room for the hand at full extension.
function drawPose(scene:Phaser.Scene,pose:Pose,reduced:boolean){
 const {canvas,rig,frame,glove}=pose;
 const {sx,skin,coat,sleeve}=bodies[rig];
 const {upper,lower,palm}=wavePose(WAVE_VISIBLE_MS*(1-frame/steps),reduced);
 const ex=sx-9*Math.sin(upper),ey=37+9*Math.cos(upper);
 const wx=ex-7*Math.sin(lower),wy=ey+7*Math.cos(lower);
 const c=canvas.context;
 c.save();
 c.clearRect(0,0,160,160);
 c.setTransform(2,0,0,2,16,0);
 const base=scene.textures.get('variety-resident-'+rig).getSourceImage() as HTMLImageElement;
 c.drawImage(base,0,0,base.width/28,base.height,0,0,64,80);
 c.clearRect(0,35,sx+4,25);
 c.lineCap='round';c.lineJoin='round';
 c.fillStyle=coat;c.fillRect(sx-2,35,6,22);
 c.strokeStyle=ink;c.lineWidth=1.6;
 c.beginPath();c.moveTo(sx-2,36);c.lineTo(sx-2,53);c.quadraticCurveTo(sx-2,58,sx+3,58);c.lineTo(sx+4,58);c.stroke();
 c.beginPath();c.moveTo(sx,37);c.lineTo(ex,ey);c.lineTo(wx,wy);
 c.lineWidth=7.6;c.stroke();
 c.lineWidth=5.6;c.strokeStyle=sleeve;c.stroke();
 c.beginPath();c.moveTo(sx,36);c.lineTo(ex,ey-1);
 c.lineWidth=1.2;c.strokeStyle='#fff2bd80';c.stroke();
 c.translate(wx,wy);c.rotate(palm-Math.PI);
 if(glove){
  const sheet=scene.textures.get(glove).getSourceImage() as HTMLImageElement;
  c.rotate(Math.PI);
  c.drawImage(sheet,sx-6,48,12,14,-6,-5,12,14);
 }else{
  c.beginPath();c.moveTo(-2,1);c.quadraticCurveTo(-4,-1,-4,-4);
  c.lineTo(-4,-6);c.quadraticCurveTo(-3,-8,-2,-6);
  c.quadraticCurveTo(-1,-10,0,-7);c.quadraticCurveTo(2,-9,2,-6);
  c.lineTo(2,-3);c.quadraticCurveTo(6,-6,4,-2);
  c.quadraticCurveTo(3,2,-2,1);c.closePath();
  c.fillStyle=skin;c.fill();c.strokeStyle=ink;c.lineWidth=1.25;c.stroke();
  c.fillStyle='#ffefc590';c.fillRect(-2.6,-5,1.4,3);
 }
 c.restore();
 canvas.refresh();
}

export function poseGreeting(scene:Phaser.Scene,actor:Actor,rig:ResidentId,remaining:number,reduced:boolean,gloves?:Actor){
 let pose=poses.get(actor);
 if(remaining<=0){
  if(pose&&pose.frame>=0){
   pose.frame=-1;pose.image.setVisible(false);
   actor.setAlpha(1);gloves?.setCrop();
  }
  return;
 }
 pose??=createPose(scene,actor,rig);
 if(!pose)return;
 const frame=reduced?steps+1:Math.round(steps*Math.max(0,1-remaining/WAVE_VISIBLE_MS));
 const glove=gloves?.visible?gloves.texture.key:undefined;
 if(frame!==pose.frame||glove!==pose.glove||rig!==pose.rig){
  pose.frame=frame;pose.glove=glove;pose.rig=rig;
  drawPose(scene,pose,reduced);
  if(glove)gloves?.setCrop(32,0,32,80);
 }
 pose.image.setPosition(actor.x,actor.y).setVisible(actor.visible);
 if(pose.image.depth!==actor.depth)pose.image.setDepth(actor.depth);
 actor.setAlpha(0);
}
