export const labels=['Breakwater','Old mooring','Beacon','Pearwater Croft','Heron Lodge','Beacon House','Tide vault','Iona’s bench','Pier works','Tide steps','Crossroads','North lane','East lane','Quay road','Hill bend'];
export type XY=[number,number];
export const points:XY[]=[[375,611],[617,805],[1110,650],[310,392],[772,205],[1084,453],[1235,286],[570,448],[784,678],[621,650],[681,535],[619,328],[922,489],[930,615],[989,306]];
export const links=[[0,9],[1,9],[2,13],[3,11],[3,0],[4,11],[4,14],[5,12],[6,14],[7,10],[7,11],[8,9],[8,13],[9,10],[10,12],[12,13],[12,14],[5,14]];
export function distance(a:XY,b:XY){return Math.hypot(a[0]-b[0],a[1]-b[1])}
export function route(origin:number,target:number){
 const cost=points.map(()=>Infinity),prev=points.map(()=>-1),done=new Set<number>();
 cost[origin]=0;
 while(!done.has(target)){
  const n=points.map((_,i)=>i).filter(i=>!done.has(i)).sort((a,b)=>cost[a]-cost[b])[0];
  if(n===undefined||!Number.isFinite(cost[n]))throw Error('No road');
  done.add(n);
  for(const [a,b] of links){
   if(a!==n&&b!==n)continue;
   const j=a===n?b:a,next=cost[n]+distance(points[n],points[j]);
   if(next<cost[j]){cost[j]=next;prev[j]=n;}
  }
 }
 const path=[];
 for(let at=target;at!==origin;at=prev[at])path.unshift(at);
 return path;
}
