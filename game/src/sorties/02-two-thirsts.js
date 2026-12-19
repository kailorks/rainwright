export const twoThirsts = {
  id: 'two-thirsts', name: 'Two Thirsts', basin: 'vale', kind: 'Crop rain', wind: { from: 280, kt: 11, gust: 0.35 }, start: { strip: 'copper' }, light: 'noon',
  brief: 'Marl Orchard and Long Acre are both a week from failing, at opposite ends of the vale. Three clouds, two fields, one tank of fuel.',
  who: 'Odile Marsh', says: 'The tall one wants silver, not salt. Press Q on the racks and look twice.',
  clouds: [{ kind: 'fair', over: 'marl', upwind: 640 }, { kind: 'tower', over: 'long', upwind: 900 }, { kind: 'fair', over: 'plum', upwind: 1100, aside: 200 }],
  plea: { field: 'plum', stage: 1, say: 'The plums are dropping green. If you have a cloud to spare, spare it here.' },
  stages: [
    { name: 'West', goals: [{ type: 'green', field: 'marl', to: 0.42 }] },
    { name: 'East', goals: [{ type: 'green', field: 'long', to: 0.45 }] },
    { name: 'Home', goals: [{ type: 'land' }] },
  ],
  bonus: [{ type: 'clean', n: 3, worth: 300 }, { type: 'fuel', over: 0.25, worth: 250 }, { type: 'sober', n: 6, worth: 250 }],
};
