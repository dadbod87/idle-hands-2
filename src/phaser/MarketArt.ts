import type Phaser from 'phaser';

// Original town illustrations. Paint once per texture manager, then use
// ordinary world sprites so sorting, roof fading and lighting stay intact.
function illustration(scene:Phaser.Scene,key:string,width:number,height:number,paint:(ctx:CanvasRenderingContext2D)=>void){
 if(!scene.textures.exists(key)){
  const texture=scene.textures.createCanvas(key,width*2,height*2);
  if(!texture)throw Error('Cannot create '+key);
  const ctx=texture.getContext();
  ctx.scale(2,2);
  ctx.lineCap='round';
  ctx.lineJoin='round';
  paint(ctx);
  texture.refresh();
 }
 return scene.add.image(0,0,key).setOrigin(0).setScale(.5);
}

function brushes(c:CanvasRenderingContext2D){
 function path(points:number[],fill:string,stroke='',weight=1){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke();}
 }
 function box(x:number,y:number,w:number,h:number,fill:string,stroke='',radius=0){
  c.beginPath();c.roundRect(x,y,w,h,radius);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke();}
 }
 function oval(x:number,y:number,w:number,h:number,color:string,rotation=0){
  c.beginPath();c.ellipse(x,y,w,h,rotation,0,2*Math.PI);c.fillStyle=color;c.fill();
 }
 return {path,box,oval};
}

// The market occupies the existing nine by four tile footprint. Leave the
// center of the counter quiet behind the traveler and the fair ribbon.
export function marketHall(scene:Phaser.Scene,x:number,y:number){
 return illustration(scene,'market-hall-v1',320,192,c=>{
  const {box,path,oval}=brushes(c);
  const ink='#413b34',dark='#593e32',wood='#986044',light='#dd9d60';
  oval(160,177,149,13,'#48432d47');
  box(22,76,276,87,dark,ink);
  for(let i=0;i<17;i++){
   const u=24+i*16;
   box(u,80,15,78,i%3?'#76503b':'#6b4938');
   box(u+1,84,1,64,'#ae795457');
  }
  box(23,108,274,5,wood,ink);
  box(23,109,274,1,light);
  for(const flip of [false,true]){
   c.save();
   if(flip){c.translate(320,0);c.scale(-1,1);}
   path([30,74,88,74,30,127,30,114,66,81,30,81],wood,ink,2);
   box(26,74,12,94,wood,ink,2);box(28,78,3,80,light);
   for(const y of [90,148])box(25,y,14,6,'#4b5b51',ink,1);
   // Warm glass corner lamps.
   path([13,77,13,100,28,100],'',ink,2);
   box(6,97,14,18,'#f6b94f',ink,3);
   box(9,100,4,11,'#fff4b0', '',2);
   path([3,98,13,91,23,98],'#497066',ink,1.6);
   box(6,114,14,3,ink);
   c.restore();
  }
  // A copper ridge and staggered terracotta shingles.
  path([2,76,60,6,260,6,318,76],wood,ink,3);
  const tiles=['#b75037','#cc6746','#da7851','#b6593d','#c15a3d'];
  for(let row=0;row<5;row++){
   const top=7+row*13,left=60-row*11,count=11+row;
   for(let i=0;i<count;i++){
    const a=left+i*(320-2*left)/count,b=left+(i+1)*(320-2*left)/count;
    const d=(i/count-.5)*22;
    path([a,top,b,top,b+d+22/count,top+13,a+d,top+13],tiles[(i*7+row*3+i*row)%5],'#854532',1);
    path([a+2,top+2,a+d+2,top+11],'','#f5a264',1.3);
    path([a+d+1,top+12,b+d+22/count-1,top+12],'','#973f30',2);
   }
  }
  box(55,3,210,6,'#b95836',ink,3);box(58,4,204,2,'#ffbb75');
  box(3,71,314,9,wood,ink,2);box(5,72,310,2,light);
  // Painted canvas trim. The separate progress flags hang below this edge.
  for(let i=0;i<22;i++){
   const u=6+i*14;
   box(u,76,14,12,i%2?'#26635d':'#ffe4ab',ink,4);
   box(u+1,77,12,4,i%2?'#488978':'#fff2cd');
  }
  box(88,47,144,29,dark,ink,5);
  box(91,49,138,23,'#1e514b','#dca65a',4);
  for(const u of [99,221])path([u-3,60,u,55,u+3,60,u,65],'#f7c473');
  c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#fff1cd';
  c.fillText('MARKET SHELTER',160,64,108);
  // Baskets of orchard fruit and folded cloth.
  for(const [u,col,glint] of [[48,'#cb4930','#ff9564'],[92,'#95ab42','#e5e778']] as const){
   for(let i=0;i<7;i++){
    const a=u+5+(i%4)*9+(i<4?0:4),b=i<4?133:126;
    oval(a,b,5.5,5.5,ink);oval(a,b,4.6,4.6,col);oval(a-1,b-2,1.7,1,glint);
    oval(a+2,b-5,3,1.4,'#649151',-.5);
   }
   box(u,135,38,10,wood,ink,2);box(u,136,38,3,light);
  }
  for(let i=0;i<3;i++){
   box(183+i*2,137-i*7,42-i*2,8,['#d79151','#56877c','#efcd89'][i],ink,4);
   box(191+i*2,138-i*7,3,5,'#ffe3ae');
  }
  for(let i=0;i<3;i++){
   const u=233+10*i;
   box(u+2,124,5,9,light,ink);box(u,130,10,14,'#b66435',ink,3);box(u+1,134,8,6,'#f3d59c');
  }
  box(18,146,284,36,wood,ink,4);
  for(let i=0;i<20;i++)box(21+i*14,152,12,27,i%3?'#af724a':'#a26748');
  box(16,144,288,8,light,ink,3);box(18,145,284,2,'#f5c587');
  box(19,176,282,5,dark,ink,1);
  for(const u of [44,102,189,247]){
   box(u,152,22,24,'#326762',ink,1);
   path([u+5,164,u+11,156,u+17,164,u+11,172],'#d1a256');
   oval(u+11,164,3,4,'#33615b');
  }
  // The cut through the counter follows the three-tile walkable entrance.
  c.clearRect(112,138,96,54);
  for(const u of [106,208])box(u,135,7,48,wood,ink,2);
 }).setPosition(x-16,y-46);
}

