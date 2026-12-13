import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicOutfit,garmentNames} from '../src/game/public-outfit.ts';
import {dressSet,STYLES} from '../src/game/traveler-style.ts';
import {dip,DYES,type Dye} from '../src/game/dye-tub.ts';

test('inspect worn colors only and never carry a private look into Places',()=>{
 const stored=dip(dressSet('sage'),'coat','pearl');
 const worn=dip({...stored,coat:'wizard'},'coat','aurora');
 const shown=publicOutfit(worn,false,false)!;
 assert.deepEqual(shown.dyes,{'coat-wizard':'aurora'});
 assert.deepEqual(garmentNames(shown),['Cowl of reeds','Midnight robe · Storm aurora','Willow crook']);
 assert.equal(worn.dyes?.['coat-sage'],'pearl');
 for(const wrong of [null,undefined,{...worn,name:'My private look'},{...worn,dyes:{'coat-wizard':'bad'}},dressSet('plain')])
  assert.equal(publicOutfit(wrong,false,false),undefined);
});
test('a packed prop alone cannot advertise an outfit or mutate the wearer',()=>{
 const staff={...dressSet('plain'),hand:'wizard' as const};
 assert.equal(publicOutfit(staff,true,false),undefined);
 assert.equal(publicOutfit(staff,false,true),undefined);
 for(const weapon of ['stormglass','pike','maul','repeater'])assert.equal(publicOutfit(staff,false,false,weapon),undefined);
 assert.deepEqual(garmentNames(publicOutfit(staff,false,false)!),['Starwood staff']);
});
test('all cuts and hues keep visible names when hands are busy',()=>{
 for(const style of STYLES.slice(1))for(const dye of Object.keys(DYES) as Dye[]){
  const both=dip(dip(dressSet(style),'head',dye),'coat',dye);
  const names=garmentNames(publicOutfit(both,true,false)!);
  assert.equal(names.length,2);
  assert.ok(names.every(name=>name.endsWith(' · '+DYES[dye][0])));
 }
});
