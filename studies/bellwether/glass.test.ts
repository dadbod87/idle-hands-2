import assert from 'node:assert/strict';
import test from 'node:test';
import {act,empty} from './coast.ts';
import {order,finishCount,matches,counts} from './glass.ts';
test('48 order orientations are valid and rotating is reversible',()=>{
 for(let i=0;i<48;i++){
  const {bits}=order(i);
  assert(matches(i,bits));
  assert.equal(counts(bits).length,10);
  assert.equal(order(i+48).bits,bits);
  assert(!matches(i,bits.slice(1)));
  assert(!matches(i,bits.replace('1','0')));
 }
});
test('accept creative solutions with equal totals',()=>{
 const {bits}=order(0);
 let variants=0;
 for(let i=0;i<25;i++)for(let j=i+1;j<25;j++){
  const a=i-i%5+j%5,b=j-j%5+i%5;
  if(bits[i]!=='1'||bits[j]!=='1'||bits[a]!=='0'||bits[b]!=='0')continue;
  const alt=[...bits];alt[i]=alt[j]='0';alt[a]=alt[b]='1';
  assert(matches(0,alt.join('')));variants++;
 }
 // The first star has nested rows, so a second order provides swappable tiles.
 assert.equal(variants,0);
 const sample=order(6).bits.split('');
 sample[6]='0';sample[10]='0';sample[5]='1';sample[11]='1';
 assert(matches(6,sample.join('')));
});
test('no forged palette, early, empty, stale or repeated firing, latest 12 retained',()=>{
 let s=empty();s.stock=[60,30,0];
 const first={type:'fire' as const,job:0,bits:order(0).bits,finish:0};
 assert.equal(act(s,first),s);
 s.book=2;
 assert.equal(act(s,{...first,finish:2}),s);
 assert.equal(act(s,{...first,bits:'0'.repeat(25)}),s);
 assert.equal(finishCount(10),6);
 for(let job=0;job<30;job++){
  const move={...first,job,bits:order(job).bits};
  const next=act(s,move);
  assert.notEqual(next,s);
  assert.equal(act(next,move),next);
  s=next;
 }
 assert.equal(s.glass.gallery.length,12);
 assert.equal(s.relics,30);
 assert.deepEqual(s.stock,[0,0,0]);
 assert.equal(act(s,{...first,job:30,bits:order(30).bits}),s);
 const other=act(s,{type:'hang',id:5});
 assert.deepEqual(other.glass.front,s.glass.gallery[5]);
 assert.equal(act(other,{type:'hang',id:5}),other);
});
