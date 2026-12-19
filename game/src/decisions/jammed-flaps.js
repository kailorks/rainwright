import { km, nearestStrip } from './nearest-strip.js';

export const jammedFlaps = {
  id: 'jam', seconds: 14,
  when: (s) => s.craft.jam,
  write(s) {
    const near = nearestStrip(s), side = s.craft.jam.lean < 0 ? 'left' : 'right';
    return {
      title: 'Flaps jammed', say: `Stuck at ${Math.round(s.craft.jam.at * 30)} degrees, and she rolls ${side}.`,
      one: { label: `Land now at ${near.strip.name}`, cost: `${km(near.far)}, mend it there`, then: (t) => { t.goingTo = near.strip; } },
      two: { label: 'Fly her crooked', cost: '+500 for a whole sortie', then: (t) => { t.wagers.push({ id: 'crooked', worth: 500, name: 'Flew her crooked' }); } },
    };
  },
};
