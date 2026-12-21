import type Phaser from 'phaser';

/** Static garden fixtures keep their original feet and approach rectangles. */
export function gardenTrim(scene:Phaser.Scene,view:Phaser.GameObjects.Image){
 const source=view.texture.key,key='trim-'+source;
 if(!scene.textures.exists(key)){
  const w=view.width,h=view.height,texture=scene.textures.createCanvas(key,w*2,h*2);
  if(!texture)return;
  const c=texture.context;
  c.scale(2,2);
  c.drawImage(view.texture.getSourceImage() as HTMLImageElement,0,0,w,h);
  const light=c.createLinearGradient(0,0,w*.65,h);
  light.addColorStop(0,'#ffe89240');light.addColorStop(.4,'#fdeda900');light.addColorStop(1,'#152d3b73');
  c.globalCompositeOperation='source-atop';c.fillStyle=light;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='source-over';
  const dot=(x:number,y:number,r:number,fill:string)=>{
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  };
  const leaf=(x:number,y:number,i:number)=>{
   c.beginPath();c.ellipse(x,y,6,3.4,i%2?.6:-.6,0,Math.PI*2);
   c.fillStyle=i%2?'#39644b':'#597e4d';c.fill();
   c.lineWidth=1;c.strokeStyle='#364b3e';c.stroke();
   dot(x-2,y-1,1.6,'#a4b26d');
   if(i%3===0){
    for(let j=0;j<5;j++)dot(x+3*Math.cos(j*1.257),y+3*Math.sin(j*1.257),2.3,i%2?'#ea9471':'#fff4ca');
    dot(x,y,1.6,'#aa6239');
   }
  };
  if(source==='garden-gate'){
   for(const x of [16,37,101,122]){
    c.fillStyle='#64452e87';c.fillRect(x+9,50,4,61);
    c.fillStyle='#ffe2a2';c.fillRect(x+1,50,2,60);
    for(const y of [65,87]){
     c.fillStyle='#57372670';c.fillRect(x+1,y+3,12,3);
     dot(x+7,y,2,'#533d31');dot(x+6.5,y-.5,.9,'#ffcc76');
    }
    for(let i=0;i<4;i++)leaf(x-1+i*5,109-i%2*6,i+x);
   }
   for(let i=0;i<=20;i++){
    const x=35+i*3.75;
    leaf(x,10+Math.pow((x-72)/10,2)+(i%2)*5,i);
   }
   for(const x of [37,108])for(let i=0;i<7;i++)leaf(x+(i%2)*6-3,25+i*4,i+1);
  }else if(source==='garden-registry'){
   c.fillStyle='#623e2a88';c.fillRect(17,17,62,5);c.fillRect(17,17,3,54);
   c.fillStyle='#f9d798';c.fillRect(12,10,71,2);
   for(const x of [13,83])for(const y of [14,75])dot(x,y,1.7,'#ffda8c');
   for(const x of [29,49,68]){
    dot(x-2,34,2,'#ffedbd');leaf(x-3,53,2);
   }
   for(let i=0;i<6;i++)leaf(14+i*5,99-i%2*5,i);
  }
  if(source==='garden-field'||source.startsWith('garden-stake-')){
   const field=source==='garden-field',base=field?62:100;
   const oval=(x:number,y:number,rx:number,ry:number,fill:string,turn=0)=>{
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,turn,0,Math.PI*2);c.fill();
   };
   const line=(path:string,color:string,width:number)=>{
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke(new Path2D(path));
   };
   // Keep the original study silhouettes and their useful cuts exposed.
   c.globalCompositeOperation='destination-over';
   oval(w/2+3,base+2,field?52:39,field?15:9,'#35473544');
   oval(w/2,base,field?50:32,field?14:8,'#80614390');
   if(field)oval(55,53,47,15,'#89603caa');
   c.globalCompositeOperation='source-over';
   for(let i=0;i<14;i++){
    const x=12+(i*23)%(w-24),y=base+(i*17%9)-4;
    oval(x,y,2.2,1,'#4b4030a6');
    oval(x-.4,y-.6,1.5,.7,'#edd99b9e');
   }
   if(field){
    for(const [i,[x,y]] of [[18,59],[38,51],[60,63],[85,55]].entries()){
     oval(x+4,y,12,3,'#3d322d77');
     for(const side of [-1,1]){
      const u=x+side*7,v=y-7;
      oval(u,v,10,5,'#34493e',-side*.7);
      oval(u,v-.8,9,4,'#54814e',-side*.7);
      oval(u-side,v-2,7,1.5,'#a5bf69',-side*.7);
     }
     oval(x+2,y-11,3,8,'#426046',.12);
     for(let j=0;j<6;j++)dot(x+3+Math.sin(j*1.047)*3,y-13+Math.cos(j*1.047)*3,2.6,i%2?'#fff4c5':'#f3bb63');
     dot(x+3,y-13,2.1,'#a55933');
    }
    for(const x of [10,30,76,99])leaf(x,68,x);
   }else{
    if(source.endsWith('striped')){
     line('M54 19L48 96','#5838269c',4);
     line('M46 19L38 95','#ffd791',1.6);
     for(const y of [37,52]){
      const x=y===37?42:40;
      c.save();c.translate(x,y);c.rotate(.13);
      c.fillStyle='#673f2d';c.fillRect(-2,-4,17,9);
      c.fillStyle='#efb446';c.fillRect(-2,-4,17,7);
      c.fillStyle='#fff0b2';c.fillRect(-2,-4,13,2);
      dot(11,0,1.5,'#84512a');c.restore();
     }
    }else if(source.endsWith('notched')){
     line('M55 18V33M55 54V97','#5b352680',4);
     line('M40 18V92M47 50H57','#f9c884',2);
     line('M47 35H57M45 35V48','#513623',2);
     oval(48,15,9,3,'#573e30');oval(48,14,8,2,'#e3bc83');oval(48,14,4,1,'#a36c43');
    }else{
     oval(63,13,5,2.6,'#f0c282',.48);
     oval(27,22,4.5,2.3,'#f0c282',-.6);
     line('M32 26L44 43M42 52L43 55','#67362d',1.3);
    }
    for(const x of [18,24,33,63,72,78])leaf(x,98-x%5,x+1);
    for(const x of [30,56,66]){
     oval(x,103,6,3.5,'#413f35');oval(x,102,5,2.8,'#898977');
     oval(x-1,101,3,1,'#c8bd91');
    }
   }
  }
  texture.refresh();
 }
 const {width,height}=view;
 view.setTexture(key).setDisplaySize(width,height);
}

