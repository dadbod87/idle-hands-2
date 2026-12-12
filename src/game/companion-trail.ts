type Step={x:number;y:number;distance:number};
// Retain only the last short stretch of the actual walk. No pathfinding or collision changes.
export class CompanionTrail{
 private path:Step[]=[];
 private distance=0;
 private facing=1;
 private point={x:0,y:0};
 follow(x:number,y:number){
  const prior=this.path.at(-1);
  const stride=prior?Math.hypot(x-prior.x,y-prior.y):Infinity;
  if(stride>85){
   this.path=[{x,y,distance:0}];
   this.distance=0;
   this.facing=1;
   this.point={x:x-34,y:y+2};
  }else if(stride>=.5){
   this.distance+=stride;
   this.path.push({x,y,distance:this.distance});
   const target=this.distance-35;
   while(this.path.length>2&&this.path[1].distance<=target)this.path.shift();
   const [a,b]=this.path;
   const t=Math.min(1,Math.max(0,(target-a.distance)/(b.distance-a.distance)));
   const px=a.x+t*(b.x-a.x),py=a.y+t*(b.y-a.y);
   this.point={x:px+Math.min(0,target),y:py+2};
   if(Math.abs(x-px)>1)this.facing=x>px?1:-1;
  }
  // Keep the companion readable if the player doubles back.
  const near=Math.max(0,1-Math.hypot(x-this.point.x,y-this.point.y)/31);
  return {x:this.point.x,y:this.point.y+23*near,facing:this.facing,distance:this.distance};
 }
}
