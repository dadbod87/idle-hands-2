import type Phaser from 'phaser';
import {ART} from '../art/kit.ts';
import type {ResidentId} from '../art/variety.ts';
import {WAVE_VISIBLE_MS,type Gesture} from '../game/town-wave.ts';

// South-facing shoulder centres and fabric from create-town-variety.py.
const bodies={
 aster:{sx:21.5,skin:'#d8a57c',coat:'#547e77',sleeve:'#6b9588'},
 bea:{sx:19,skin:'#91684f',coat:'#b7745c',sleeve:'#c48b70'},
 casey:{sx:22.5,skin:'#edc8a0',coat:'#aaa078',sleeve:'#c0b38a'},
 devon:{sx:20,skin:'#be8b6b',coat:'#69758c',sleeve:'#8490a2'},
};
const ink='#343c36';
const steps=72;

export function wavePose(remaining:number,reduced:boolean,gesture:Gesture='wave'){
 const t=Math.max(0,Math.min(1,1-remaining/WAVE_VISIBLE_MS));
 const rise=reduced?1:Math.min(1,t*8,(1-t)*7);
 const lift=rise*rise*(3-2*rise);
 if(gesture==='toast'){
  const nod=reduced?0:Math.sin(2*Math.PI*t)**2;
  return {upper:lift*(1.92+.24*nod),lower:lift*3.03,palm:lift*3.14};
 }
 if(gesture==='shrug'){
  const bounce=reduced?0:Math.sin(4*Math.PI*t)**2;
  return {upper:lift*(.94+.24*bounce),lower:lift*(2.48+.14*bounce),palm:lift*1.72};
 }
 if(gesture==='point'){
  const reach=reduced?0:Math.sin(3*Math.PI*t)**6;
  return {upper:lift*(1.57-.29*reach),lower:lift*(1.57+.48*reach),palm:lift*1.57};
 }
 if(gesture==='salute'){
  // Bring the hand to the brim, hold, then lower the forearm first.
  const snap=reduced?1:Math.min(1,t*6,(1-t)*5);
  const bend=snap*snap*(3-2*snap);
  return {upper:lift*2.19,lower:bend*3.63,palm:bend*4.38};
 }
 if(gesture==='cheer'){
  const pump=reduced?0:Math.sin(4*Math.PI*t)**2;
  return {upper:lift*(2.44-.58*pump),lower:lift*(2.78+.38*pump),palm:lift*(2.77+.22*pump)};
 }
 const sweep=reduced?0:Math.sin(6*Math.PI*t);
 return {upper:lift*(1.78+.08*sweep),lower:lift*(2.99+.44*sweep),palm:lift*(3.04+.64*sweep)};
}

type Actor=Phaser.GameObjects.Image;
type Pose={image:Actor,canvas:Phaser.Textures.CanvasTexture,frame:number,gesture:Gesture,glove?:string,rig:ResidentId};
const poses=new WeakMap<Actor,Pose>();
let serial=0;
export function gestureFrame(actor:Actor){return poses.get(actor)?.frame??-1;}

function createPose(scene:Phaser.Scene,actor:Actor,rig:ResidentId){
 const key='wave-pose-'+(++serial);
 const manager=scene.textures;
 const canvas=manager.createCanvas(key,160,160);
 if(!canvas)return;
 const image=scene.add.image(actor.x,actor.y,key).setOrigin(.5,ART.actorAnchor.y).setScale(ART.actorScale/2);
 const pose:Pose={image,canvas,frame:-1,gesture:'wave',rig};
 poses.set(actor,pose);
 actor.once('destroy',()=>{
  poses.delete(actor);
  image.destroy();
  if(manager.exists(key))manager.remove(key);
 });
 return pose;
}

// Replace the gesturing sleeves and keep the original face and shadow.
function paired(gesture:Gesture){return gesture==='cheer'||gesture==='shrug';}

// Keep the tea level as the wrist turns. The handle sits behind the hand.
function teacup(c:CanvasRenderingContext2D){
 c.save();
 c.lineWidth=1.6;c.strokeStyle=ink;
 c.beginPath();c.arc(-1,-4,3.1,0,Math.PI*2);c.stroke();
 c.beginPath();c.moveTo(-12,-9);c.lineTo(-3,-9);c.lineTo(-4,0);c.lineTo(-10,0);c.closePath();
 c.fillStyle='#ffedbf';c.fill();c.stroke();
 c.fillStyle='#28736e';c.fillRect(-11,-6,7,2);
 c.fillStyle='#9b4d25';c.beginPath();c.ellipse(-7.5,-9,4.6,1.5,0,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle='#fff4c5';c.lineWidth=1.4;
 c.beginPath();c.moveTo(-8,-12);c.bezierCurveTo(-4,-15,-11,-15,-7,-18);c.stroke();
 c.restore();
}

function drawPose(scene:Phaser.Scene,pose:Pose,reduced:boolean){
 const {canvas,rig,frame,glove}=pose;
 paintArms(scene,canvas.context,rig,pose.gesture,frame,reduced,glove);
 canvas.refresh();
}

export function gesturePreview(scene:Phaser.Scene,rig:ResidentId,gesture:Gesture){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=160;
 canvas.setAttribute('aria-hidden','true');
 const context=canvas.getContext('2d');
 if(context&&scene.textures.exists('variety-resident-'+rig))paintArms(scene,context,rig,gesture,0,true);
 return canvas;
}

function paintArms(scene:Phaser.Scene,c:CanvasRenderingContext2D,rig:ResidentId,gesture:Gesture,frame:number,reduced:boolean,glove?:string){
 const {sx,skin,coat,sleeve}=bodies[rig];
 const {upper,lower,palm}=wavePose(WAVE_VISIBLE_MS*(1-frame/steps),reduced,gesture);
 const ex=sx-9*Math.sin(upper),ey=37+9*Math.cos(upper);
 const wx=ex-7*Math.sin(lower),wy=ey+7*Math.cos(lower);
 c.save();
 c.clearRect(0,0,160,160);
 c.setTransform(2,0,0,2,16,0);
 const base=scene.textures.get('variety-resident-'+rig).getSourceImage() as HTMLImageElement;
 c.drawImage(base,0,0,base.width/28,base.height,0,0,64,80);
 for(const side of paired(gesture)?[1,-1]:[1]){
  c.save();
  if(side===-1){c.translate(64,0);c.scale(-1,1);}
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
  c.translate(wx,wy);
  if(gesture==='toast')teacup(c);
  c.rotate(palm-Math.PI);
  if(gesture==='point'){
   c.beginPath();c.moveTo(1,-4);c.lineTo(1,-11);
   c.strokeStyle=ink;c.lineWidth=4;c.stroke();
   c.strokeStyle=glove?coat:skin;c.lineWidth=2;c.stroke();
  }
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
 }
 c.restore();
}

export function poseGreeting(scene:Phaser.Scene,actor:Actor,rig:ResidentId,remaining:number,reduced:boolean,gloves?:Actor,gesture:Gesture='wave'){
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
 if(gesture!==pose.gesture||frame!==pose.frame||glove!==pose.glove||rig!==pose.rig){
  pose.gesture=gesture;pose.frame=frame;pose.glove=glove;pose.rig=rig;
  drawPose(scene,pose,reduced);
  if(glove)gloves?.setCrop(32,0,paired(gesture)?0:32,80);
 }
 pose.image.setPosition(actor.x,actor.y).setVisible(actor.visible);
 if(pose.image.depth!==actor.depth)pose.image.setDepth(actor.depth);
 actor.setAlpha(0);
}
