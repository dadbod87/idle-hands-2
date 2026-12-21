import {wildComb} from './hollow-hive.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export const taperKey='ih2:solo:preserves:v1:wax';
export type Taper='lit'|'cool';
export function candleState(s:Store){
 try{
  if(s.getItem(wildComb)!=='1')return null;
  const wax=s.getItem(taperKey);
  if(wax===null)return 'comb';
  return wax==='lit'||wax==='cool'?wax:null;
 }catch{return null;}
}
// The comb is an unlock, not a quantity. Reheating the same candle
// changes one key. Never infer an extra candle from an unknown value.
export function lightTaper(s:Store,from:Taper|'comb',turns=0){
 const next=from==='lit'?'cool':'lit';
 if(candleState(s)!==from||from==='comb'&&turns!==6)return false;
 try{
  s.setItem(taperKey,next);
  return candleState(s)===next;
 }catch{return false;}
}
