import {FIELD_HEALTH} from '../src/game/pumpworks.ts';
import {BOW_DRAW_SECONDS,FIELD_WEAPON_IDS,FIELD_WEAPONS} from '../src/game/field-weapons.ts';
import {LOWER_ENEMIES} from '../src/game/lower-pumpworks.ts';

const collector=LOWER_ENEMIES.collector;
const mite=LOWER_ENEMIES.mite;
const tiers=[0,1,2];

const report={
  scope:'Design arithmetic using current combat constants. Assumes every hit lands in reach. Excludes movement, warning reads, input delay, server scheduling, bracing and skill marks.',
  strength:tiers.map(tier=>{
    const maxHealth=FIELD_HEALTH+tier;
    return {
      tier,maxHealth,
      collectorHitsToFall:Math.ceil(maxHealth/collector.damage),
      collectorHitsToFallWithArmor:Math.ceil(maxHealth/Math.max(1,collector.damage-1)),
    };
  }),
  dexterity:FIELD_WEAPON_IDS.map(id=>{
    const weapon=FIELD_WEAPONS[id];
    const miteHits=Math.ceil(mite.health/weapon.damage);
    const collectorOpenings=Math.ceil(collector.health/weapon.counter);
    return {
      weapon:weapon.name,miteHits,collectorOpenings,
      tiers:tiers.map(tier=>{
        const baseRecoveryMs=Math.ceil(weapon.cooldown*1000);
        const recoveryMs=Math.ceil(baseRecoveryMs*(100-5*tier)/100);
        const drawMs=id==='bow'?Math.round(BOW_DRAW_SECONDS*1000):0;
        return {tier,recoveryMs,uninterruptedMiteClearMs:(miteHits-1)*Math.max(recoveryMs,drawMs)+drawMs};
      }),
    };
  }),
};
console.log(JSON.stringify(report,null,2));
