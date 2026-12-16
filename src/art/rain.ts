/** Repeating rain is located in world pixels; fall is independent of camera motion.
 * Whole-tile wraps are visually identical and keep the compositor layer bounded. */
export function rainTranslation(cameraX:number,cameraY:number,fall:number){
 const mod=(value:number,period:number)=>((value%period)+period)%period;
 return{x:-mod(cameraX,192),y:fall-mod(cameraY,96)};
}

/** Same world pattern, including its overscan, projected into CSS pixels. */
export function rainLayer(cameraX:number,cameraY:number,fall:number,zoom:number){
 if(!Number.isFinite(zoom)||zoom<=0)throw new Error('Positive rain projection zoom required.');
 const p=rainTranslation(cameraX,cameraY,fall);
 return{x:p.x*zoom,y:p.y*zoom,periodX:192*zoom,periodY:96*zoom,inset:192*zoom};
}

// The rain sheet moves continuously. The opening in its parent follows
// only the world camera, leaving the surrounding street wet.
export function rainOpening(b:{x:number;y:number;width:number;height:number},tile:number,cameraX:number,cameraY:number,zoom:number){
 const left=Math.floor((b.x*tile-cameraX)*zoom),right=Math.ceil(((b.x+b.width)*tile-cameraX)*zoom);
 const top=Math.floor(((b.y-1)*tile-cameraY)*zoom),bottom=Math.ceil(((b.y+b.height)*tile-cameraY)*zoom);
 return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}px ${top}px, ${right}px ${top}px, ${right}px ${bottom}px, ${left}px ${bottom}px, ${left}px ${top}px)`;
}
