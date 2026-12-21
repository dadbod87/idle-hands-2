import {drawClerk} from './counterclerk.ts';
import {inkwoodNest} from './inkwood-nest.ts';
import {illustrate} from './inkwood-wildlife.ts';
import {stampPortrait} from './tiny-tea.ts';
import type {Blend} from '../game/tiny-tea.ts';
import type {Leaf} from '../game/inkwood-bestiary.ts';

export function drawLeaf(c:CanvasRenderingContext2D,leaf:Leaf,bag:Blend|null,worn:boolean){
 const {id,seen}=leaf;
 if(seen&&id==='stamp'){stampPortrait(c,bag,worn);return;}
 const dusk=id==='owl'||id==='clerk'||id==='stamp';
 c.save();c.scale(c.canvas.width/300,c.canvas.height/154);
 c.lineJoin='round';c.lineCap='round';
 const sky=c.createRadialGradient(144,75,15,148,88,159);
 sky.addColorStop(0,dusk?'#659699':'#efd98f');sky.addColorStop(.7,dusk?'#294959':'#769a64');sky.addColorStop(1,'#163937');
 c.fillStyle=sky;c.fillRect(0,0,300,154);
 c.fillStyle='#fff3c2';c.beginPath();c.arc(236,39,17,0,Math.PI*2);c.fill();
 if(dusk){c.fillStyle='#335563';c.beginPath();c.arc(228,33,16,0,Math.PI*2);c.fill();}
 for(let i=0;i<22;i++){
  const x=(i*83)%320-9,h=16+(i*29)%41;
  c.fillStyle=i%2?'#2949396b':'#18373b61';
  c.beginPath();c.moveTo(x-29,119);c.lineTo(x,121-h);c.lineTo(x+27,118);c.fill();
 }
 c.fillStyle=dusk?'#183c4b':'#3d6046';c.fill(new Path2D('M0 91Q130 127 300 87V154H0Z'));
 for(let i=0;i<36;i++){
  c.fillStyle=i%3?'#ffed9c80':'#fff8c8';
  c.beginPath();c.arc((i*107)%300,(i*17)%138+6,1+(i%3)*.35,0,Math.PI*2);c.fill();
 }

 c.strokeStyle='#f1d087';c.lineWidth=1.5;c.beginPath();c.roundRect(7,7,286,140,11);c.stroke();
 if(!seen){
  c.translate(150,78);c.rotate(-.11);
  c.fillStyle='#1c3335';c.strokeStyle='#ffdf99';c.lineWidth=3;
  c.beginPath();c.arc(0,0,39,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='#ffeac3';c.font='bold 52px Georgia,serif';c.textAlign='center';c.fillText('?',0,17);
 }else if(id==='wren'){
  c.translate(72,9);c.scale(1.4,1.4);inkwoodNest(c,true);
 }else if(id==='clerk'){
  c.translate(150,82);c.scale(.65,.65);drawClerk(c,0,0,0,1,4,[]);
 }else if(id!=='stamp'){
  c.translate(68,5);c.scale(1.14,1.14);illustrate(c,id);
 }
 c.restore();
}
