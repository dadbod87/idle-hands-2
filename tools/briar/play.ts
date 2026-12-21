import {PaceTrail} from './pace-trail.ts';
import {CourtDay} from './court-day.ts';
import {Casebook,cases} from './casebook.ts';
import {FootworkQuiz} from './rehearsal.ts';
import {landingGuide} from './quickstep.ts';
import {Tumble} from './sit-down.ts';
import {ClearingPad,type PadAction} from './controller.ts';
import {PawCourt} from './paw-court.ts';
import {acornChime} from './acorn-chime.ts';
import {Rehearsal,warmup} from './rehearsal.ts';
import {WoodlandPress} from './press.ts';
import {reviewHit} from './review.ts';
import {woodland} from './woodland.ts';
import {StepTrail} from './step-trail.ts';
import {allowSecondaryTouch} from '../../src/ui/secondary-touch.ts';
import {HollowMusic} from './music.ts';
import {Steering,CursorSteering} from './steering.ts';
import {BriarStatement} from '../../src/game/briar-statement.ts';
import {witnessSection} from '../../src/ui/briar-statement.ts';
import Phaser from 'phaser';
import {SoloBout,type Mode} from './session.ts';
import {BriarHollowArt} from '../../src/phaser/BriarHollowArt.ts';
import {BriarControls} from '../../src/ui/briar-controls.ts';
import {ART,facingFor,walkFrame,type Facing} from '../../src/art/kit.ts';
import {residentFrame} from '../../src/art/variety.ts';
import {renderFieldCue,type FieldCue} from '../../src/audio/combat-cues.ts';
import {TILE} from '../../src/game/world.ts';
import {BRIAR_PRINT_STOP,HOLLOW_NORTH,HOLLOW_POSTS,HOLLOW_START} from '../../src/game/briar-hollow-room.ts';

