import {crownCount,type Brush} from './woodland.ts';

export function oval(c:Brush,x:number,y:number,w:number,h:number,fill:string,stroke?:string){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.stroke();}
}
export function light(c:Brush,x:number,y:number,r:number,color:string){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
}
// The verge continues this random sequence. Keep it independent of the
// texture cache and use identical placement for direct entry and preview.
export function ridgeLayout(w:number,h:number){
 let seed=14637;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const trees:{x:number;y:number;scale:number;kind:number;fade:number}[]=[];
 for(let row=-11;row<=18;row++)for(let col=-18;col<=26;col++){
  const x=col*94+rand()*65,y=row*85+rand()*48;
  if(x>-46&&x<w+46&&y>-18&&y<h+142)continue;
  if(y>h&&Math.abs(x-w/2)<115)continue;
  const distance=Math.max(-x,x-w,-y,y-h);
  const fade=Math.max(.25,1.1-distance/780);
  trees.push({x,y,scale:.72+rand()*.63,kind:Math.floor(rand()*crownCount),fade});
 }
 // Bake the far hillside once. Hundreds of off-screen tree sprites would
 // otherwise be in the scene's display list on even the narrowest phone.

 const sorted=trees.sort((a,b)=>a.y-b.y);
 return {sorted,rand};
}

export function paintRidge(c:Brush,w:number,sorted:ReturnType<typeof ridgeLayout>['sorted'],crown:(kind:number)=>CanvasImageSource){
  c.scale(1/3,1/3);c.translate(1696,1060);
  // Paint the understory on the same distant plate. Leave the walking
  // area clear, feathering into shade as the forest closes in.
  for(const side of [-1,1]){
   c.save();c.translate(side<0?0:w,0);c.scale(side,1);
   const ground=c.createLinearGradient(0,0,900,0);
   ground.addColorStop(0,'#315b4400');ground.addColorStop(.18,'#315b44ad');
   ground.addColorStop(.42,'#234c48ed');ground.addColorStop(1,'#49706a');
   c.fillStyle=ground;c.fillRect(0,-1060,1696,2688);
   for(const tree of sorted){
    const u=side<0?-tree.x:tree.x-w;
    if(u<40)continue;
    const v=tree.y;
    light(c,u,v,75+tree.kind*5,tree.kind%3?'#162f3866':'#bbcf685c');
    oval(c,u+12,v,53,11,'#17333054');
    if(tree.kind%2===0){
     for(let i=0;i<4;i++){
      const x=u+29+i*8,y=v+5+Math.sin(tree.kind+i)*7;
      oval(c,x,y,13,10,'#24473e');
      oval(c,x-2,y-4,10,6,i%2?'#52784a':'#45664a');
      oval(c,x-6,y-7,4,2,'#93a75f');
     }
    }
   }
   c.restore();
  }
  for(const {x,y,scale,kind,fade} of sorted){
   if(fade>.68)continue;
   const source=crown(kind);
   c.globalAlpha=fade;
   c.drawImage(source,x-64*scale,y-131*scale,128*scale,148*scale);
  }
}
