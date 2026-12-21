// World pixels on the 576 × 832 Inkwood ground plate. The shelves are
// ankle-deep. They never create a new barrier or change an arrival point.
export const deck={x:304,half:49,top:736};
export function waterline(x:number){
 const bend=(x-deck.x)/246;
 return 768+54*bend*bend+10*Math.sin(x/36)+5*Math.sin(x/13);
}
export function fordSurface(x:number,y:number){
 if(y<deck.top)return 'leaf';
 if(Math.abs(x-deck.x)<=deck.half)return 'board';
 return y>waterline(x)?'pool':'leaf';
}
