import { minutesLeft } from '../flight/fuel-burn-and-range.js';
import { km, nearestStrip } from './nearest-strip.js';

export const bingoFuel = {
  id: 'bingo', seconds: 15,
  when: (s) => minutesLeft(s.craft) < 2.6 && !s.craft.dead && !s.goingTo,
  write(s) {
    const near = nearestStrip(s), mins = minutesLeft(s.craft).toFixed(1);
    return {
      title: 'Bingo fuel', say: `${mins} minutes in the tanks. ${near.strip.name} is ${km(near.far)} off.`,
      one: { label: `Land at ${near.strip.name}`, cost: 'Fill up, lose a minute', then: (t) => { t.goingTo = near.strip; } },
      two: { label: 'Finish the cloud first', cost: '+600 if you land on fumes', then: (t) => { t.wagers.push({ id: 'fumes', worth: 600, name: 'Landed on fumes' }); } },
    };
  },
};
