import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inlineDrawing} from '../tools/portable-svg.mjs';

test('portable art keeps accents and astral characters through the loader’s binary string',()=>{
 const svg=readFileSync('public/art/variety/building-cafe.svg','utf8');
 for(const text of [svg,'<text>📮 &amp; Marlow’s café</text>','<title>Ticket #9</title>']){
  const binary=atob(inlineDrawing(text).split(',')[1]);
  assert.doesNotMatch(binary,/[^\x00-\x7f]/);
  assert.equal(binary.replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))),text);
 }
});
