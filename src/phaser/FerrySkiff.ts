import type {Lens} from '../game/lampwright.ts';
import {cuts} from '../game/moon-mica.ts';
import type Phaser from 'phaser';
import {oval, wash} from '../art/inkwood-verge.ts';

// The post boat is moored in the river, west of the crossing. Its reflection
// stays on the water as the hull rolls. Neither layer participates in travel.
const x=699,y=350;
const hull='ledgerwick-post-skiff';
function paint(c:CanvasRenderingContext2D){
 c.scale(2,2);
 c.translate(72,86);
 c.lineJoin='round';
 c.lineCap='round';
 function shape(path:string,fill:string,edge='#30393a',width=2){
  const p=new Path2D(path);
  c.fillStyle=fill;c.fill(p);
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
 }
 function line(path:string,tone:string,width=1.5){
  c.strokeStyle=tone;c.lineWidth=width;c.stroke(new Path2D(path));
 }
 // Rope stays, stepped mast, and a weathered two-colour sail.
 line('M-50 -1L-8 -68L49 0','#483d38');
 line('M-9 -70L-5 5','#303337',7);
 line('M-9 -70L-5 5','#955538',4);
 line('M-10 -69L-7 -4','#efc480',1);
 shape('M-14 -58Q-28 -30 -48 -15L-12 -12Z','#f3dca3');
 shape('M-14 -58Q-21 -30 -37 -15L-13 -13Z','#dcb881','');
 line('M-16 -38L-18 -16M-23 -26L-26 -17','#aa8055',1);
 shape('M-3 -61Q29 -56 43 -16Q23 -22 -2 -12Z','#a84934');
 shape('M-2 -59Q23 -48 31 -22Q17 -21 -2 -14Z','#c75d39','');
 line('M-1 -58Q23 -51 34 -29M0 -16Q16 -23 37 -19','#f0a35e');
 shape('M9 -43L19 -38L17 -27L8 -32Z','#f6d288','#833929',1);
 line('M12 -39L11 -34M15 -37L14 -32','#714538',1.5);
 shape('M-10 -69Q-22 -77 -35 -71L-27 -67L-34 -62Q-19 -68 -10 -61Z','#327471');
 oval(c,-9,-72,3,3,'#e8b75d');
 const wood=c.createLinearGradient(0,-3,0,20);
 wood.addColorStop(0,'#a75736');wood.addColorStop(1,'#482e33');
 const outer=new Path2D('M-59 -4Q-13 -19 58 -5Q47 11 31 17Q0 23 -40 14Z');
 c.fillStyle=wood;c.fill(outer);c.strokeStyle='#303237';c.lineWidth=2.5;c.stroke(outer);
 shape('M-58 -4Q-16 -22 58 -5Q-2 12 -58 -4Z','#e1ab66');
 shape('M-47 -5Q-5 -16 46 -5Q-4 4 -47 -5Z','#3a4847','#583638',1.5);
 for(const u of [-27,-5,23]){
  line('M'+u+' -9l4 9','#442e2c',6);
  line('M'+u+' -9l4 9','#c18b52',3);
 }
 line('M-48 3Q-2 16 50 2','#dfa05c',2);
 line('M-40 11Q-7 20 35 12','#693838');
 wash(c,43,-9,18,'#f2a34399');
 shape('M38 -5V-14L43 -18L48 -14V-5Z','#ffd973','#46322b');
 oval(c,42,-10,2,3,'#fff7b4');
}
export function moorSkiff(scene:Phaser.Scene){
 if(!scene.textures.exists(hull)){
  const t=scene.textures.createCanvas(hull,288,232);
  if(!t)return;
  paint(t.context);t.refresh();
 }
 const wake=scene.add.graphics().setPosition(x,y).setDepth(-9);
 wake.fillStyle(0x193a40,.48).fillEllipse(4,16,112,17);
 for(const [u,v,length] of [[-67,9,13],[-54,18,32],[18,21,38],[-37,24,16],[49,9,18]]){
  wake.lineStyle(1.5,0xbde7d4,.66).lineBetween(u,v,u+length,v);
 }
 for(let i=0;i<5;i++)wake.lineStyle(2,0xffbb52,.58-i*.09).lineBetween(35+i%2*4,9+i*3,48-i,9+i*3);
 const boat=scene.add.image(x,y,hull).setOrigin(.5,86/116).setScale(.5).setDepth(-8);
 let frame=-1;
 let mail:Phaser.GameObjects.Graphics|undefined;
 let previous='';
 let launched:number|undefined;
 return (ms:number,motion:boolean,camera:Phaser.Geom.Rectangle,lens?:Lens|null,marked=false)=>{
  if(camera.right<x-80||camera.left>x+80||camera.bottom<y-90||camera.top>y+30)return;
  const tick=motion?Math.floor(ms/80)%60:0;
  const signal=marked?'posted':lens?.cut??'';
  if(!motion&&launched!==undefined){launched=undefined;frame=-1;}
  if(frame===tick&&signal===previous&&launched===undefined)return;
  if(previous!==signal){
   // Only fly the letter from the lamp when the player witnessed the handoff.
   launched=motion&&previous&&marked?ms:undefined;
   previous=signal;
   if(!signal)mail?.setVisible(false);
   else{
    mail??=scene.add.graphics().setDepth(-7);
    const g=mail.clear().setVisible(true);
    const hue=marked?0xffcd6a:parseInt(cuts[lens!.cut].color.slice(1),16);
    const u=marked?-23:43,v=marked?-69:5;
    for(let i=6;i>0;i--)g.fillStyle(hue,.095).fillCircle(u,v,i*5);
    if(!marked){
     g.fillStyle(hue).fillCircle(43,-10,5);
     g.fillStyle(0xffffce).fillCircle(43,-10,2);
     for(const side of [-1,1]){
      const px=u+side*17,py=v+side*5;
      g.lineStyle(2,0xfffee0).lineBetween(px,py-5,px,py+5).lineBetween(px-3,py,px+3,py);
     }
    }
    g.fillStyle(0xffefbb).fillRoundedRect(u-11,v-7,22,14,2);
    g.lineStyle(1.8,0x542c2c).strokeRoundedRect(u-11,v-7,22,14,2)
     .lineBetween(u-10,v-6,u,v+1).lineBetween(u,v+1,u+10,v-6);
    g.fillStyle(0xb83b28).fillCircle(u,v+1,3);
   }
  }
  frame=tick;
  const tide=tick*Math.PI/30;
  boat.setAngle(1.8*Math.sin(tide)).setY(y+1.6*Math.sin(2*tide));
  if(mail?.visible){
   const t=launched===undefined?1:Math.min(1,Math.max(0,(ms-launched)/680));
   const lift=t<1?Math.sin(Math.PI*t):0;
   const drift=(1-t)**2;
   mail.setPosition(x+66*drift,y+74*drift-39*lift+1.6*Math.sin(2*tide)+(marked?0:3*Math.sin(tide)))
    .setAngle(1.8*Math.sin(tide)-9*lift);
   if(t===1)launched=undefined;
  }
  wake.setScale(1+.045*Math.sin(tide),1);
 };
}
