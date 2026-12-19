// High Terraces: rice steps climbing both walls of a narrow valley, with cloud for a ceiling and fog for a floor.
export const highTerraces = {
  id: 'high', name: 'High Terraces', line: 'rice steps on both walls, fog on the floor', seed: 47,
  river: { z: 0, sway: 300, stretch: 900, width: 110 },
  north: { from: 800, over: 2900, high: 900, step: 34 },
  south: { from: 800, over: 2900, high: 760, step: 34 },
  snowline: 640,
  look: {
    dry: ['#c9a36a', '#b98d58', '#d8b983', '#a97c50', '#cdb27c'], wet: ['#4fb07a', '#2f9a78', '#7fcf7a', '#1f8775', '#a6d97a'],
    hillDry: '#b0895c', hillWet: '#3c9a6c', rock: '#7c7788', snow: '#fbf7fb', water: '#3c8fb4', strip: '#4a4858',
    sky: ['#6a6fb6', '#c5b7d2', '#ffc9a3'], sun: '#ffdcb8', sunAt: [-0.7, 0.34, -0.3], haze: '#e8c5bd', shade: '#6f6cae',
  },
  strips: [
    { id: 'bell', name: 'Bell Ledge', num: 27, x: -300, z: 520, length: 700, width: 32 },
    { id: 'reed', name: 'Reed Bank', num: 10, x: 2600, z: -420, length: 560, width: 26 },
    { id: 'crane', name: 'Stone Gate', num: 8, x: -2900, z: 350, length: 540, width: 26 },
  ],
  fields: [
    { id: 'lower', name: 'Lower Rice', crop: 'rice', x: 900, z: 650, r: 350 },
    { id: 'moon', name: 'Moon Steps', crop: 'rice', x: -900, z: -1650, r: 420 },
    { id: 'sister', name: 'Sister Steps', crop: 'rice', x: 1500, z: -1500, r: 410 },
    { id: 'mulberry', name: 'Mulberry', crop: 'silk leaves', x: -2000, z: 1300, r: 360 },
    { id: 'lotus', name: 'Lotus Ponds', crop: 'lotus', x: 2500, z: 950, r: 350 },
  ],
  villages: [{ name: 'Bell', x: 350, z: 350, homes: 30 }, { name: 'Reed', x: 1950, z: -250, homes: 20 }, { name: 'Moonfoot', x: -900, z: -700, homes: 20 }],
  lake: { name: 'Sky Pond', x: 3600, z: -1500, r: 470, level: 150 },
};
