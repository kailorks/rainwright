export const theLongRain = {
  id: 'long-rain', name: 'The Long Rain', basin: 'high', kind: 'Season finale', wind: { from: 272, kt: 12, gust: 0.8 }, start: { strip: 'bell' }, light: 'evening', front: { left: 900, from: 272 },
  brief: 'Every field in the terraces, one afternoon of cloud, and a dust wall coming for the last light. Land to refuel and reload when you must. Nobody has done all five.',
  who: 'Odile Marsh', says: 'I used to say it could not be done. I have stopped saying things.',
  clouds: [{ kind: 'fair', over: 'mulberry', upwind: 640 }, { kind: 'tower', over: 'moon', upwind: 900 }, { kind: 'hail', over: 'sister', upwind: 1300, hailIn: 560, threatens: 'sister' }, { kind: 'fair', over: 'lower', upwind: 1500 }, { kind: 'tower', over: 'lotus', upwind: 1900 }],
  plea: { field: 'lotus', stage: 2, say: 'Lotus Ponds. We know we are last on the list. We are always last on the list.' },
  stages: [
    { name: 'West wall', goals: [{ type: 'green', field: 'mulberry', to: 0.36 }, { type: 'green', field: 'moon', to: 0.36 }] },
    { name: 'East wall', goals: [{ type: 'breakHail', n: 1 }, { type: 'green', field: 'lower', to: 0.34 }] },
    { name: 'Last light', goals: [{ type: 'land' }] },
  ],
  bonus: [{ type: 'green', field: 'lotus', to: 0.34, worth: 900 }, { type: 'whole', over: 0.75, worth: 400 }, { type: 'clean', n: 5, worth: 400 }],
};