/** Trim only the planter so the six buds and eventual blossoms stay live. */
export function planterRim(scene:Phaser.Scene,view:Phaser.GameObjects.Image){
 const x=view.x-view.displayOriginX,y=view.y-view.displayOriginY;
 const g=scene.add.graphics().setDepth(view.depth+.01).setPosition(x,y);
 g.fillStyle(0x42312c,.45).fillRect(10,98,124,5);
 g.lineStyle(1,0x542f22).lineBetween(10,91,134,91);
 g.lineStyle(1,0xe1b976).lineBetween(10,92,134,92);
 for(const u of [11,68,125]){
  g.fillStyle(0x634532).fillRect(u,78,8,25);
  g.fillStyle(0xb97c45).fillRect(u+1,78,5,24);
  for(const v of [84,98])g.fillStyle(0xffdb89).fillCircle(u+3,v,1.4);
 }
 g.fillStyle(0x7c5037).fillRoundedRect(7,75,130,6,2);
 g.lineStyle(1.5,0x352e2a).strokeRoundedRect(7,75,130,6,2);
 g.lineStyle(2,0xebba75).lineBetween(9,76.5,135,76.5);
 for(let i=0;i<6;i++){
  const u=22+i*20;
  g.fillStyle(0x39593b).fillEllipse(u,81,12,4);
  g.fillStyle(0x6d974d).fillEllipse(u-3,79,7,4);
 }
}


