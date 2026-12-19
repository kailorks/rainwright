// Decides what is smoking right now: flares, a sick engine, burning grass, wheels on dry earth.
import { SALTS } from '../seeding/cloud-kinds.js';
import { Vector3 } from '../../vendor/three.module.min.js';

const p = new Vector3();
export function emitSmoke(s, smoke, planeView, dt, seen) {
  const { craft, sky } = s, w = sky.wind, rnd = Math.random;
  seen.clock = (seen.clock ?? 0) + dt;
  while (seen.clock > 1 / 45) {
    seen.clock -= 1 / 45;
    for (const f of s.flares) {
      planeView.flareTip(f.wing, p);
      const back = rnd() * 0.022;
      p.addScaledVector(craft.vel, -back);
      smoke.puff(p.x, p.y, p.z, { vx: w.x * 0.5, vy: s.sowing?.inReach ? 5.5 : 0.6, vz: w.z * 0.5, color: f.salt === 'silver' ? (rnd() < 0.5 ? '#ffe3dc' : '#f7c9c4') : rnd() < 0.5 ? '#fff6d8' : '#ffe6a2', lasts: 7 + rnd() * 4, size: 3.6 + rnd() * 2, thick: 0.72 });
      if (rnd() < 0.8) smoke.puff(p.x, p.y, p.z, { vx: craft.vel.x * 0.86, vy: craft.vel.y * 0.8, vz: craft.vel.z * 0.86, color: rnd() < 0.55 ? '#fff0a0' : SALTS[f.salt].light, lasts: 0.22, size: 1.15, thick: 0.9, glow: true });
    }
    if (craft.parts.engine < 0.6 || craft.dead) if (rnd() < 0.7 && craft.v > 12) { planeView.noseAt(p); smoke.puff(p.x, p.y, p.z, { color: '#3b3640', lasts: 2.6, size: 4, thick: 0.5, vy: 1 }); }
    if (craft.onGround && craft.rolling > 8 && rnd() < 0.5) smoke.puff(craft.pos.x, craft.pos.y - 1.3, craft.pos.z, { color: s.land.basin.look.dry[2], lasts: 1.8, size: 4, thick: 0.35, vy: 1.2 });
    if (s.fires.length) {
      const f = s.fires[Math.floor(rnd() * s.fires.length)];
      if (f.heat > 0) {
        const x = f.x + (rnd() - 0.5) * 34, z = f.z + (rnd() - 0.5) * 34, y = s.land.height(x, z);
        smoke.puff(x, y + 3, z, { color: rnd() < 0.5 ? '#ff8a2a' : '#ffcf4a', lasts: 0.9, size: 10 + f.heat * 12, thick: 0.9, vy: 11, glow: true });
        smoke.puff(x, y + 12, z, { color: rnd() < 0.5 ? '#4e4650' : '#75656a', lasts: 10, size: 26 + rnd() * 18, thick: 0.45, vy: 10 + rnd() * 5, vx: w.x * 0.9, vz: w.z * 0.9 });
      } else if (rnd() < 0.15) smoke.puff(f.x, s.land.height(f.x, f.z) + 4, f.z, { color: '#e9edf5', lasts: 5, size: 16, thick: 0.3, vy: 4, vx: w.x * 0.8, vz: w.z * 0.8 });
    }
  }
}
