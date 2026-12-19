export const hailbreakers = {
  id: 'hail', name: 'Hailbreakers', basin: 'vale', kind: 'Hail defence', wind: { from: 250, kt: 12, gust: 0.7 }, start: { x: -3300, z: 300, up: 300, heading: 80, kt: 86 }, light: 'storm',
  brief: 'Three hail towers are walking on the orchards. Sow silver before the stones grow and they come down as plain rain. Be late and they come down as gravel.',
  who: 'Odile Marsh', says: 'Work the nearest clock first. And stay under the base: those things throw lightning.',
  clouds: [{ kind: 'hail', over: 'marl', upwind: 420, hailIn: 170, threatens: 'marl' }, { kind: 'hail', over: 'hollis', upwind: 900, hailIn: 330, threatens: 'hollis' }, { kind: 'hail', over: 'long', upwind: 1100, hailIn: 480, threatens: 'long' }],
  stages: [
    { name: 'First line', goals: [{ type: 'breakHail', n: 1 }] },
    { name: 'All of them', goals: [{ type: 'breakHail', n: 3 }] },
    { name: 'Home', goals: [{ type: 'land' }] },
  ],
  bonus: [{ type: 'time', under: 420, worth: 500 }, { type: 'whole', over: 0.8, worth: 300 }, { type: 'clean', n: 4, worth: 350 }],
};
