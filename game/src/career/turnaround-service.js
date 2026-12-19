// Ground crew between legs: every job costs seconds, and the clock does not stop for any of them.
export const SERVICES = [
  { id: 'fuel', name: 'Refuel', secs: 35, icon: 'drop', does: (s) => `Tanks ${Math.round((s.craft.fuel / s.craft.spec.tank) * 100)}% → 100%`, run: (s) => { s.craft.fuel = s.craft.spec.tank; } },
  { id: 'mend', name: 'Repair', secs: 60, icon: 'spanner', does: (s) => `Worst part ${Math.round(Math.min(...Object.values(s.craft.parts)) * 100)}% → 100%`, run: (s) => { for (const k in s.craft.parts) s.craft.parts[k] = 1; s.craft.jam = null; s.craft.dead = false; s.craft.ice = 0; } },
  { id: 'load', name: 'Reload flares', secs: 40, icon: 'flare', does: (s) => `${s.craft.racks.silver} silver, ${s.craft.racks.salt} salt → full`, run: (s) => { s.craft.racks = { ...s.craft.spec.racks }; } },
];
export function runServices(s, ids) {
  const picked = SERVICES.filter((x) => ids.includes(x.id)), secs = picked.reduce((a, x) => a + x.secs, 0);
  picked.forEach((x) => x.run(s));
  return secs;
}
