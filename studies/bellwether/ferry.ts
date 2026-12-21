// Candidate co-op project. The caller supplies confirmed position and authoritative time.
export const BUILD_MS=6*60*60*1000;
export const needs=[6,4] as const;
export type Bank={timber:number;brass:number};
export type Project={
 stock:Record<string,Bank>;funded:[number,number];deadline:number|null;
 receipts:{owner:string;request:string;material:keyof Bank;count:number;at:number}[];
};
export function newPier(stock:Record<string,Bank>):Project{
 return {stock:structuredClone(stock),funded:[0,0],deadline:null,receipts:[]};
}
export const phase=(p:Project,now:number)=>p.deadline===null?'collecting':now>=p.deadline?'open':'building';
export type Quote={owner:string;request:string;material:keyof Bank;count:number};
export function contribute(p:Project,q:Quote,atPier:boolean,now:number){
 const prior=p.receipts.find(r=>r.owner===q.owner&&r.request===q.request);
 if(prior)return {project:p,status:q.count===prior.count&&q.material===prior.material?'replay':'conflict'} as const;
 const index=q.material==='timber'?0:1;
 if(!atPier||!Number.isSafeInteger(now)||now<0||!Number.isSafeInteger(now+BUILD_MS)||
    !q.request||!Number.isInteger(q.count)||q.count<=0||!Object.hasOwn(p.stock,q.owner)||
    !['timber','brass'].includes(q.material)||p.deadline!==null||p.stock[q.owner][q.material]<q.count||
    q.count+p.funded[index]>needs[index])return {project:p,status:'refused'} as const;
 const next=structuredClone(p);
 next.stock[q.owner][q.material]-=q.count;
 next.funded[index]+=q.count;
 next.receipts.push({...q,at:now});
 if(needs.every((n,i)=>next.funded[i]===n))next.deadline=now+BUILD_MS;
 return {project:next,status:'paid'} as const;
}
export function boardFerry(p:Project,now:number,feet:'steps'|'landing'|'away',confirmed:boolean){
 if(!confirmed||feet==='away'||phase(p,now)!=='open')return null;
 return feet==='steps'?'landing':'steps';
}
