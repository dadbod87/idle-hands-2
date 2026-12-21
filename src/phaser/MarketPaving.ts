import type Phaser from 'phaser';

type Brush=CanvasRenderingContext2D;
const turn=Math.PI*2;

// The old guild seal is laid into the ground, with a worn stone border.
// Keep the silhouette broad and low-contrast beneath labels and boots.
function seal(c:Brush){
 c.save();
 c.scale(1,.67);
 const disc=(r:number,color:string)=>{
  c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,turn);c.fill();
 };
 const kite=(x:number,y:number,w:number,h:number,tone:string)=>{
  c.fillStyle=tone;c.beginPath();
  c.moveTo(x-w,y);c.lineTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.closePath();c.fill();
 };
 disc(119,'#ecdbab');disc(117,'#947957');disc(114,'#d8bf88');
 disc(110,'#637468');disc(94,'#f0d194');disc(91,'#916b4d');disc(88,'#ccb689');
 for(let i=0;i<48;i++){
  c.save();c.rotate(turn*i/48);
  c.fillStyle='#424c455e';c.fillRect(-1,-110,2,16);
  if(i%3===0)kite(6,-102,5,6,'#edc678');
  else kite(6,-102,3,3,'#b4bb94');
  if(i%6===0){
   kite(0,-43,16,42,'#99734f');
   kite(0,-43,13,38,'#eed29a');
   c.fillStyle='#c18c5b';c.beginPath();c.moveTo(0,-81);c.lineTo(13,-43);c.lineTo(0,-6);c.fill();
  }else if(i%6===3)kite(0,-55,7,18,'#869076');
  c.restore();
 }
 disc(43,'#90734f');disc(40,'#e4c891');disc(36,'#7c8d79');disc(31,'#637768');
 // A pair of brass uprights echoes the numeral on the field guide.
 for(const x of [-10,10]){
  c.fillStyle='#e9cc91';c.fillRect(x-4,-18,8,36);
  for(const y of [-20,16])c.fillRect(x-8,y,16,4);
 }
 c.restore();
}

function pavement(c:Brush,w:number,h:number){
 let seed=1713;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const light=(x:number,y:number,r:number,shade:string)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,shade);g.addColorStop(1,shade.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 };
 c.save();
 c.beginPath();c.roundRect(4,4,w-8,h-8,21);c.clip();
 c.fillStyle='#b7a181';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=19){
  for(let x=-Math.floor(random()*27);x<w;){
   const width=23+Math.floor(random()*18),rise=random()*2;
   const tone=['#d4bb96','#d6c59c','#c5b08d','#dfc79e','#d3be99'][Math.floor(random()*5)];
   c.save();c.translate(x,y+rise);
   c.fillStyle='#78614969';c.beginPath();c.roundRect(1,1,width-1,18,4);c.fill();
   c.fillStyle=tone;c.beginPath();c.roundRect(1,0,width-1,16,4);c.fill();
   c.fillStyle='#ffe7b693';c.fillRect(4,0,width-9,1.6);
   c.fillStyle='#f8e4b79c';c.fillRect(1,3,1.2,9);
   if(random()<.45){
    c.fillStyle='#8c755254';
    for(let chip=0;chip<3;chip++)c.fillRect(4+random()*13,4+random()*8,random()*3,1.5);
   }
   c.restore();x+=width;
  }
 }
 // A flush border breaks at all street mouths.
 for(const y of [12,h-18])for(let x=22;x<w-33;x+=18){
  if((x>264&&x<392)||(y>100&&x>w-60))continue;
  c.fillStyle='#806548';c.fillRect(x,y,18,8);
  c.fillStyle=x%36===4?'#8b967e':'#b48861';c.fillRect(x,y,17,6);
  c.fillStyle='#f1d6a4';c.fillRect(x,y,17,1);
 }
 c.save();c.translate(336,112);c.globalAlpha=.73;seal(c);c.restore();
 for(let i=0;i<25;i++)light(random()*w,random()*h,46+random()*90,i%3?'#ffeab336':'#634d4129');
 for(const [x,y] of [[106,181],[655,181],[117,0],[540,0]]){
  light(x+36,y+7,95,'#39474169');
  for(let i=0;i<35;i++){
   const a=random()*turn,r=24+random()*54;
   light(x+35+Math.cos(a)*r,y+Math.sin(a)*r*.45,8+random()*16,'#3540302a');
  }
 }
 // Small chips and shade under the three supply bins.
 for(const x of [240,304,368]){
  light(x+5,h-5,37,'#392f2859');
  for(let i=0;i<10;i++){
   const dx=x+random()*60-30,dy=h-7-random()*28;
   c.fillStyle='#7557357d';c.fillRect(dx,dy,random()*4+1,2);
   c.fillStyle='#ffe4aa';c.fillRect(dx,dy,2,.7);
  }
 }
 // Fade into the original gravel turns and the smaller east street setts.
 c.globalCompositeOperation='destination-out';
 const edge=c.createLinearGradient(w-86,0,w,0);
 edge.addColorStop(0,'#0000');edge.addColorStop(1,'#000');
 c.fillStyle=edge;c.fillRect(w-86,h-95,86,95);
 for(const y of [0,h])light(336,y,72,'#000000ac');
 c.restore();
}

export function preparePaving(scene:Phaser.Scene,[,,w,h]:readonly number[]){
 const key='ledgerwick-market-paving';
 if(!scene.textures.exists(key)){
  const t=scene.textures.createCanvas(key,w,h);
  if(!t)return false;
  pavement(t.context,w,h);
  t.refresh();
 }
 return true;
}

export function marketPaving(scene:Phaser.Scene,box:readonly number[]){
 const [x,y]=box;
 if(!preparePaving(scene,box))return false;
 scene.add.image(x,y,'ledgerwick-market-paving').setOrigin(0).setDepth(-989);
 return true;
}
