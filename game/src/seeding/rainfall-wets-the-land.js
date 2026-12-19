// The point of it all: water reaches the ground, fields drink, fires drown, lakes rise and snow settles.
import { driftOf } from './rain-drift-forecast.js';

export function letItRain(s, dt) {
  for (const cloud of s.sky.cells) {
    if (cloud.phase !== 'raining') continue;
    const [dx, dz, wait] = driftOf(cloud, s.sky);
    if (cloud.rained < wait * 0.35) continue; // the first drops are still falling
    const x = cloud.x + dx, z = cloud.z + dz, r = cloud.kind.rainR * Math.sqrt(cloud.water), ice = cloud.overdone;
    s.thirst.rain(x, z, r, cloud.kind.wets * (ice ? 0.45 : 1) * (1 + s.refits.finemist * 0.15) * dt);
    s.millimetres += cloud.kind.wets * dt * 30;
    if (ice) s.hailOnGround?.(x, z, r, dt);
    for (const f of s.fires) if (f.heat > 0 && Math.hypot(f.x - x, f.z - z) < r) f.heat = Math.max(0, f.heat - dt * 0.055);
    const k = s.land.basin.lake;
    if (Math.hypot(k.x - x, k.z - z) < k.r + r * 0.7) s.lakeFull = Math.min(1, s.lakeFull + dt * 0.0062 * cloud.water);
  }
}