declare const TRAVELER:string;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const get=(id:string)=>document.getElementById(id)!;
const field=get('field'),feedback=get('feedback'),panel=document.querySelector('dialog')!;
const keys=new Set<string>();
const steering=new Steering();
const cursor=new CursorSteering();
const ring=get('ring');
function stopSteering(){
 if(cursor.finish())bout.stop();
 steering.cancel();ring.hidden=true;
}
window.addEventListener('resize',()=>{bout.cancelStep();stopSteering();});
const press=new WoodlandPress();
let day:CourtDay|undefined;
const files=new Casebook();
files.sync();
let page=files.next;
const race=new PaceTrail();
let showRace=false;
get('ghost').onclick=()=>{
 showRace=!showRace;
 get('ghost').textContent='Race my trail · '+(showRace?'On':'Off');
 get('ghost').setAttribute('aria-pressed',String(showRace));
};
function trackCase(){
 if(bout!==original)return;
 const time=race.observe(bout);
 if(!bout.file||!bout.done)return;
 const finish=bout.courtResult;
 if(day&&finish)day.record(bout.file,{...finish,acorns:bout.acorns});
 const result=files.record(bout);
 if(result)ruling=[result,time].filter(Boolean).join(' ');
}
let ruling='';
function filePage(){
 const row=cases[page]!;
 get('best-case').textContent=[race.best(page,false),race.best(page,true)].join(' / ');
 get('case-count').textContent='The Bailiff’s casebook · '+files.count+'/18';
 get('case-rank').textContent=files.rank;
 get('file-title').textContent=(page+1)+'/6 · '+row[0];
 get('file-story').textContent=row[1];
 get('seals').setAttribute('aria-label',files.stamps(page));
 for(let i=0;i<3;i++)get('stamp'+i).dataset.earned=String(files.earned(page,i));
 get('take-file').textContent='Start case '+(page+1)+' · Acorn audit';
 get('save-files').hidden=files.saved;
 get('filing').textContent=files.saveNote;
}
get('next-file').onclick=()=>{page=(page+1)%cases.length;filePage();};
get('prev-file').onclick=()=>{page=(page+cases.length-1)%cases.length;filePage();};
get('save-files').onclick=()=>{files.sync(true);filePage();get('take-file').focus();};
get('take-file').onclick=()=>{
 if(court||!panel.open)return;
 bout.startCase(page);ruling='';view=bout.view();panel.close();hud.paint();
};
function playDayRound(action:'start'|'next'|'retry'){
 if(!panel.open||court||bout!==original)return;
 if(action==='start')day=new CourtDay();
 if(!day?.begin(bout,action==='retry'))return;
 ruling='';view=bout.view();panel.close();hud.paint();
}
get('day-start').onclick=()=>playDayRound('start');
get('day-next').onclick=()=>playDayRound('next');
get('day-retry').onclick=()=>playDayRound('retry');
function dayReport(){
 if(!day?.owns(bout.file))day=undefined;
 const visible=!!day&&bout.done;
 get('day-slip').hidden=!visible;
 get('day-start').hidden=!!day&&!day.complete;
 if(!day||!visible)return;
 get('day-score').textContent='Court Day · '+day.total+'/18';
 get('day-slots').setAttribute('aria-label',day.marks.map((n,i)=>'Case '+(i+1)+' · '+n).join(', '));
 get('day-slots').replaceChildren(...day.marks.map((n,i)=>{
  const cell=document.createElement('span');
  cell.dataset.case='№ '+(i+1);cell.dataset.score=n;cell.textContent=n;return cell;
 }));
 get('day-note').textContent=day.report;
 get('day-next').hidden=day.complete;
 get('day-next').textContent='Continue to case '+(day.index+1);
 get('day-retry').hidden=!day.canAppeal;
 get('day-retry').textContent='Use my appeal · Case '+day.index;
}
filePage();
const original=new SoloBout(score=>book.record('solo',score));
let bout=original;
let court:PawCourt|undefined;
function enterCourt(rematch=false){
 if(rematch&&court){
  const next=(court.deal+1+Math.floor(Math.random()*5))%6;
  court=new PawCourt(next,original.slow);
 }else if(court){
  if(!court.handOver())return;
 }else court=new PawCourt(Math.floor(Math.random()*6),original.slow);
 bout=court.bout;
 view=bout.view();panel.close();hud.paint();
}
get('court').onclick=()=>enterCourt();
get('court-next').onclick=()=>enterCourt(!!court?.finished);
get('court-leave').onclick=()=>{
 court=undefined;bout=original;view=bout.view();
 get('next').hidden=true;
 panel.close();hud.paint();
};
function courtBreak(match:PawCourt){
 panel.dataset.court='';
 get('court-sheet').hidden=false;
 get('heading').textContent=match.finished?'The verdict':'Paw court · Player '+match.seat;
 get('court-board').textContent=match.board;
 get('court-note').textContent=match.finished?'New hearing, new deal. The furniture remains under oath.':
  bout.done?'Pass the device. Player 2 gets the same four moves.':'Dodge twice before each counter. A miss repeats that pair.';
 get('court-next').hidden=!bout.done;
 get('court-next').textContent=match.finished?'New hearing · Player 1':'Player 2 ready';
 get('resume').hidden=bout.done;
 get('reenter').hidden=true;
 get('court-leave').textContent=match.finished?'Return to solo':'End match and return to solo';
 panel.showModal();panel.scrollTop=0;mix();hud.paint();
 get(bout.done?'court-next':'resume').focus({preventScroll:true});
}
let drill:Rehearsal|undefined;
let lessonKind:'rush'|'sweep'|undefined;
const passes={rush:0,sweep:0};
bout.start('bear');
const hero=new Image();
const book=new BriarStatement();
book.select('solo');
function caseNote(){
 const note=book.followUp('solo');
 get('postscript').hidden=!note;
 get('hearing').hidden=!note||note.done||!!bout.challenge&&(!bout.done||bout.continuing);
 if(!note)return;
 get('postscript').textContent=(note.done?'Postscript · ':'Optional · ')+note.line;
 const mode=note.kind==='mossward'?'moss':note.kind==='rematch'?'appeal':'final';
 get('hearing').textContent='Try '+(mode==='moss'?'Mossward':mode==='appeal'?'Appeal':'Final appeal');
 get('hearing').onclick=()=>{bout.start(mode);view=bout.view();panel.close();hud.paint();};
}
function letters(){
 const choice=book.read('solo');
 if(!choice)return;
 for(const id of ['clerk','caretaker','courier'])book.visit('solo',id);
 caseNote();
 const replies=get('replies');
 for(const [name,message] of [['Marlow',choice.clerk],['Jun',choice.caretaker],['Pip’s verdict',choice.verdict]]){
  const p=document.createElement('p');
  p.textContent=name+' · '+message;replies.append(p);
 }
}
let ready=false,view=bout.view(),sound:AudioContext|undefined,audible=false;
const canAct=()=>ready&&!panel.open&&!document.hidden;
const scoreMusic=new HollowMusic();
let quiet=false;
const lowMotion=()=>quiet||reduced.matches;
function motionLabel(){
 get('motion').setAttribute('aria-pressed',String(lowMotion()));
 get('motion').textContent='Reduce motion · '+(reduced.matches?'Device setting':quiet?'On':'Off');
 (get('motion') as HTMLButtonElement).disabled=reduced.matches;
}
get('motion').onclick=()=>{quiet=!quiet;motionLabel();};
reduced.addEventListener?.('change',motionLabel);
motionLabel();
let musicEnabled=true;
function mix(){
 const phase=bout.state.foe.phase;
 scoreMusic.mix(!audible||!musicEnabled||!canAct()?'silent':bout.done?'finish':
  phase==='warning'?'warning':phase==='chase'||phase==='opening'?'fight':'trail');
}
get('music').onclick=()=>{
 musicEnabled=!musicEnabled;
 get('music').setAttribute('aria-pressed',String(musicEnabled));
 get('music').textContent=musicEnabled?'Music on when Sound is on':'Music off';
 if(musicEnabled&&sound&&audible)scoreMusic.start(sound);
 mix();
};
let effects:GainNode|undefined;
let effectsVolume=1;
for(const id of ['fx','song']){
 const slider=get(id+'Volume') as HTMLInputElement;
 slider.oninput=()=>{
  const value=slider.valueAsNumber;
  get(id+'Level').textContent=value+'%';
  slider.setAttribute('aria-valuetext',value+'%');
  const gain=(value/100)**2;
  if(id==='song')scoreMusic.setVolume(gain);
  else{
   effectsVolume=gain;
   if(effects)effects.gain.setTargetAtTime(audible?gain:0,effects.context.currentTime,.01);
  }
  get('sampleStatus').textContent='';
 };
}
const lessons=[['rushSample','briar-rustle','Rush · Step sideways.'],['sweepSample','sweep','Sweep · Circle out.'],['pairSample','pair-step','First dodge · Watch for the second attack.'],['openSample','opening','Opening · Get close and counter.']] as const;
for(const [button,id,tip] of lessons){
 get(button).onclick=()=>{
  get('sampleStatus').textContent=!audible?'Turn Sound on above to listen.':!effectsVolume?'Raise Effects to hear the cue.':tip;
  if(audible&&effectsVolume)cue(id);
 };
}
let question:number|undefined;
let streak=0;
const listen=get('listen'),answers=get('answers'),ear=get('ear');
listen.onclick=()=>{
 if(!audible||!effectsVolume){
  ear.textContent=!audible?'Turn Sound on to begin.':'Raise Effects to hear the mystery sound.';
  return;
 }
 question??=Math.floor(Math.random()*lessons.length);
 get('sampleStatus').textContent='';
 answers.hidden=false;
 listen.textContent='Replay mystery sound';
 ear.textContent='What do you hear?';
 cue(lessons[question]![1]);
};
for(const [index,id] of ['answerRush','answerSweep','answerPair','answerOpen'].entries()){
 get(id).onclick=()=>{
  if(question===undefined)return;
  const right=question===index;
  streak=right?streak+1:0;
  ear.textContent=(right?'Correct! ':'That was the ')+lessons[question]![2]+' Streak · '+streak+
   (streak===3?' The court appoints you Chief Eavesdropper.':'');
  question=undefined;
  answers.hidden=true;
  listen.textContent='Next mystery sound';
  listen.focus();
 };
}
const clips=new Map<FieldCue|number,AudioBuffer>();
function cue(id:FieldCue|number){
 if(!audible||!sound||!effects||!effectsVolume)return;
 let buffer=clips.get(id);
 if(!buffer){
  const samples=typeof id==='number'?acornChime(id,sound.sampleRate):renderFieldCue(id,sound.sampleRate);
  buffer=sound.createBuffer(1,samples.length,sound.sampleRate);
  buffer.getChannelData(0).set(samples);
  clips.set(id,buffer);
 }
 const source=sound.createBufferSource();
 source.buffer=buffer;source.connect(effects);source.start();
}
let changingSound=false;
get('master').onclick=get('sound').onclick=async()=>{
 if(changingSound)return;
 changingSound=true;
 get('sound').blur();
 try{
  sound??=new AudioContext();await sound.resume();
  if(!effects){
   effects=sound.createGain();
   effects.gain.value=0;
   effects.connect(sound.destination);
  }
  effects.gain.setTargetAtTime(audible?0:effectsVolume,sound.currentTime,.008);
  get('sampleStatus').textContent='';
  if(!audible&&musicEnabled)scoreMusic.start(sound);
  audible=!audible;mix();
  for(const id of ['sound','master'])get(id).setAttribute('aria-pressed',String(audible));
  get('master').textContent=audible?'Sound on':'Sound off';
  get('sound').textContent='Sound';
  cue('bell');
 }catch{
  get('sound').textContent='Muted';
  get('sampleStatus').textContent='Audio unavailable. Follow the warning area and bar.';
 }finally{changingSound=false;}
};
const dodge=document.createElement('button');
dodge.type='button';
dodge.className='quickstep';
dodge.textContent='Step';
dodge.setAttribute('aria-label','Quickstep');
dodge.setAttribute('aria-keyshortcuts','Q');
dodge.title='Q · Dash in your movement direction or sidestep right from rest';
allowSecondaryTouch(dodge);
const pad=new ClearingPad();
let padEnabled=false,padDirection:{x:number;y:number}|undefined;
const padToggle=get('pad-toggle'),padNote=get('pad-note');
const instructions=padNote.textContent??'';
const padSwap=get('pad-swap');
let swapped=false;
padSwap.onclick=()=>{
 swapped=!swapped;
 pad.reset();padDirection=undefined;padStatus();
};
function padStatus(){
 padToggle.setAttribute('aria-pressed',String(padEnabled));
 padToggle.textContent='Controller · '+(!padEnabled?'Off':pad.connected?'Connected':'Waiting');
 padSwap.hidden=!padEnabled;
 padSwap.setAttribute('aria-pressed',String(swapped));
 padSwap.textContent='Swap Hit and Step · '+(swapped?'On':'Off');
 const help=swapped?instructions.replace('Bottom button hits, right button steps','Bottom button steps, right button hits'):instructions;
 padNote.textContent=(padEnabled&&!pad.connected?'Press a button, then release all controls. ' :'')+help;
 panel.toggleAttribute('data-pad',padEnabled);
}
padToggle.onclick=()=>{
 padEnabled=!padEnabled;padDirection=undefined;pad.disconnect();padStatus();
};
function navigate(action:PadAction){
 const controls=Array.from(panel.querySelectorAll<HTMLElement>('button:not(:disabled),summary,input:not(:disabled)'))
  .filter(el=>el.getClientRects().length>0);
 const current=controls.indexOf(document.activeElement as HTMLElement);
 const item=controls[current];
 if(action==='strike')item?.click();
 else if(action==='step'||action==='menu'){
  if(!bout.done)panel.close();
 }else if((action==='previous'||action==='next')&&controls.length){
  const i=action==='next'?current+1:current<=0?controls.length-1:current-1;
  const focus=controls[i%controls.length]!;
  focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest'});
 }else if(item instanceof HTMLInputElement&&item.type==='range'&&(action==='less'||action==='more')){
  if(action==='less')item.stepDown();else item.stepUp();
  item.dispatchEvent(new Event('input',{bubbles:true}));
 }
}
function readPad(){
 if(!padEnabled||!ready)return;
 if(document.hidden||!document.hasFocus()){pad.reset();padDirection=undefined;return;}
 const connected=pad.connected;
 let pads;
 try{pads=navigator.getGamepads();}
 catch{
  padEnabled=false;pad.disconnect();padDirection=undefined;padStatus();
  padNote.textContent='This browser cannot read the controller. Keyboard and touch still work.';
  if(!panel.open)pause();
  return;
 }
 const frame=pad.read(pads,swapped&&!panel.open&&!bout.done);
 if(pad.connected!==connected)padStatus();
 padDirection=panel.open?undefined:frame.direction;
 if(frame.lost&&!panel.open){pause();return;}
 const action=frame.action;
 if(!action)return;
 if(panel.open){navigate(action);return;}
 if(action==='menu'||bout.done&&action==='strike')pause();
 else if(action==='step')quickstep();
 else if(!drill&&(action==='strike'||action==='eat'))hud.press(action);
}
function direction(){
 return steering.direction??padDirection??{x:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),y:down('KeyS','ArrowDown')-down('KeyW','ArrowUp')};
}
function paintStep(){
 const wait=bout.stepWait;
 const disabled=!bout.canStep||!canAct();
 if(dodge.disabled!==disabled)dodge.disabled=disabled;
 const text=bout.stepQueued?'Queued':wait&&!bout.canStep?(Math.ceil(wait/100)/10).toFixed(1)+'s':'Step';
 if(dodge.textContent!==text)dodge.textContent=text;
}
function quickstep(){
 if(!canAct()||!bout.requestStep(direction()))return;
 dodge.blur();
 paintStep();
 if(!bout.stepQueued)cue('quickstep');
}
dodge.onclick=quickstep;
const hud=new BriarControls(get('briar-controls'),{
 quickstep:dodge,printed:()=>false,walk:()=>{},view:()=>view,active:()=>!bout.done,now:()=>bout.state.at,canAct,cue:id=>{
  // In Acorn Audit the rising pickup chime already marks this same footfall.
  if(id!=='pair-step'||!bout.auditing)cue(id);
 },
 run:async intent=>{
  if(!drill&&canAct()&&intent.encounter===view.encounter&&(intent.action==='strike'||intent.action==='eat')){
   bout.act(intent.action);
   trackCase();
   view=bout.view();
   if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();
  }
  return {ok:true,message:view.field.message};
 },
});
// Jumping is navigation only. A second, explicit action starts a fight.
for(const [id,target,section] of [
 ['to-school','rush','warm'],['to-audio','master','mixer'],['to-input','pad-toggle'],
 ['to-modes','audit'],['to-court','court'],['to-solo','bear'],['to-list','to-school']
] as const){
 get(id).onclick=()=>{
  if(!panel.open||court)return;
  if(section)(get(section) as HTMLDetailsElement).open=true;
  get(target).focus({preventScroll:true});
  get(target).scrollIntoView({block:'start'});
 };
}
const quiz=new FootworkQuiz();
let testing=false;
get('quiz').onclick=()=>{
 if(drill||court)return;
 const kind=quiz.ask(original.slow);
 const example=warmup(kind,quiz.pace);
 if(!example)return;
 testing=true;
 example.attempt.state.message='Read the warning and dodge.';
 beginDrill(example,kind);
};
get('rehearse').onclick=()=>{
 if(!original.lastHit||drill)return;
 beginDrill(new Rehearsal(original.lastHit,original.slow));
};
for(const kind of ['rush','sweep'] as const)get(kind).onclick=()=>{
 if(drill)return;
 const example=warmup(kind,original.slow);
 if(example)beginDrill(example,kind);
 else get('tuition').textContent='Instructor out to lunch. Try another lesson.';
};
function beginDrill(attempt:Rehearsal,kind?:'rush'|'sweep'){
 lessonKind=kind;
 drill=attempt;
 bout=drill.attempt;
 view=bout.view();
 document.body.dataset.rehearsing='';
 panel.close();
 hud.paint();
}
function pause(){
 pad.reset();padDirection=undefined;
 keys.clear();bout.cancelStep();bout.stop();stopSteering();
 if(panel.open||!ready)return;
 if(court){courtBreak(court);return;}
 delete panel.dataset.court;
 get('court-sheet').hidden=true;
 const school=drill&&lessonKind;
 if(school&&drill?.outcome==='clear')passes[school]++;
 const quizReturn=testing;
 if(testing){
  get('marks').textContent=quiz.mark(drill?.outcome);
  get('quiz').textContent=quiz.label;
  testing=false;
 }
 const comparison=school?undefined:drill?.comparison;
 const drillNote=drill?.note;
 if(drill){
  bout=original;
  drill=undefined;
  delete document.body.dataset.rehearsing;
  view=bout.view();
 }
 get('drill').hidden=!bout.lastHit;
 (get('warm') as HTMLDetailsElement).open=!!school;
 get('tuition').textContent=[school?drillNote:'',passes.rush||passes.sweep?'Dodged this visit · Rush '+passes.rush+' · Sweep '+passes.sweep:''].filter(Boolean).join(' ');
 get('verdict').textContent=school?'':drillNote??'';
 get('rehearse').textContent=drillNote&&!school?'Try that dodge again':'Practice last dodge';
 reviewHit(bout.lastHit,comparison);
 get('resume').hidden=bout.done;
 get('reenter').hidden=!bout.outsidePosts;
 get('heading').textContent=drillNote?'Dodge drill':bout.shuffled?bout.replayName:'Briar Hollow';
 get('redeal').hidden=!bout.shuffled||!bout.done||!!bout.file;
 get('shuffle').hidden=bout.shuffled&&!bout.auditing&&bout.done;
 get('audit').hidden=bout.auditing&&bout.done;
 const lesson=bout.lastHit?.warning.kind==='sweep'?'Circle behind the raised paw.':'Sidestep when his shoulders drop.';
 get('result').textContent=drillNote?(bout.done?'Original bout · '+bout.replayName+' · '+(bout.state.health?'Won':'Defeat'):'Original bout paused · '+bout.state.health+' HP'):bout.done&&!bout.state.health?'Down for the count. '+lesson:bout.done?bout.state.message:'The Bailiff is on a court-ordered tea break.';
 if(bout.file&&bout.done&&!drillNote){
  page=files.next;
  (get('casebook') as HTMLDetailsElement).open=true;
  get('result').textContent=ruling+' '+files.count+'/18 · '+files.rank;
 }
 filePage();
 dayReport();
 get('replay').hidden=!bout.done||bout.continuing||!!day&&!day.complete;
 get('replay').textContent=(bout.state.health?'Play again · ':'Retry · ')+bout.replayName;
 const report=bout.report;
 if(report&&!bout.shuffled&&get('incident').hidden){
  get('incident').hidden=false;
  witnessSection(get('testimony'),'courier',book,'solo',letters);
 }
 caseNote();
 get('challenge').hidden=!!drillNote||!bout.challenge;
 get('challenge').textContent=bout.challenge;
 get('continue').hidden=!bout.continuing;
 get('rounds').hidden=!bout.recap;
 get('recap').textContent=bout.recap;
 get('shuffle').textContent=bout.shuffled?'New deal · Paw shuffle':'Paw shuffle · Mixed pairs';
 if(bout.shuffled&&bout.done)get('replay').textContent=bout.file?'Retry case '+(bout.file.index+1):'Replay this deal';
 get('bare').textContent=bout.suddenDeath?'Restart Bare paws':'Bare paws · One hit ends it';
 get('circuit').textContent=bout.challenge&&!bout.suddenDeath?'Restart circuit · Four bouts':'One oatcake · Four bouts';
 const ribbons=bout.ribbons;
 get('ribbonCount').textContent='Ribbons this visit · '+ribbons.filter(row=>row.earned).length+'/'+ribbons.length;
 get('earned').textContent=bout.newRibbons.length?'New · '+bout.newRibbons.join(' · '):'';
 get('earned').hidden=!bout.newRibbons.length;
 get('ribbonList').replaceChildren(...ribbons.map(row=>{
  const item=document.createElement('li'),title=document.createElement('strong'),note=document.createElement('p');
  item.dataset.won=String(row.earned);
  title.textContent=row.name+(row.earned?' · Earned':'');
  note.textContent=row.goal+(row.earned?' '+row.note:'');
  item.append(title,note);
  return item;
 }));
 const album=get('press') as HTMLDetailsElement;
 album.open=false;
 if(!drillNote&&report&&bout.state.foe.phase==='cleared'){
  const canvas=field.querySelector('canvas');
  const inscription=day?.complete?'COURT DAY · '+day.total+'/18 · '+day.marks.join(' '):
   bout.file?'CASE '+(bout.file.index+1)+' · '+files.count+'/18 SEALS':
   bout.auditing?bout.acorns+'/4 ACORNS':bout.challenge?bout.replayName:'';
  if(canvas)press.keep(canvas,report.summary,bout.state.health,inscription);
 }
 get('score').textContent=report&&bout.done?[report.summary,report.detail,report.streak,report.goal].join('\n'):'';
 panel.showModal();mix();panel.scrollTop=0;hud.paint();
 get(quizReturn?'quiz':school??(drillNote?'rehearse':bout.continuing?'continue':bout.done?day&&!day.complete?'day-next':'replay':'resume')).focus({preventScroll:true});
 if(quizReturn)get('quiz').scrollIntoView({block:'nearest'});
 else if(drillNote)panel.scrollTop=0;
}
get('next').onclick=get('menu').onclick=pause;
get('resume').onclick=()=>panel.close();
panel.onclose=()=>{
 pad.reset();padDirection=undefined;
 if(!bout.done){
  get('next').hidden=true;
  feedback.textContent=bout.state.message;
  paintStep();
 }
 get('pace').textContent=(court?'Player '+court.seat:drill?'Dodge drill':bout.shuffled?bout.replayName:bout.suddenDeath?'Bare paws':'Idle Hands 2')+(bout.slow?' · 70%':'');mix();field.querySelector('canvas')?.focus({preventScroll:true});};
