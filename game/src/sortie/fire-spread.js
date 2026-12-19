// A fire line that walks downwind through dry grass and stops at wet ground.
export function lightFire(s, { x, z, n, spread, town }) {
  for (let i = 0; i < n; i++) { const a = s.roll() * 6.28, d = Math.sqrt(s.roll()) * spread; s.fires.push({ x: x + Math.cos(a) * d * 0.55, z: z + Math.sin(a) * d, heat: 0.5 + s.roll() * 0.5 }); }
  s.firesMost = n;
  s.fireTown = s.land.basin.villages.find((v) => v.name === town);
}
export function spreadFire(s, dt) {
  if (!s.fires.length || s.townBurnt) return;
  s.sparkIn = (s.sparkIn ?? 7) - dt;
  for (const f of s.fires) if (f.heat > 0) { f.heat = Math.min(1, f.heat + dt * 0.015); if (s.thirst.here(f.x, f.z) > 0.4) f.heat = Math.max(0, f.heat - dt * 0.03); }
  if (s.sparkIn > 0) return;
  s.sparkIn = 8;
  const alive = s.fires.filter((f) => f.heat > 0.45), from = alive[Math.floor(s.roll() * alive.length)];
  if (!from || s.fires.length > 70) return;
  const x = from.x + s.sky.wind.x * (6 + s.roll() * 9), z = from.z + s.sky.wind.z * (6 + s.roll() * 9) + (s.roll() - 0.5) * 70;
  if (s.thirst.here(x, z) < 0.3) { s.fires.push({ x, z, heat: 0.3 }); s.firesMost = Math.max(s.firesMost, s.fires.filter((f) => f.heat > 0).length); }
  if (s.fireTown && Math.hypot(x - s.fireTown.x, z - s.fireTown.z) < 130) s.townBurnt = true;
}
