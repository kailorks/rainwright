export const weddingAtNoon = {
  id: 'wedding', name: 'Wedding at Noon', basin: 'high', kind: 'Precision', wind: { from: 265, kt: 9, gust: 0.3 }, start: { strip: 'reed' }, light: 'noon',
  brief: 'Lower Rice and Mulberry need water. Between them, on the lawn at Bell, two hundred people are about to eat cake. Not one drop on the lawn.',
  who: 'The bride, Suri Bell', says: 'Rain on the rice is good luck. Rain on my grandmother is not.',
  clouds: [{ kind: 'fair', over: 'mulberry', upwind: 620 }, { kind: 'fair', over: 'lower', upwind: 560, aside: 330 }, { kind: 'fair', over: 'lotus', upwind: 900 }],
  dryPlace: { name: 'the wedding', x: 330, z: -130, r: 230 },
  stages: [
    { name: 'Upwind', goals: [{ type: 'green', field: 'mulberry', to: 0.4 }, { type: 'keepDry', name: 'the wedding', x: 330, z: -130, r: 230, under: 0.22, until: 2 }] },
    { name: 'Past the cake', goals: [{ type: 'green', field: 'lower', to: 0.38 }] },
    { name: 'Guest of honour', goals: [{ type: 'land', strip: 'bell' }] },
  ],
  bonus: [{ type: 'sober', n: 5, worth: 250 }, { type: 'clean', n: 3, worth: 300 }],
};