// A surveyor's ribbon points to an unrecorded cut. A punched brass tag
// stays on the same post after inspection, even on a later visit.
export function surveyTag(scene:Phaser.Scene,post:Phaser.GameObjects.Image){
 const ink=scene.add.graphics().setPosition(post.x+1,post.y-32).setDepth(post.depth+.01);
 let previous='';
 return (accepted:boolean,recorded:boolean)=>{
  const next=recorded?'filed':accepted?'wanted':'';
  if(next===previous)return;
  previous=next;
  ink.clear();
  if(!next)return;
  ink.lineStyle(3,0x503326).lineBetween(-9,-1,11,-4);
  ink.lineStyle(1.5,0xf1ca83).lineBetween(-9,-2,11,-5);
  if(recorded){
   ink.fillStyle(0x293c38).fillCircle(12,3,10);
   ink.fillStyle(0x2a6956).fillCircle(12,3,8);
   ink.lineStyle(1.5,0xe7ae52).strokeCircle(12,3,8);
   ink.lineStyle(2.5,0xffedb4).lineBetween(8,3,11,6).lineBetween(11,6,16,0);
  }else{
   ink.beginPath().moveTo(7,-5).lineTo(27,-9).lineTo(22,-2).lineTo(29,2).lineTo(9,6).closePath();
   ink.fillStyle(0xc55236).fillPath().lineStyle(1.5,0x43342f).strokePath();
   ink.lineStyle(2,0xffcf7b).lineBetween(9,-4,24,-7);
   ink.fillStyle(0xffde89).fillCircle(12,0,2);
  }
 };
}

// A worn garden path joins the main road. Ground only, with no change
// to the walkable gate, study points or shared collision map.
export function prepareAllotmentWalk(scene:Phaser.Scene){
 const key='allotment-walk';
 if(!scene.textures.exists(key)){
  const tex=scene.textures.createCanvas(key,520,172);
  if(!tex)return;
  const c=tex.context;
  c.translate(230,56);
  const oval=(x:number,y:number,w:number,h:number,color:string,angle=0)=>{
   c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
  };
  for(const [u,v,w,h] of [[-160,28,65,39],[8,-3,135,44],[218,1,65,28],[32,90,52,20]]){
   const wash=c.createRadialGradient(u,v,1,u,v,w);
   wash.addColorStop(0,'#364a3280');wash.addColorStop(.62,'#5e784650');wash.addColorStop(1,'#7f8d4b00');
   c.save();c.translate(u,v);c.scale(1,h/w);c.translate(-u,-v);
   c.fillStyle=wash;c.fillRect(u-w,v-w,2*w,2*w);c.restore();
   for(let i=0;i<60;i++){
    const t=i*2.4;
    oval(u+w*Math.sin(t)*.87,v+h*Math.cos(t)*.65,3+i%9,2+i%4,i%3?'#65783832':'#99a85148',Math.sin(t));
   }
  }
  for(let i=0;i<17;i++){
   const u=-117+i*16.5,v=39+9*Math.sin(i*.38);
   oval(u,v,22,18,'#ac87553b');
   oval(u+2,v,20,13,'#e7bb784d');
   for(let j=0;j<4;j++)oval(u+j*5-7,v+(i*13+j*9)%35-17,1+i%3,1,j%2?'#785e4470':'#f8dd9c95');
  }
  for(const [u,v] of [[-4,1],[1,16],[6,33],[22,45],[46,42],[70,37],[93,32],[116,30],[138,34]]){
   c.save();c.translate(u,v);c.rotate(Math.sin(u)*.24);
   const slab=new Path2D('M-10 -3L-4 -6L7 -5L11 -2L9 3L2 5L-8 4Z');
   c.fillStyle='#655338a8';c.translate(0,2);c.fill(slab);c.translate(0,-2);
   c.fillStyle=u%3?'#c7b48b':'#dfc9a0';c.fill(slab);
   c.strokeStyle='#887862';c.stroke(slab);
   c.strokeStyle='#ffedba';c.stroke(new Path2D('M-9 -2L-4 -5L6 -4'));c.restore();
  }
  for(const [u,v] of [[-208,34],[-112,12],[-76,18],[-48,9],[62,8],[110,4],[202,11],[256,10],[11,91],[56,92]]){
   for(let i=0;i<7;i++){
    const a=u+i*6-16,b=v+Math.cos(i*3.7)*4;
    oval(a+2,b+3,8,3,'#34473760');
    oval(a,b,7,3.8,'#38583e',i%2?.65:-.65);
    oval(a-1,b-1,5,2.6,i%2?'#759048':'#849757',i%2?.65:-.65);
    if((i+u)%3===0){
     for(let j=0;j<5;j++)oval(a+Math.cos(j*1.257)*3,b-4+Math.sin(j*1.257)*3,2.6,2.4,i%2?'#e68c57':'#ffedc4');
     oval(a,b-4,1.8,1.8,'#7d492d');
    }
   }
  }
  tex.refresh();
 }
 return key;
}

