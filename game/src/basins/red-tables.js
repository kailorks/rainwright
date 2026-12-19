// Red Tables: flat-topped mesas over a dry wash, where a puddle is news.
export const redTables = {
  id: 'tables', name: 'Red Tables', line: 'mesas, a dry wash, wells that cough dust', seed: 29,
  river: { z: -200, sway: 620, stretch: 1150, width: 80 },
  north: { from: 1300, over: 1700, high: 420, step: 120 },
  south: { from: 1400, over: 1500, high: 400, step: 110 },
  snowline: 9999,
  look: {
    dry: ['#dd8a52', '#cf7443', '#e7a566', '#c06239', '#d8985c'], wet: ['#7dae4a', '#4f9a56', '#a3c552', '#3c8c5c', '#c1cf5e'],
    hillDry: '#c9683f', hillWet: '#6f9a4c', rock: '#a84f35', snow: '#f2d9bd', water: '#3a94a0', strip: '#5a4a4c',
    sky: ['#4a6fb5', '#b9c6d8', '#ffd0a0'], sun: '#ffe3b8', sunAt: [0.66, 0.42, 0.4], haze: '#f0c7a0', shade: '#7a6fa8',
  },
  strips: [
    { id: 'anvil', name: 'Anvil Flat', num: 9, x: -900, z: 620, length: 780, width: 34 },
    { id: 'table', name: 'Table Top', num: 18, x: 1750, z: -2650, length: 540, width: 28 },
    { id: 'wash', name: 'Washout', num: 12, x: 2700, z: 900, length: 560, width: 26 },
  ],
  fields: [
    { id: 'melon', name: 'Melon Flats', crop: 'melons', x: 600, z: 780, r: 360 },
    { id: 'agave', name: 'Agave Rows', crop: 'agave', x: -2400, z: -500, r: 370 },
    { id: 'wells', name: 'Seven Wells', crop: 'well water', x: 1500, z: -900, r: 350 },
    { id: 'corn', name: 'Blue Corn', crop: 'corn', x: -300, z: -950, r: 350 },
    { id: 'goat', name: 'Goat Pasture', crop: 'grass', x: 3000, z: -350, r: 380 },
  ],
  villages: [{ name: 'Anvil', x: -150, z: 250, homes: 28 }, { name: 'Seven Wells', x: 980, z: -420, homes: 24 }, { name: 'Agave', x: -1850, z: 80, homes: 18 }],
  lake: { name: 'Red Tank', x: -3400, z: 1500, r: 480, level: 84 },
};
