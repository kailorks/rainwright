// What the sky throws back: stones under an overdone cloud, bolts beside a tall one.
import { hurt } from './airframe-damage.js';
import { driftOf } from '../seeding/rain-drift-forecast.js';

export function skyStrikes(s, dt) {
  const { craft, sky, news } = s;
  craft.inRain = 0; craft.inHail = false; craft.inCold = false;
  for (const c of sky.cells) {
    if (c.phase === 'gone') continue;
    const d = Math.hypot(craft.pos.x - c.x, craft.pos.z - c.z), inside = d < c.r * 0.95 && craft.pos.y > c.base + 25 && craft.pos.y < c.base + c.r * c.kind.tall;
    if (inside && c.kind.id !== 'fog') { craft.inCloud = true; if (c.kind.cold || c.kind.wants === 'silver') craft.inCold = true; }
    if (c.phase === 'raining' && craft.pos.y < c.base) {
      const [dx, dz] = driftOf(c, sky), low = 1 - (craft.pos.y - sky.groundHere) / c.base, under = Math.hypot(craft.pos.x - c.x - dx * low, craft.pos.z - c.z - dz * low);
      if (under < c.kind.rainR * 0.9) {
        craft.inRain = 1;
        if (c.overdone) { craft.inHail = true; s.hailClock = (s.hailClock ?? 0) - dt; if (s.hailClock <= 0) { s.hailClock = 1.1; hurt(craft, ['left', 'right', 'tail', 'engine'][Math.floor(s.roll() * 4)], 0.05 + s.roll() * 0.06, 'hail'); } }
      }
    }
    if (c.kind.bolts && d < c.r * 1.9) {
      c.boltIn = (c.boltIn ?? 14 + s.roll() * 14) - dt * (c.sown > 0.6 ? 1.3 : 0.7);
      if (c.boltIn < 0) {
        c.boltIn = 13 + s.roll() * 15; c.flash = 1;
        const hits = d < c.r * 0.5 || (craft.pos.y > c.base - 12 && d < c.r * 1.1);
        news.tell('bolt', { cloud: c, hits });
        if (hits) hurt(craft, s.roll() < 0.5 ? 'engine' : 'tail', 0.2, 'lightning');
      }
    }
  }
}