export function allotmentWalk(scene:Phaser.Scene,x:number,y:number){
 const key=prepareAllotmentWalk(scene);
 if(key)scene.add.image(x-230,y-56,key).setOrigin(0).setDepth(-930);
}

// The three positions correspond to beds from left to right. These tokens
// use local crop state only, never another resident's public marker.
export class HarvestArch{
 private tokens:Phaser.GameObjects.Image[]=[];
 notice='';
 private readonly scene:Phaser.Scene;
 private readonly x:number;
 private readonly y:number;
 constructor(scene:Phaser.Scene,x:number,y:number){
  this.scene=scene;this.x=x;this.y=y;
 }
 update(beds:readonly ({crop:'radish'|'marigold';readyAt:number}|null)[],now:number){
  const ready:string[]=[];
  for(let i=beds.length;i<this.tokens.length;i++)this.tokens[i]?.setVisible(false);
  for(const [i,bed] of beds.entries()){
   if(!bed||bed.readyAt>now){
    this.tokens[i]?.setVisible(false);
    continue;
   }
   const root=bed.crop==='radish',key='arch-'+bed.crop;
   ready.push((root?'Radish':'Marigold')+' in bed '+(i+1));
   if(!this.scene.textures.exists(key)){
    const tex=this.scene.textures.createCanvas(key,76,100);
    if(!tex)continue;
    const c=tex.context;
    c.scale(2,2);c.translate(19,30);
    const oval=(x:number,y:number,w:number,h:number,color:string,angle=0)=>{
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill();
    };
    const shine=c.createRadialGradient(0,0,6,0,0,19);
    shine.addColorStop(0,'#ffce61af');shine.addColorStop(1,'#ffc24200');
    c.fillStyle=shine;c.fillRect(-19,-19,38,38);
    c.fillStyle='#523d28';c.fillRect(-1.5,-20,3,13);
    c.fillStyle='#ffcf76';c.fillRect(-1,-19,1,10);
    oval(0,1,10,11,'#342f23');oval(0,0,9,10,'#efbc5b');oval(0,0,8,8.5,'#213e39');
    if(root){
     oval(1,4,1.5,3.4,'#fff4d0',-.35);oval(0,1,5,5,'#fff0cd');
     oval(0,0,5,4,'#df5440');oval(-2,-1,1.5,1,'#ffb985');
     oval(-2,-5,3.5,1.6,'#b1d357',.7);oval(2,-5,3.3,1.6,'#80b548',-.75);
    }else{
     for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      oval(4*Math.cos(a),4*Math.sin(a),3.4,2,j%2?'#ffaf29':'#fff08d',a);
     }
     oval(0,0,3.3,3.3,'#a94420');oval(-1,-1,1.5,1.5,'#ff9239');
    }
    tex.refresh();
   }
   const token=this.tokens[i]??=this.scene.add.image(this.x+(i-1)*21,this.y-85+(i===1?0:5),key)
    .setOrigin(.5,.6).setScale(.5).setDepth(this.y+.1);
   if(token.texture.key!==key)token.setTexture(key);
   token.setVisible(true);
  }
  this.notice=ready.length?'Ready · '+ready.join(' · ')+'.':'';
 }
}

