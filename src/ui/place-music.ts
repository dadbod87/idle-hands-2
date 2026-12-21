import {brookLevel} from '../audio/brook.ts';
import {Footfalls,underCover} from '../audio/footfalls.ts';
import {combatEar} from './combat-ear.ts';
import {gameMotion,saveMotion} from './motion-preference.ts';
import { EFFECT_CHANNELS,WorldSounds } from '../audio/world-sounds.ts';
import { PlaceMusic, type MusicStatus } from '../audio/place-music.ts';
import { SCORE_NAMES, scoreJourney } from '../audio/score.ts';
import { isLowerRoom } from '../game/lower-pumpworks-room.ts';
import type { Point, Room } from '../game/world.ts';
import './place-music.css';

const statusText: Record<MusicStatus, string> = {
  off: 'Music is off.',
  preparing: 'Preparing music…',
  playing: 'Playing',
  paused: 'Music paused.',
  unavailable: 'Music could not start. Try again.',
};

const speaker = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path class="sound-waves" d="M15 9q3 3 0 6m3-9q5 6 0 12" fill="none" stroke="currentColor" stroke-width="2"/><path class="sound-slash" d="m15 9 6 6m0-6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

export function mountPlaceMusic({ autoMusic=false, room, position, settings, compactBefore, quick, body, open }: {
  autoMusic?:boolean;
  room: Room;
  position?: Point;
  settings: HTMLButtonElement;
  compactBefore: HTMLButtonElement;
  quick: HTMLButtonElement;
  body: HTMLElement;
  open: () => void;
}) {
  let controls: { root: HTMLElement; status: HTMLElement; play: HTMLButtonElement; level: HTMLOutputElement } | undefined;
  let effectsControls: { button: HTMLButtonElement; level: HTMLOutputElement } | undefined;
  settings.innerHTML = speaker + '<span class="sound-label">Sound</span>';
  const landscape = matchMedia('(min-width: 651px) and (max-height: 480px)');
  const narrow = matchMedia('(max-width: 430px)');
  const solo=!settings.closest('.town-mode');
  let visibleRoom = room;
  const worldNext = settings.nextElementSibling!;
  const moveSoundControl = () => {
    // Keep the solo map available for signs and touch targets. The
    // shared header also needs the resident picker and nearby chat.
    const compact = solo || landscape.matches || (narrow.matches && (visibleRoom === 'pumpworks' || isLowerRoom(visibleRoom) || visibleRoom.startsWith('home')));
    const anchor = compact ? compactBefore : worldNext;
    if (settings.parentElement === anchor.parentElement) return;
    const hadFocus = document.activeElement === settings;
    anchor.before(settings);
    if (hadFocus) settings.focus({ preventScroll: true });
  };
  const layouts = [landscape, narrow];
  for (const layout of layouts) layout.addEventListener('change', moveSoundControl);
  window.addEventListener('pagehide', event => {
    if (!event.persisted) {
      for (const layout of layouts) layout.removeEventListener('change', moveSoundControl);
    }
  });
  moveSoundControl();
  quick.innerHTML = speaker;
  const journey=scoreJourney(room,position);
  const music = new PlaceMusic(journey.score, paint);
  const effects = new WorldSounds(paint);
  const footsteps=new Footfalls();
  let rainPreferred = false;
  let effectsPreferred=true;
  try {
    effectsPreferred=localStorage.getItem('ih2:world-effects')!=='off';
    rainPreferred = localStorage.getItem('ih2:outdoor-rain-sound') === 'on';
    effects.setRainPreference(rainPreferred);
    for(const channel of EFFECT_CHANNELS){
      const saved=localStorage.getItem('ih2:mix:'+channel);
      if(saved?.trim())effects.setLevel(channel,Number(saved));
    }
    const effectLevel = localStorage.getItem('ih2:effects-volume');
    if (effectLevel !== null) effects.setVolume(Number(effectLevel));
    const level = localStorage.getItem('ih2:music-volume');
    if (level !== null) music.setVolume(Number(level));
  } catch { /* Volume can still be changed for this visit. */ }

  function paint() {
    settings.dataset.on = String(music.active || effects.enabled);
    settings.title = music.active || effects.enabled ? 'Sound and motion · sound on' : 'Sound and motion · sound off';
    quick.hidden = music.status === 'off';
    quick.dataset.on = String(music.active);
    const action = music.active ? 'Pause music' : 'Play music';
    quick.setAttribute('aria-label', action);
    quick.title = action;
    if (!controls?.root.isConnected) return;
    if (effectsControls) {
      effectsControls.button.textContent = effects.enabled ? 'Turn off effects' : effects.error ? 'Retry effects' : 'Turn on effects';
      effectsControls.level.value = Math.round(effects.volume * 100) + '%';
    }
    controls.play.textContent = action;
    const status = music.status === 'playing'
      ? 'Playing · ' + SCORE_NAMES[music.score] : statusText[music.status];
    if (controls.status.textContent !== status) controls.status.textContent = status;
    controls.level.value = Math.round(music.volume * 100) + '%';
  }

  // Preserve the existing company preference without coupling solo and shared music.
  const musicKey=autoMusic?'ih2:company-music':'ih2:local-music';
  let preferred=true;
  try{preferred=localStorage.getItem(musicKey)!=='off';}catch{}
  if(autoMusic){
    document.addEventListener('ih2-narrating',e=>music.narration((e as CustomEvent).detail===true));
  }
  const unlock=(e:Event)=>{
    if(!e.isTrusted||document.hidden)return;
    if(e.target instanceof Node&&(settings.contains(e.target)||quick.contains(e.target)||controls?.root.contains(e.target)))return;
    if(effectsPreferred&&!effects.enabled&&effects.volume)void effects.enable();
    if(preferred&&!music.active&&music.volume)void music.play();
  };
  document.addEventListener('pointerdown',unlock,true);
  document.addEventListener('keydown',unlock,true);
  document.addEventListener('click',unlock,true);
  function toggle() {
    preferred=!music.active;
    try{localStorage.setItem(musicKey,preferred?'on':'off');}catch{}
    if (music.active) music.pause();
    else void music.play();
  }
  quick.addEventListener('click', toggle);
  settings.addEventListener('click', () => {
    open();
    const root = document.createElement('section');
    root.className = 'place-music-controls';
    root.innerHTML = `<p role="status"></p><button type="button" class="primary" tabindex="0"></button>
      <label for="place-music-volume">Music volume <output for="place-music-volume" aria-hidden="true"></output></label>
      <input id="place-music-volume" type="range" min="0" max="100" step="1" tabindex="0">
      <button id="toggle-effects" type="button" tabindex="0">Turn on effects</button>
      <label for="effects-volume">Effects volume <output for="effects-volume" aria-hidden="true"></output></label>
      <input id="effects-volume" type="range" min="0" max="100" step="1" tabindex="0">
      <label class="rain-setting"><input type="checkbox" aria-label="Outdoor rain" aria-describedby="rain-sound-note">
        <span>Outdoor rain <small id="rain-sound-note">Plays with effects on rainy days.</small></span></label>`;
    const play = root.querySelector('button')!;
    const range = root.querySelector('input')!;
    range.value = String(Math.round(music.volume * 100));
    controls = { root, status: root.querySelector('p')!, play, level: root.querySelector('output')! };
    play.addEventListener('click', toggle);
    range.addEventListener('input', () => {
      music.setVolume(range.valueAsNumber / 100);
      try { localStorage.setItem('ih2:music-volume', String(music.volume)); } catch { /* Optional preference. */ }
    });
    const effectsButton = root.querySelector<HTMLButtonElement>('#toggle-effects')!;
    const effectsRange = root.querySelector<HTMLInputElement>('#effects-volume')!;
    effectsRange.value = String(Math.round(effects.volume * 100));
    effectsControls = { button: effectsButton, level: root.querySelector('output[for="effects-volume"]')! };
    effectsButton.addEventListener('click', async()=>{
      effectsButton.disabled=true;
      try{
        await effects.toggle();
        effectsPreferred=effects.enabled;
        try{localStorage.setItem('ih2:world-effects',effectsPreferred?'on':'off');}catch{}
      }finally{effectsButton.disabled=false;}
    });
    effectsRange.addEventListener('input', () => {
      effects.setVolume(effectsRange.valueAsNumber / 100);
      try { localStorage.setItem('ih2:effects-volume', String(effects.volume)); } catch { /* Optional preference. */ }
    });
    const rain = root.querySelector<HTMLInputElement>('.rain-setting input')!;
    rain.checked = rainPreferred;
    rain.addEventListener('change', () => {
      rainPreferred = rain.checked;
      effects.setRainPreference(rainPreferred);
      try { localStorage.setItem('ih2:outdoor-rain-sound', rainPreferred ? 'on' : 'off'); } catch { /* Optional preference. */ }
    });
    const mix=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='Fine-tune sound effects';
    mix.append(summary);
    const labels={combat:'Combat and warnings',activity:'Doors, crafting and equipment',weather:'Rain and running water'};
    for(const channel of EFFECT_CHANNELS){
      const label=document.createElement('label');
      const slider=document.createElement('input');
      const output=document.createElement('output');
      slider.type='range';slider.min='0';slider.max='100';slider.step='1';
      slider.id='mix-'+channel;
      slider.value=String(Math.round(effects.level(channel)*100));
      label.htmlFor=slider.id;
      output.setAttribute('aria-hidden','true');
      output.htmlFor.add(slider.id);
      output.value=slider.value+'%';
      label.append(labels[channel],output);
      slider.addEventListener('input',()=>{
        effects.setLevel(channel,slider.valueAsNumber/100);
        output.value=slider.value+'%';
        try{localStorage.setItem('ih2:mix:'+channel,String(effects.level(channel)));}catch{}
      });
      mix.append(label,slider);
    }
    root.append(mix,combatEar(effects));
    const reduce=document.createElement('label');
    reduce.className='rain-setting';
    const checkbox=document.createElement('input');
    checkbox.type='checkbox';
    checkbox.checked=gameMotion().optedIn;
    checkbox.addEventListener('change',()=>saveMotion(checkbox.checked));
    const note=document.createElement('span');
    note.textContent='Reduce motion';
    const detail=document.createElement('small');
    detail.textContent='Quiet scenery and effects. Your device’s reduced motion setting always applies.';
    note.append(detail);
    reduce.append(checkbox,note);
    root.append(reduce);
    body.append(root);
    paint();
  });
  const pause = () => {
    music.pause();
    effects.disable();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('pagehide', pause);
  paint();

  return {
    setLocation: (nextRoom:Room,nextPosition?:Point) => {
      if (visibleRoom !== nextRoom) {
        visibleRoom = nextRoom;
        moveSoundControl();
      }
      effects.setBrook(brookLevel(nextRoom,nextPosition));
      effects.setSheltered(underCover(nextRoom,nextPosition));
      const step=footsteps.advance(nextRoom,nextPosition,performance.now());
      if(step)effects.play(step);
      journey.move(nextRoom,nextPosition);
      music.setPlace(journey.score);
    },
    battle:(active:boolean,now:number)=>{
      journey.combat(active,now);
      if(journey.score!==music.score)music.setPlace(journey.score);
    },
    pause,
    setOutdoorDrizzle: (active:boolean) => effects.setOutdoorDrizzle(active),
    chime:(notes:string,enter=false)=>effects.chime(notes,enter),
    cue: (cue: Parameters<WorldSounds['play']>[0]) => effects.play(cue),
  };
}
