import { clock } from '../core/numbers.js';
import { km, nearestStrip } from './nearest-strip.js';

export const dryFrontClosing = {
  id: 'front', seconds: 14,
  when: (s) => s.front && !s.front.here && s.front.left < 75,
  write(s) {
    const home = s.land.strips[0], near = nearestStrip(s, home.id);
    return {
      title: 'Dust wall closing', say: `It reaches the vale in ${clock(s.front.left)}. Nothing lands inside it politely.`,
      one: { label: `Shelter at ${near.strip.name}`, cost: `${km(near.far)}, short strip`, then: (t) => { t.goingTo = near.strip; } },
      two: { label: 'Keep working', cost: '+900 if you beat it down', then: (t) => { t.wagers.push({ id: 'beatFront', worth: 900, name: 'Beat the dust wall' }); } },
    };
  },
};
