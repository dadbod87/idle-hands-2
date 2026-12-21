export const WAVE_VISIBLE_MS = 3_000;
export const WAVE_COOLDOWN_MS = 6_000;

export function waveRoom(room:unknown):room is 'square'|'quay'|'mossbank'|'hidden-valley' {
 return room==='square'||room==='mossbank'||room==='quay'||room==='hidden-valley';
}

export function activeWave(value:unknown, now:number):value is number {
 return typeof value==='number'&&Number.isSafeInteger(value)&&value>now&&value<=now+WAVE_VISIBLE_MS+1_000;
}

// Only send a preset name. Draft text and animation timing stay on the client.
export const otherGestures=['cheer','salute','toast','shrug','point'] as const;
export type Gesture='wave'|typeof otherGestures[number];
export function greeting(value:unknown):Gesture{
 return otherGestures.find(kind=>kind===value)??'wave';
}
export const gestureLabels={
 toast:{button:'Raise tea',local:'To us!',peer:'To us!',spoken:'raises a cup of tea',done:'You raised a toast. The biscuit abstained.'},
 shrug:{button:'Shrug',local:'Who knows?',peer:'Who knows?',spoken:'shrugs',done:'You shrugged. The minutes record a firm maybe.'},
 point:{button:'Point left',local:'Over there!',peer:'Over there!',spoken:'points left',done:'You pointed left. Directions are advisory.'},
 wave:{button:'Wave hello',local:'Wave hello!',peer:'Waves hello!',spoken:'waves hello',done:'You waved hello. Informally, no paperwork required.'},
 cheer:{button:'Cheer',local:'Hooray!',peer:'Cheers!',spoken:'cheers',done:'You cheered. The committee seconds the motion.'},
 salute:{button:'Salute',local:'Salute!',peer:'Salutes!',spoken:'salutes',done:'You saluted. Rank remains strictly decorative.'},
};
