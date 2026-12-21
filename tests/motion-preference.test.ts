import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MotionPreference} from '../src/ui/motion-preference.ts';

test('saved reduced motion and device settings both take precedence over full effects',()=>{
 class Device extends EventTarget{matches=false;}
 const system=new Device(),applied:boolean[]=[];
 const motion=new MotionPreference(system,true,value=>applied.push(value));
 let changes=0;
 motion.addEventListener('change',()=>changes++);
 assert(motion.matches);
 system.matches=true;
 system.dispatchEvent(new Event('change'));
 motion.set(false);
 assert(motion.matches);
 assert.equal(changes,0);
 system.matches=false;
 system.dispatchEvent(new Event('change'));
 assert.equal(motion.matches,false);
 motion.set(true);
 motion.set(true);
 assert.deepEqual(applied,[true,false,true]);
 assert.equal(changes,2);
});
