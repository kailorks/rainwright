export const snowForSpring = {
  id: 'snow', name: 'Snow for Spring', basin: 'vale', kind: 'Snowpack', winter: true, wind: { from: 285, kt: 13, gust: 0.8 }, start: { x: -2500, z: -700, up: 330, heading: 60, kt: 86 }, light: 'winter',
  brief: 'Snow laid on the shoulder now is river water in April. The cloud is cold, the air is wet, and your wings will collect what the mountain does not.',
  who: 'Odile Marsh', says: 'Boots on T, three goes a sortie. If she feels heavy, she is.',
  clouds: [{ kind: 'snow', x: -1500, z: -2050, base: 620 }, { kind: 'snow', x: 100, z: -2150, base: 640 }],
  stages: [
    { name: 'The shoulder', goals: [{ type: 'snow', name: 'the West Shoulder', x: -950, z: -1950, r: 430, to: 0.42 }] },
    { name: 'The saddle', goals: [{ type: 'snow', name: 'the Saddle', x: 700, z: -2000, r: 430, to: 0.4 }] },
    { name: 'Thaw out', goals: [{ type: 'land', strip: 'copper' }] },
  ],
  bonus: [{ type: 'whole', over: 0.95, worth: 250 }, { type: 'fuel', over: 0.3, worth: 300 }],
};
