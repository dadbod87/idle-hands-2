import assert from 'node:assert/strict';
import {act,empty,quantity,loom,type Move} from './coast.ts';
export function sponsorLog(count:number){
 let s=empty();
 const moves:Move[]=[];
 function doIt(m:Move){
  const next=act(s,m);
  assert.notEqual(s,next);
  s=next;moves.push(m);
 }
 for(let i=0;i<3;i++)doIt({type:'survey',id:i});
 doIt({type:'home',id:0});
 for(let k=0;k<count;k++){
  for(const id of [0,1,2]){
   while(s.stock[id]<quantity(s.book,id)){
    const {slots,order}=loom(s.gathers);
    function route(path:number[]):number[]|null{
     if(path.length===5)return path;
     for(let i=0;i<9;i++){
      const prev=path.at(-1);
      if(path.includes(i)||slots[i]!==order[path.length]||prev!==undefined&&Math.abs((prev%3)-(i%3))+Math.abs(Math.floor(prev/3)-Math.floor(i/3))!==1)continue;
      const next=route([...path,i]);if(next)return next;
     }
     return null;
    }
    doIt({type:'weave',path:route([])!});
   }
   doIt({type:'make',id});doIt({type:'ship',id});
  }
  doIt({type:'bind'});
  if(s.choice)doIt({type:'choose',id:k});
 }
 return {s,moves};
}
