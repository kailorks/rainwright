export const fillTheTank = {
  id: 'fill', name: 'Fill the Tank', basin: 'tables', kind: 'Reservoir', wind: { from: 75, kt: 10, gust: 0.5 }, start: { strip: 'anvil' }, light: 'noon',
  brief: 'Red Tank is down to mud. Forget the fields: every drop has to fall on the hills above the water, and the towers are the only clouds big enough.',
  who: 'Bram Ocotillo', says: 'Mind the mesas on the far side. They do not move, and they have not been told about you.',
  clouds: [{ kind: 'tower', over: 'lake', upwind: 760 }, { kind: 'tower', over: 'lake', upwind: 1650, aside: 260 }],
  plea: { field: 'agave', stage: 0, say: 'Agave Rows here. We are right under your road. Any little cloud would do.' },
  stages: [
    { name: 'Catchment', goals: [{ type: 'fillLake', to: 0.5 }] },
    { name: 'Home', goals: [{ type: 'land', strip: 'anvil' }] },
  ],
  bonus: [{ type: 'clean', n: 3, worth: 300 }, { type: 'whole', over: 0.9, worth: 300 }],
};