let showLanding=false;
get('land').onclick=()=>{
 showLanding=!showLanding;
 get('land').setAttribute('aria-pressed',String(showLanding));
 get('land').textContent='Step preview · '+(showLanding?'On':'Off');
};
let centerTaps=false;
get('chalk').onclick=()=>{
 centerTaps=!centerTaps;
 get('chalk').setAttribute('aria-pressed',String(centerTaps));
 get('chalk').textContent='Center footprint taps · '+(centerTaps?'On':'Off');
};
get('slow').onclick=()=>{
 race.changedSpeed(bout);
 bout.setSlow(!bout.slow);
 get('slow').setAttribute('aria-pressed',String(bout.slow));
 get('slow').textContent=bout.slow?'Slow practice on · Return to full speed':'Slow practice · 70%';
};
get('redeal').onclick=get('shuffle').onclick=get('audit').onclick=(event)=>{bout.startShuffle(undefined,event.currentTarget===get('audit')||event.currentTarget===get('redeal')&&bout.auditing);view=bout.view();panel.close();hud.paint();};
get('bare').onclick=()=>{bout.startCircuit(true);view=bout.view();panel.close();hud.paint();};
get('circuit').onclick=()=>{bout.startCircuit();view=bout.view();panel.close();hud.paint();};
get('reenter').onclick=()=>{
 if(panel.open&&!court&&bout===original&&bout.returnToRing()){
  view=bout.view();panel.close();hud.paint();
 }
};
get('replay').onclick=()=>{if(bout.replay()){view=bout.view();panel.close();hud.paint();}};
get('continue').onclick=()=>{if(bout.advance()){view=bout.view();panel.close();hud.paint();}};
for(const mode of ['bear','moss','appeal','final'] as Mode[])get(mode).onclick=()=>{
 bout.start(mode);view=bout.view();panel.close();hud.paint();
};
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
window.addEventListener('keydown',event=>{
 if(!canAct()||event.metaKey||event.ctrlKey||event.altKey)return;
 if(event.code==='KeyQ'){
  if(!event.repeat&&!(event.target instanceof HTMLButtonElement))quickstep();
  return;
 }
 if(event.code==='Escape'){event.preventDefault();pause();return;}
 if(movement.includes(event.code)){
  event.preventDefault();keys.add(event.code);
  if(event.target instanceof HTMLButtonElement)event.target.blur();
 }else if(!drill)hud.keyPress(event);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{if(!bout.done)pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!bout.done)pause();mix();});
