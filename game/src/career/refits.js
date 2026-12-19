// Twelve things Pell can bolt on, paid for in credits, kept for the season.
export const REFITS = [
  { id: 'racks', name: 'Longer racks', cost: 600, does: '+3 flares of each salt', fit: (c) => { c.racks = { silver: c.racks.silver + 3, salt: c.racks.salt + 3 }; } },
  { id: 'tank', name: 'Belly tank', cost: 700, does: '+30% fuel', fit: (c) => { c.tank *= 1.3; } },
  { id: 'hotmix', name: 'Hot mix', cost: 900, does: 'Flares sow 20% more', fit: () => {} },
  { id: 'finemist', name: 'Fine mist', cost: 900, does: 'Rain soaks in 15% better', fit: () => {} },
  { id: 'ribs', name: 'Spruce ribs', cost: 800, does: '35% tougher airframe', fit: () => {} },
  { id: 'cowl', name: 'Cooling cowl', cost: 650, does: 'Engine runs 15% cooler', fit: (c) => { c.cool *= 0.85; } },
  { id: 'slats', name: 'Wing slats', cost: 850, does: 'Stalls 5 knots later', fit: (c) => { c.stallKt -= 5; c.wing *= 1.1; } },
  { id: 'boots', name: 'Spare boot air', cost: 500, does: '+2 de-ice goes', fit: (c) => { c.boots = 2; } },
  { id: 'prop', name: 'Climb propeller', cost: 750, does: '+9% power', fit: (c) => { c.power *= 1.09; } },
  { id: 'lean', name: 'Lean burn', cost: 750, does: '15% less thirst', fit: (c) => { c.thirst *= 0.85; } },
  { id: 'rudder', name: 'Tall rudder', cost: 550, does: 'Wider clean-turn band', fit: (c) => { c.bank = [c.bank[0] - 4, c.bank[1] + 6]; } },
  { id: 'vane', name: 'Speed vane', cost: 550, does: 'Wider sowing speed band', fit: (c) => { c.sow = [c.sow[0] - 3, c.sow[1] + 5]; } },
];
export function fitOut(spec, owned) {
  const fitted = { ...spec, racks: { ...spec.racks }, sow: [...spec.sow], bank: [...spec.bank] };
  for (const r of REFITS) if (owned.includes(r.id)) r.fit(fitted);
  return fitted;
}
