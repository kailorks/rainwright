export const oneCloudTwoVillages = {
  id: 'one-cloud', name: 'One Cloud, Two Villages', basin: 'vale', kind: 'Rationing', wind: { from: 262, kt: 20, gust: 0.9 }, start: { strip: 'copper' }, light: 'storm',
  brief: 'There is one cloud in the whole sky. Hollis and Long Acre both have a claim. Open it early enough to wet the first and late enough to reach the second.',
  who: 'Odile Marsh', says: 'They will both remember today. Fly it so they remember the same thing.',
  clouds: [{ kind: 'tower', over: 'hollis', upwind: 1500, size: 1.5 }],
  stages: [
    { name: 'Share it', goals: [{ type: 'green', field: 'hollis', to: 0.3 }, { type: 'green', field: 'long', to: 0.3 }] },
    { name: 'Home', goals: [{ type: 'land' }] },
  ],
  bonus: [{ type: 'clean', n: 4, worth: 400 }, { type: 'sober', n: 6, worth: 250 }],
};