window.addEventListener('pagehide',()=>scoreMusic.mix('silent'));
const down=(a:string,b:string)=>Number(keys.has(a)||keys.has(b));
class Clearing extends Phaser.Scene{
 private art!:BriarHollowArt;
 private wake!:StepTrail;
 private tumble!:Tumble;
 private player!:Phaser.GameObjects.Image;
 private nut!:Phaser.GameObjects.Graphics;
 private cap!:Phaser.GameObjects.Graphics;
 private sparks!:Phaser.GameObjects.Graphics;
 private collectedAt=-Infinity;
 private paintAcorn(previous:number){
  const sparks=this.sparks.clear();
  if(previous<bout.acorns){
   this.collectedAt=bout.state.at;
   sparks.setPosition(this.nut.x,this.nut.y);
   cue(bout.acorns);
  }
  const progress=(bout.state.at-this.collectedAt)/300;
  if(bout.auditing&&progress>=0&&progress<1&&!lowMotion()){
   for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,r=16+24*progress;
    const x=r*Math.cos(a),y=r*Math.sin(a)-10*progress;
    sparks.lineStyle(2,0xffed97,1-progress).lineBetween(x-3,y,x+3,y).lineBetween(x,y-4,x,y+4);
   }
  }

  const mark=bout.acorn;
  this.nut.setVisible(!!mark);
  this.cap.setVisible(!!mark);
  if(mark){
   this.nut.setPosition((mark.x+.5)*TILE,(mark.y+.5)*TILE);
   this.cap.setPosition(this.nut.x,this.nut.y);
  }
  if(bout.auditing){
   const label='Acorns '+bout.acorns+'/4'+(bout.slow?' · 70%':'');
   if(get('pace').textContent!==label)get('pace').textContent=label;
  }
 }
 private landing!:Phaser.GameObjects.Graphics;
 private lastSymbol?:string;
 private paintLanding(){
  const aim=showLanding&&!court&&!bout.suddenDeath&&!bout.done&&!bout.stepWait&&landingGuide(bout.state,direction());
  const ink=this.landing;
  if(!aim){if(ink.visible)ink.setVisible(false);return;}
  ink.setPosition((aim.point.x+.5)*TILE,(aim.point.y+.5)*TILE).setVisible(true);
  if(this.lastSymbol===aim.state)return;
  this.lastSymbol=aim.state;
  ink.clear();
  if(aim.state==='late')ink.fillStyle(0x15251e).fillCircle(0,0,11);
  for(const rim of [true,false]){
   ink.lineStyle(rim?5:2.5,rim?0x15251e:aim.state==='clear'?0x92ffda:aim.state==='exit'||aim.state==='late'?0xffdf8e:0xff9670);
   if(aim.state==='clear')ink.strokeCircle(0,0,8);
   else if(aim.state==='late'){
    ink.strokeCircle(0,0,9);
    ink.lineBetween(0,-6,0,0);
    ink.lineBetween(0,0,5,3);
   }
   else for(const side of [-1,1]){
    const x=side*(aim.state==='exit'?4:7);
    ink.lineBetween(x,-7,aim.state==='exit'?x:-x,7);
   }
  }
 }
 private ghost!:Phaser.GameObjects.Graphics;
 private paintRace(){
  const trail=showRace&&!lowMotion()?race.trace(bout):undefined;
  if(!trail?.length){if(this.ghost.visible)this.ghost.setVisible(false);return;}
  const ink=this.ghost.clear().setVisible(true);
  for(const [i,p] of trail.entries()){
   const x=(p.x+.5)*TILE,y=(p.y+.5)*TILE;
   const weight=(i+1)/trail.length;
   ink.fillStyle(0x2f224b,.8*weight).fillCircle(x,y,2+weight*4);
   ink.fillStyle(0xe5bdff,.95*weight).fillCircle(x,y,1+weight*3);
  }
 }
 private marker!:Phaser.GameObjects.Graphics;
 private danger?:boolean;
 private paintDestination(){
  const target=bout.destination;
  if(!target){this.marker.setVisible(false);return;}
  const {point,danger}=target;
  const ink=this.marker.setPosition((point.x+.5)*TILE,(point.y+.5)*TILE).setVisible(true);
  if(this.danger===danger)return;
  this.danger=danger;ink.clear();
  // Keep the centre open so that a tap never covers the suggested feet.
  for(const rim of [true,false]){
   ink.lineStyle(rim?4:2,rim?0x422e22:danger?0xffc191:0xfff1b4);
   for(const x of [-1,1])for(const y of [-1,1]){
    ink.lineBetween(x*9,y*13,x*14,y*9);
    if(danger)ink.lineBetween(x*4,y*4,0,0);
   }
  }
 }
 private facing:Facing='north';
 private walked=0;
 create(){
  this.art=new BriarHollowArt(this);
  woodland(this);
  this.wake=new StepTrail(this);
  this.tumble=new Tumble(this.add.graphics());
  // Leave the footprint visible. The cap points to the centre of the ring.
  this.sparks=this.add.graphics().setDepth(500);
  this.nut=this.add.graphics().setDepth(2).setVisible(false);
  this.nut.lineStyle(5,0x301a09).strokeCircle(0,0,16).lineStyle(2,0xffda57).strokeCircle(0,0,16);
  // Keep the footprint on the ground, but don't let the next target
  // disappear behind the traveler or the Bailiff at close range.
  this.cap=this.add.graphics().setDepth(499).setVisible(false);
  this.cap.fillStyle(0x301a09).fillEllipse(0,-20,18,22).fillRoundedRect(-11,-29,22,10,4);
  this.cap.fillStyle(0xffb432).fillEllipse(0,-19,13,15).fillStyle(0x874012).fillRoundedRect(-9,-27,18,6,3);
  this.cap.lineStyle(3,0xffdc75).lineBetween(0,-27,3,-32).lineBetween(-4,-19,-3,-16);
  this.landing=this.add.graphics().setDepth(3).setVisible(false);
  this.ghost=this.add.graphics().setDepth(1).setVisible(false);
  this.marker=this.add.graphics().setDepth(1).setVisible(false);
  this.textures.addSpriteSheet('traveler',hero,{frameWidth:64,frameHeight:80});
  this.player=this.add.image(0,0,'traveler',0).setOrigin(ART.actorAnchor.x,ART.actorAnchor.y).setScale(ART.actorScale);
  const fit=()=>{
   const camera=this.cameras.main;
   camera.setZoom(Math.min(camera.width/448,camera.height/464)).centerOn(13.5*TILE,9.5*TILE);
  };
  fit();this.scale.on('resize',fit);
  const canvas=this.game.canvas;
  canvas.tabIndex=0;canvas.setAttribute('aria-label','Walk with arrow keys or WASD. Q to quickstep. Space to hit. R to eat. Escape to pause.');
  const tap=(e:PointerEvent,allowPress=true)=>{
   const box=canvas.getBoundingClientRect();
   const p=this.cameras.main.getWorldPoint((e.clientX-box.left)*canvas.width/box.width,(e.clientY-box.top)*canvas.height/box.height);
   const spot=BRIAR_PRINT_STOP.point;
   if(!drill&&allowPress&&press.ready&&bout.state.player.y>=HOLLOW_POSTS.y&&
    Math.abs(p.x-(spot.x+.5)*TILE)<=27&&Math.abs(p.y-(spot.y+.5)*TILE+15)<=26){
    pause();
    const album=get('press') as HTMLDetailsElement;
    album.open=true;album.scrollIntoView({block:'start'});
    get('keepPrint').focus({preventScroll:true});
    return;
   }
   bout.tap({x:Phaser.Math.Clamp(p.x/TILE-.5,HOLLOW_POSTS.left,HOLLOW_POSTS.right),y:Phaser.Math.Clamp(p.y/TILE-.5,HOLLOW_NORTH,HOLLOW_START.y)},allowPress&&centerTaps);
  };
  canvas.addEventListener('pointerdown',e=>{
   if(!canAct()||e.button!==0)return;
   canvas.focus({preventScroll:true});
   if(e.pointerType!=='touch'){
    cursor.start(e);canvas.setPointerCapture(e.pointerId);
    tap(e);return;
   }
   cursor.finish();
   e.preventDefault();
   if(!e.isPrimary){stopSteering();return;}
   steering.start(e);canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
   if(!canAct())return;
   if(e.pointerType!=='touch'){
    if(!(e.buttons&1)){if(cursor.finish(e.pointerId))bout.stop();}
    else if(cursor.move(e))tap(e,false);
    return;
   }
   steering.move(e);
   if(!steering.dragging||!steering.anchor)return;
   bout.stop();
   const rect=field.getBoundingClientRect();
   ring.style.left=steering.anchor.x-rect.left+'px';
   ring.style.top=steering.anchor.y-rect.top+'px';
   ring.style.setProperty('--thumb-x',steering.thumb.x+'px');
   ring.style.setProperty('--thumb-y',steering.thumb.y+'px');
   ring.hidden=false;
  });
  canvas.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch'){if(cursor.finish(e.pointerId))bout.stop();return;}
   if(steering.finish(e)&&canAct()&&document.elementFromPoint(e.clientX,e.clientY)===canvas)tap(e);
   ring.hidden=!steering.dragging;
  });
  for(const event of ['pointercancel','lostpointercapture'] as const)canvas.addEventListener(event,e=>{
   if(cursor.finish(e.pointerId))bout.stop();
   steering.cancel(e.pointerId);ring.hidden=!steering.dragging;
  });
  ready=true;
 }
 update(_time:number,delta:number){
  readPad();
  mix();
  if(!canAct())return;
  const before=bout.state.player;
  const previous=bout.acorns;
  const queued=bout.stepQueued;
  bout.tick(delta,direction());
  trackCase();
  drill?.sample();
  if(drill?.outcome){
   pause();
   return;
  }
  if(queued&&bout.stepping)cue('quickstep');
  paintStep();
  view=bout.view();
  hud.paint();
  const {player,foe,message,effectUntil}=view.field;
  const dx=player.x-before.x,dy=player.y-before.y;
  const distance=Math.hypot(dx,dy)*TILE;
  this.walked+=distance;
  this.paintRace();this.paintDestination();this.paintLanding();this.paintAcorn(previous);
  this.wake.paint(bout.stepping,{x:(before.x+.5)*TILE,y:(before.y+.5)*TILE},
   {x:(player.x+.5)*TILE,y:(player.y+.5)*TILE},lowMotion());
  this.facing=effectUntil>bout.state.at?facingFor(foe.position.x-player.x,foe.position.y-player.y,this.facing):facingFor(dx,dy,this.facing);
  this.player.setFrame(residentFrame(this.facing,walkFrame(this.walked,distance>.001,lowMotion())))
   .setPosition((player.x+.5)*TILE,(player.y+.5)*TILE).setDepth((player.y+.5)*TILE+.01);
  const down=!view.field.health;
  this.player.setVisible(!down);
  this.tumble.paint(down,bout.state.at,{x:(player.x+.5)*TILE,y:(player.y+.5)*TILE},lowMotion());
  this.art.paint(view,bout.state.at,delta,lowMotion(),press.ready&&!bout.done&&player.y>=HOLLOW_POSTS.y,!bout.suddenDeath);
  if(bout.done&&get('next').hidden){
   stopSteering();
   const score=bout.report;
   get('next').textContent=court?(court.finished?'See verdict':'Pass to Player 2'):score?score.summary+' · Next bout':'Next bout';
  }
  const caption=bout.outsidePosts&&!court&&!drill&&!bout.destination?
   'Outside the posts. Walk back in or choose Practice → Back into the ring.':message;
  if(feedback.textContent!==caption)feedback.textContent=caption;
  get('next').hidden=!bout.done;
 }
}
hero.onerror=()=>{feedback.textContent='Could not load the traveler. Reopen the practice file.';};
hero.onload=()=>{
 const game=new Phaser.Game({type:Phaser.CANVAS,parent:field,backgroundColor:'#85966f',
  scale:{mode:Phaser.Scale.RESIZE,width:field.clientWidth,height:field.clientHeight},
  audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false},scene:Clearing,banner:false});
 new ResizeObserver(()=>game.scale.resize(field.clientWidth,field.clientHeight)).observe(field);
};
hero.src=TRAVELER;
