import {writeFile} from 'node:fs/promises';
import {audioMetrics,wav} from '../src/design/audio-sketch.ts';
import {renderCrossing} from '../src/audio/crossing-score.ts';
for(const battle of [false,true]){
 const samples=renderCrossing(battle);
 console.log(audioMetrics(samples));
 await writeFile(battle?'.local/Brass-Watch.wav':'public/audio/ferry/Last-Ferry.wav',wav(samples));
}