// One flower per confirmed contribution. The original collecting and open
// textures still provide stems and soil. No local prediction on submission.
export class WelcomeBed{
 private heads:Phaser.GameObjects.Image[]=[];
 private bee?:Phaser.GameObjects.Graphics;
 private wings?:Phaser.GameObjects.Graphics;
 private left:number;
 private top:number;
 private readonly scene:Phaser.Scene;
 private readonly view:Phaser.GameObjects.Image;
 constructor(scene:Phaser.Scene,view:Phaser.GameObjects.Image){
  this.scene=scene;this.view=view;
  this.left=view.x-view.displayOriginX;
  this.top=view.y-view.displayOriginY;
  const curb=scene.add.graphics().setDepth(-928).setPosition(this.left,this.top);
  curb.fillStyle(0x684530,.24).fillEllipse(76,101,162,32);
  for(let i=0;i<9;i++){
   const x=i*17,y=102+Math.sin(i*.79)*2;
   curb.fillStyle(0x655643).fillRoundedRect(x,y,16,8,3);
   curb.fillStyle(i%3?0xaf9979:0xc3b18a).fillRoundedRect(x,y-2,16,7,3);
   curb.fillStyle(0xf6dc9f).fillRect(x+3,y,9,1);
  }
 }
 get count(){return this.heads.filter(h=>h.visible).length;}
 get visitor(){return this.bee?.visible===true;}
 update(credits:number){
  const {scene,view}=this;
  view.setTexture(credits>=6?'garden-welcome-open':'garden-welcome-collecting');
  for(let i=0;i<6;i++){
   if(i>=credits){this.heads[i]?.setVisible(false);continue;}
   if(this.heads[i]){this.heads[i].setVisible(true);continue;}
   const key='welcoming-marigold-'+i%3;
   if(!scene.textures.exists(key)){
    const tex=scene.textures.createCanvas(key,92,92);
    if(!tex)continue;
    const c=tex.context;
    c.scale(2,2);c.translate(23,23);
    const glow=c.createRadialGradient(0,0,5,0,0,22);
    glow.addColorStop(0,'#ffe278bd');glow.addColorStop(1,'#ffb83200');
    c.fillStyle=glow;c.fillRect(-23,-23,46,46);
    const oval=(x:number,y:number,w:number,h:number,turn:number,color:string)=>{
     c.beginPath();c.ellipse(x,y,w,h,turn,0,Math.PI*2);c.fillStyle=color;c.fill();
    };
    for(const side of [-1,1]){
     oval(side*6,11,7,3,-side*.6,'#2c4c3a');
     oval(side*6,10,6,2,-side*.6,side<0?'#93b452':'#74973d');
    }
    for(const outline of [true,false])for(let j=0;j<9;j++){
     const a=j*Math.PI*2/9+i*.45;
     const color=j<5?['#ef9539','#ce5b34','#efb73b'][i%3]:['#ffe68a','#ff9b66','#ffedac'][i%3];
     oval(6*Math.cos(a),6*Math.sin(a),outline?6:4.5,outline?4:3,a,outline?'#573e2d':color);
    }
    oval(0,0,5,5,0,'#7d4123');oval(0,-1,4,3.6,0,'#c97226');
    for(const [x,y]of[[-2,-2],[1,-3],[1,0]])oval(x,y,1,1,0,'#ffdf75');
    tex.refresh();
   }
   this.heads[i]=scene.add.image(this.left+22+20*i,this.top+68-13*(i%2),key).setDepth(view.depth+.02).setScale(.5);
  }
  if(credits>=6&&!this.bee){
   const bee=this.bee=scene.add.graphics().setDepth(view.depth+.03);
   bee.fillStyle(0x382c24).fillEllipse(0,0,15,10);
   bee.fillStyle(0xffb632).fillEllipse(-3,-1,4,7).fillEllipse(2,-1,3,7);
   bee.fillStyle(0xfff6b5).fillCircle(5,-1,1);
   this.wings=scene.add.graphics().setDepth(view.depth+.04);
   this.wings.lineStyle(1,0x364445).fillStyle(0xe1faff,.92);
   for(const x of [-5,0])this.wings.fillEllipse(x,-5,6,9).strokeEllipse(x,-5,6,9);
  }
  this.bee?.setVisible(credits>=6);
  this.wings?.setVisible(credits>=6);
  if(credits>=6)this.pose(0,false);
 }
 pose(ms:number,motion:boolean){
  if(!this.bee?.visible||!this.wings)return;
  const t=motion?ms*.001:0;
  const x=this.left+72+49*Math.sin(t*1.2),y=this.top+33-9*Math.sin(t*2.4)+3*Math.sin(t*6);
  const facing=Math.cos(t*1.2)<0?-1:1;
  this.bee.setPosition(x,y).setScale(facing,1);
  this.wings.setPosition(x,y).setScale(facing,.75+.24*Math.sin(t*24));
 }
}
