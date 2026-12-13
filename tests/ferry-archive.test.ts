import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chapters,crossingEnding,storyArchive} from '../src/game/ferry-archive.ts';

test('out-of-order visits never spoil or permanently skip a voiced letter',()=>{
 const visited=new Set(['commons-pond','commons-riverwalk']);
 assert.deepEqual(storyArchive(visited,0),[]);
 visited.add('bench');
 assert.deepEqual(storyArchive(visited,0).map(r=>r.key),['chapter0']);
 visited.add('commons-market');visited.add('commons-orchard');
 assert.equal(storyArchive(visited,0).length,5);
 for(const n of [0,1,2,3,100]){
  const rows=storyArchive(visited,n);
  assert.equal(rows.length,5+Math.min(3,n));
  assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 }
});

test('each archived line exactly matches a timed recording on disk',()=>{
 const score=JSON.parse(readFileSync('public/audio/ferry/score.json','utf8'));
 assert.equal(score.ending.map((clip:{line:string})=>clip.line).join(' '),crossingEnding);
 for(const r of storyArchive(new Set(chapters.map(([id])=>id)),3)){
  assert.equal(score[r.key].map((clip:{line:string})=>clip.line).join(' '),r.text);
 }
 for(const clips of Object.values(score) as {name:string;line:string;times:number[]}[][]){
  for(const {name,line,times} of clips){
   assert.equal(times.length,line.split(/\s+/).length);
   assert(times.every((t,i)=>Number.isSafeInteger(t)&&t>=0&&(!i||t>=times[i-1])));
   assert(readFileSync('public/audio/ferry/'+name+'.mp3').length>1000);
  }
 }
});
