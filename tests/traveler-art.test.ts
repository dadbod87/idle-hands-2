import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readdirSync,readFileSync} from 'node:fs';
import {footPair} from '../tools/traveler-gait.ts';

test('All 528 live traveler frames and their earned layers reproduce from the same gait',()=>{
 execFileSync('python3',['tools/create-travelers.py','--check']);
 for(const name of ['mosswalk','work-trousers'])
  execFileSync(process.execPath,['--experimental-strip-types',`tools/create-${name}-art.ts`,'--check']);
 const sheets=readdirSync('public/art/travelers');
 assert.equal(sheets.length,20);
 let frames=0;
 for(const sheet of sheets){
  const svg=readFileSync('public/art/travelers/'+sheet,'utf8');
  const dimensions=svg.match(/width="(\d+)" height="(\d+)"/);
  assert.ok(dimensions);
  const width=Number(dimensions[1]),height=Number(dimensions[2]);
  assert.equal(width%64,0);
  assert.equal(height%80,0);
  assert.doesNotMatch(svg,/<(?:script|image|foreignObject)\b/i);
  const definitions=new Set(Array.from(svg.matchAll(/<radialGradient id="([^"]+)"/g),match=>match[1]));
  for(const [,key] of svg.matchAll(/fill="url\(#([^)]+)\)"/g))
   assert.ok(definitions.has(key),sheet+' is missing '+key);
  assert.ok(svg.includes('fill="url(#coat-west)"')&&svg.includes('fill="url(#coat)"'),sheet);
  assert.equal(svg.match(/fill="url\(#contact\)"/g)?.length,(width/64)*(height/80),sheet);
  frames+=(width/64)*(height/80);
 }
 assert.equal(frames,528);
});
test('Each step keeps a planted foot and alternates lead legs',()=>{
 for(const facing of ['east','west','south','north'] as const){
  for(let i=0;i<7;i++){
   const pair=footPair(facing,i);
   assert.ok(Math.max(...pair.map(([,y])=>y))>=70);
   if(i>0&&i<=3){
    const opposite=footPair(facing,i+3);
    assert.deepEqual(pair.map(([,y])=>y),opposite.map(([,y])=>y).reverse());
   }
  }
 }
});
