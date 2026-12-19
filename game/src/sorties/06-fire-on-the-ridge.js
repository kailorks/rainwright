export const fireOnTheRidge = {
  id: 'fire', name: 'Fire on the Ridge', basin: 'tables', kind: 'Wildfire', wind: { from: 290, kt: 12, gust: 0.8 }, start: { strip: 'anvil' }, light: 'evening',
  brief: 'A grass fire is walking downwind on Seven Wells. Nobody can carry enough water. You can carry a cloud.',
  who: 'Bram Ocotillo', says: 'Smoke leans the way the rain will. Open it upwind of the flames and let the wind do the aiming.',
  clouds: [{ kind: 'tower', x: 60, z: -1350 }, { kind: 'fair', x: -700, z: -900 }], fire: { x: 900, z: -1050, n: 26, spread: 230, town: 'Seven Wells' },
  stages: [
    { name: 'Fire line', goals: [{ type: 'douse', to: 0.8 }] },
    { name: 'Home', goals: [{ type: 'land', strip: 'anvil' }] },
  ],
  bonus: [{ type: 'time', under: 480, worth: 400 }, { type: 'whole', over: 0.9, worth: 250 }],
};
