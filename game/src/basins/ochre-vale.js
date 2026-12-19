// Ochre Vale: wheat squares along a tired river, snow peaks to the north, stepped tea terraces to the south.
export const ochreVale = {
  id: 'vale', name: 'Ochre Vale', line: 'wheat squares, tea steps, one tired river', seed: 11,
  river: { z: 250, sway: 420, stretch: 1500, width: 95 },
  north: { from: 1500, over: 2600, high: 980 },
  south: { from: 1500, over: 2300, high: 430, step: 26 },
  snowline: 470,
  look: {
    dry: ['#d9a552', '#c98b3f', '#e3bd6c', '#b97a3a', '#d4b06a'], wet: ['#5fae45', '#3f9a4d', '#86c24e', '#2f8a55', '#a5cf57'],
    hillDry: '#b98a4c', hillWet: '#4f9a4a', rock: '#8d7f78', snow: '#f6f4f2', water: '#2f8fa8', strip: '#4c4a52',
    sky: ['#3b79b8', '#9cc9dc', '#f7dcae'], sun: '#fff0cf', sunAt: [-0.62, 0.5, 0.45], haze: '#e9d3ac', shade: '#6d7fae',
  },
  strips: [
    { id: 'copper', name: 'Copperfield', num: 9, x: -600, z: -520, length: 760, width: 34 },
    { id: 'dam', name: 'Dam Road', num: 14, x: 2650, z: -620, length: 560, width: 26 },
    { id: 'steps', name: 'Teasteps', num: 4, x: -2900, z: 1250, length: 520, width: 24 },
  ],
  fields: [
    { id: 'hollis', name: 'Hollis Wheat', crop: 'wheat', x: 900, z: 950, r: 360 },
    { id: 'terrace', name: 'Tea Steps', crop: 'tea', x: -1250, z: 2350, r: 430 },
    { id: 'marl', name: 'Marl Orchard', crop: 'apples', x: -2350, z: -350, r: 350 },
    { id: 'long', name: 'Long Acre', crop: 'barley', x: 2300, z: 1150, r: 370 },
    { id: 'plum', name: 'Plum Corner', crop: 'plums', x: 700, z: -1150, r: 330 },
  ],
  villages: [{ name: 'Hollis', x: 230, z: 1000, homes: 34 }, { name: 'Marl', x: -1750, z: 60, homes: 26 }, { name: 'Damfoot', x: 2050, z: -150, homes: 22 }, { name: 'Upper Tea', x: -520, z: 2100, homes: 16 }],
  lake: { name: 'Upper Lake', x: 3500, z: -1500, r: 560, level: 96 },
};
