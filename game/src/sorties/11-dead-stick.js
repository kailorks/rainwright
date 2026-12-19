export const deadStick = {
  id: 'dead-stick', name: 'Dead Stick', basin: 'vale', kind: 'Emergency', wind: { from: 275, kt: 8, gust: 0.4 }, start: { x: -1700, z: -1500, up: 380, heading: 85, kt: 84 }, light: 'evening',
  brief: 'The fuel pump has been coughing all week. Plum Corner needs rain anyway. If she quits, remember that warm air rises under every cloud you have not opened yet.',
  who: 'Pell, ground crew', says: 'I fixed it. I think I fixed it.',
  clouds: [{ kind: 'fair', over: 'plum', upwind: 640 }, { kind: 'tower', x: -300, z: -1500 }, { kind: 'fair', x: -900, z: -700 }],
  stages: [
    { name: 'Plum Corner', goals: [{ type: 'green', field: 'plum', to: 0.36 }] },
    { name: 'No engine', twist: 'quits', goals: [{ type: 'land', strip: 'copper' }] },
  ],
  bonus: [{ type: 'whole', over: 0.95, worth: 500 }, { type: 'sober', n: 4, worth: 250 }],
};
