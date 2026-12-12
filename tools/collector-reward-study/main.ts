import {
 claimStudyPrize, GUARANTEED_WIN, makeRewardStudy, recordStudyWin, REWARD_STUDY_ITEMS,
} from '../../src/design/collector-reward-routes.ts';

const battle=document.querySelector<HTMLParagraphElement>('#battle-receipt')!;
const forge=document.querySelector<HTMLParagraphElement>('#forge-receipt')!;
const quest=document.querySelector<HTMLParagraphElement>('#quest-receipt')!;
const collection=document.querySelector<HTMLUListElement>('#collection')!;
const markTotal=document.querySelector<HTMLElement>('#mark-total')!;
const marks=document.querySelector<HTMLProgressElement>('#marks')!;
const recover=document.querySelector<HTMLButtonElement>('#recover')!;
const craftButton=document.querySelector<HTMLButtonElement>('#craft')!;
const questButton=document.querySelector<HTMLButtonElement>('#quest')!;
const sampleRolls=new URLSearchParams(location.search).has('misses')?[.8]:[.8,.55,.05];
let state=makeRewardStudy();
let attempts=0;

function render(){
 marks.value=state.marks;
 markTotal.textContent=state.owned.dial?'Dial collected':state.marks+' of '+GUARANTEED_WIN;
 const recovering=!state.owned.dial&&state.marks===GUARANTEED_WIN;
 recover.hidden=!recovering&&!state.owned.dial;
 recover.textContent=state.owned.dial?'Dial collected':'Claim recovered dial';
 recover.setAttribute('aria-disabled',String(!!state.owned.dial));
 craftButton.setAttribute('aria-disabled',String(!!state.owned.lantern));
 questButton.setAttribute('aria-disabled',String(!!state.owned.pin));
 const entries=Object.entries(REWARD_STUDY_ITEMS).flatMap(([id,item])=>{
  if(!state.owned[id as keyof typeof REWARD_STUDY_ITEMS])return [];
  const row=document.createElement('li');
  row.textContent=item.name+' · '+item.tier+' · '+item.source;
  return [row];
 });
 const empty=document.createElement('li');
 empty.textContent='Your finds will appear here.';
 collection.replaceChildren(...(entries.length?entries:[empty]));
}

document.querySelector('#win')!.addEventListener('click',()=>{
 const result=recordStudyWin(state,'sample-'+attempts,sampleRolls[attempts%sampleRolls.length]);
 attempts++;
 state=result.state;
 battle.textContent={
  dial:'Rare find: Blue Enamel Dial. Its needle still points to Monday.',
  'recovery-ready':'Recovery notes complete. You can claim the dial.',
  mark:'One recovery note added. Ordinary salvage is still yours.',
  salvage:'Ordinary salvage earned. You already own the dial.',
 }[result.receipt.outcome];
 render();
});
recover.addEventListener('click',()=>{
 const next=claimStudyPrize(state,'dial',true);
 if(next===state)return;
 state=next;
 battle.textContent='Blue Enamel Dial collected from your recovery notes.';
 render();
});
craftButton.addEventListener('click',()=>{
 const next=claimStudyPrize(state,'lantern',true);
 if(next===state)return;
 state=next;
 forge.textContent='Rare craft: Night Shift Lantern collected.';
 render();
});
questButton.addEventListener('click',()=>{
 const next=claimStudyPrize(state,'pin',true);
 if(next===state)return;
 state=next;
 quest.textContent='Quest complete: Waterline Pin collected.';
 render();
});
render();
