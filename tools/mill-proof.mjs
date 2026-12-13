import {RiverMill} from '../src/phaser/RiverMill.ts';
import {millSignal,newMill,MILL_EXTENSIONS} from '../src/game/river-mill.ts';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

// Capture the real drawing calls. This isolates the artwork from camera and terrain.
const color=n=>'#'+n.toString(16).padStart(6,'0');
class Layer {
 parts=[];degrees=0;visible=true;alpha=1;
 setVisible(v){this.visible=v;return this;}
 setAlpha(a){assert(a>=0&&a<=1);this.alpha=a;return this;}
 clear(){this.parts=[];return this;}
 setPosition(x,y){this.x=x;this.y=y;return this;}
 setDepth(d){this.depth=d;return this;}
 setRotation(a){this.degrees=a*180/Math.PI;return this;}
 fillStyle(n,opacity=1){this.fill='fill="'+color(n)+'" opacity="'+opacity+'"';return this;}
 lineStyle(width,n){this.stroke='stroke-width="'+width+'" stroke="'+color(n)+'" fill="none"';return this;}
 add(tag,coordinates,style=this.fill){
  for(const v of Object.values(coordinates))if(typeof v==='number')assert(Number.isFinite(v));
  this.parts.push('<'+tag+' '+Object.entries(coordinates).map(([k,v])=>k+'="'+v+'"').join(' ')+' '+style+'/>');return this;
 }
 lineBetween(x1,y1,x2,y2){return this.add('line',{x1,y1,x2,y2},this.stroke);}
 fillEllipse(cx,cy,w,h){return this.add('ellipse',{cx,cy,rx:w/2,ry:h/2});}
 fillCircle(cx,cy,r){return this.add('circle',{cx,cy,r});}
 strokeCircle(cx,cy,r){return this.add('circle',{cx,cy,r},this.stroke);}
 fillRect(x,y,width,height){return this.add('rect',{x,y,width,height});}
 fillRoundedRect(x,y,width,height,rx){return this.add('rect',{x,y,width,height,rx});}
 fillTriangle(...coords){return this.add('polygon',{points:coords.join(' ')});}
 destroy(){this.clear();}
}
const layers=[];
const mill=new RiverMill({add:{graphics(){const layer=new Layer();layers.push(layer);return layer;}}});
const [walls,beacon,wheel]=layers;
assert(walls.depth<wheel.depth&&wheel.depth<beacon.depth);
const scene=()=>layers.filter(l=>l.visible).sort((a,b)=>a.depth-b.depth).map(l=>'<g opacity="'+l.alpha+'" transform="translate('+(l.x-layers[0].x)+' '+(l.y-layers[0].y)+') rotate('+l.degrees+')">'+l.parts.join('')+'</g>').join('');
const images=[];
for(let deliveries=0;deliveries<=18;deliveries++){
 const state={...newMill(),deliveries,deadline:deliveries&&deliveries%6===0?3000:0};
 mill.paint(millSignal(state,1000),1000,false);
 const before=scene();
 mill.paint(millSignal(state,3000),3000,false);
 if(state.deadline)assert.notEqual(scene(),before);
 assert.equal(wheel.parts.length>0,deliveries===18);
 images.push(scene());
}
assert.equal(new Set(images).size,19);
mill.paint(millSignal({...newMill(),deliveries:18},6000),6000,true);
assert.equal(wheel.degrees,0);
const expanded=new Set([scene()]);
for(const extension of MILL_EXTENSIONS){
 const state={...newMill(),deliveries:18,workers:{a:{count:18+extension.at,nextAt:0,leg:0,route:0}}};
 mill.paint(millSignal(state,6000),6000,true);
 assert.equal(beacon.visible,extension.name==='Ferry beacon');
 assert.equal(wheel.degrees,0);
 expanded.add(scene());
}
assert.equal(expanded.size,4);
assert.equal(beacon.alpha,1);
mill.paint(millSignal({...newMill(),deliveries:18},9000),9000,false);
assert.equal(beacon.visible,false);
assert.equal(wheel.degrees,180);
mill.destroy();assert(layers.every(l=>l.parts.length===0));
const stages=['Ruins','Footings','Timber frame','Open mill'];
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 340" width="1040" height="340">
 <rect width="1040" height="340" fill="#102732"/>
 <text x="32" y="46" font-family="Georgia,serif" font-size="28" fill="#ffe1a8">Riverwalk mill</text>
 <text x="1008" text-anchor="end" y="44" font-family="sans-serif" font-size="14" fill="#bed7cd">IDLE HANDS II  /  ART STUDY</text>
 ${[0,6,12,18].map((count,i)=>`<g transform="translate(${138+255*i} 230)">
  <rect x="-118" y="-156" width="236" height="186" fill="#95babb" rx="9"/>
  <path d="M-118-43L-82-78L-20-44L52-85L118-54V0H-118Z" fill="#497e72"/>
  <path d="M-118-13Q-40-26 118-13V22H-118Z" fill="#81a565"/>
  <rect x="-118" y="5" width="236" height="18" fill="#427e86"/>
  ${images[count]}
  <text y="64" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="#ffe1a8">${stages[i]}</text>
  <text y="88" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#c8e2d8">${count} loads delivered</text>
 </g>`).join('')}
</svg>`;
await mkdir('.local',{recursive:true});
await writeFile('.local/Riverwalk-Mill.svg',svg);
console.log('All 19 delivery counts differ. Three deadlines, wheel, all extensions, beacon, reduced motion and cleanup passed.');
