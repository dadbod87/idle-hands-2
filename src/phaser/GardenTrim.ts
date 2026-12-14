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