export function wildflowers(scene:Phaser.Scene,x:number,y:number,seed:number){
 return illustration(scene,'commons-blooms-'+seed,124,56,c=>{
  const {oval,path}=brushes(c);
  let state=seed+19;
  const random=()=>((state=state*16807%2147483647)/2147483647);
  for(let i=0;i<18;i++){
   const u=16+random()*92,v=21+random()*20;
   oval(u,v,12,6,'#596f454d');
  }
  for(let i=0;i<48;i++){
   const u=10+random()*104,v=20+i*.55;
   for(let j=-1;j<=1;j++)oval(u+j*3,v-3,2,4+random()*3,j===1?'#597d50':'#779148',j*.75);
   if(random()<.49)continue;
   const h=v-7-random()*8;
   path([u,v,u+1,h],'','#436448',1.3);
   const color=['#ffdfa1','#f3a044','#d5796c','#fff2ce'][(i+seed)%4];
   for(let j=0;j<5;j++)oval(u+1+Math.sin(j*1.257)*2,h+Math.cos(j*1.257)*2,1.6,1.6,color);
   oval(u+1,h,1.5,1.5,'#a05a35');
  }
 }).setPosition(x-6,y-10).setDepth(-989);
}

// Persistent floor and counter. Never fade the exit with the roof.
export function marketInside(scene:Phaser.Scene,x:number,y:number){
 return illustration(scene,'market-inside-v1',320,192,c=>{
  const {box,oval,path}=brushes(c);
  const ink='#382c30',oak='#975836',brass='#f8c675';
  box(16,40,288,134,'#563736',ink,5);
  for(let i=0;i<11;i++){
   const v=65+10*i;
   box(19,v,282,9,i%2?'#bd8352':'#b67b51');
   box(20,v,280,1,'#e3ac68');
   for(let j=0;j<3;j++)box(43+j*90+(i%2)*40,v,2,9,'#79503d');
  }
  box(114,86,92,86,'#285352',ink,4);box(119,91,82,76,'#427472',brass,3);
  for(const v of [108,136,156])path([151,v,160,v-7,169,v,160,v+7],brass);
  for(const u of [18,273]){
   box(u,41,29,128,oak,ink,3);
   for(let k=0;k<4;k++){
    box(u+2,45+k*30,25,24,'#663b33',ink,2);
    for(let i=0;i<5;i++)oval(u+7+i%3*7,53+k*30+Math.floor(i/3)*8,4,5,['#d95c42','#9bb24e','#f4c164','#8ab4af'][k]);
   }
  }
  for(const u of [47,208]){box(u,142,65,32,oak,ink,2);box(u,142,65,7,'#dfa264',ink,2);}
  box(45,19,230,58,'#493139',ink,5);
  for(let i=0;i<15;i++){
   const u=50+i*15;
   box(u,32+i%3*3,10,17,'#698a71',ink,3);box(u+2,29+i%3*3,6,6,brass,ink,2);
  }
  box(44,54,232,6,oak,ink,2);
  // The trader leans over the back rail.
  box(138,49,44,32,'#37736e',ink,9);
  oval(160,40,18,19,ink);oval(160,40,16,17,'#d99966');
  for(const u of [154,166])oval(u,41,2,3,ink);
  path([155,47,160,49,165,47],'',ink,2);
  oval(160,26,20,10,'#a84f42');box(138,28,44,7,brass,ink,2);
  box(45,67,230,13,oak,ink,3);box(44,64,232,7,'#edb46b',ink,2);
  for(const u of [141,179])oval(u,65,6,5,'#e6ab79');
 }).setPosition(x-16,y-46);
}
