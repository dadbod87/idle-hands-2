import type {Animal} from '../game/inkwood-wildlife.ts';

export const calls={fox:'fox-chuff',owl:'owl-answer',snail:'snail-pop'} as const satisfies Record<Animal,string>;
export type Call=typeof calls[Animal];

// A breath through leaves, two soft falling hoots, or a pair of wet pops.
// Keep the woodland calls well below combat warnings.
export function woodlandCall(id:Call,rate:number){
 const owl=id==='owl-answer',fox=id==='fox-chuff';
 const pcm=new Float32Array(Math.ceil(rate*(owl?.813:fox?.437:.293)));
 let seed=169,air=0,low=0;
 for(const [delay,span,weight] of owl?[[0,.24,.76],[.295,.51,1]]:
     fox?[[0,.14,.75],[.163,.27,1]]:[[0,.103,1],[.132,.154,.75]]){
  let phase=0;
  for(let i=Math.ceil(delay*rate);i<(delay+span)*rate;i++){
   const u=(i/rate-delay)/span;
   const hz=owl?(delay?346:421)+28*Math.sin(Math.PI*u)-44*u:
     fox?630-302*u+35*Math.sin(9*u):(delay?451:684)+604*u;
   phase+=Math.PI*2*hz/rate;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const grain=seed/2147483648-1;
   air+=.47*(grain-air);low+=.13*(grain-low);
   const voice=owl?.055*(Math.sin(phase)+.13*Math.sin(phase*2)):
    fox?.11*(air-low)+.026*Math.sin(phase):.067*Math.sin(phase)*Math.exp(-3*u);
   pcm[i]=weight*Math.sin(Math.PI*u)**(fox?1.4:2)*voice;
  }
 }
 return pcm;
}
