// Moving air: the steady wind, the gusts inside it, and the warm column under every living cloud.
import { ease } from '../core/numbers.js';

export function airAt(sky, pos, t, out) {
  const near = 1 + sky.gust * 0.5 * (Math.sin(t * 0.9) * 0.6 + Math.sin(t * 2.3 + 1) * 0.4);
  const low = 0.55 + 0.45 * ease(0, 120, pos.y - sky.groundHere);
  out.set(sky.wind.x * near * low, Math.sin(t * 1.7 + pos.x * 0.01) * sky.gust * 0.9, sky.wind.z * near * low);
  for (const c of sky.cells) {
    if (c.kind.lift === 0 || c.phase === 'gone') continue;
    const d = Math.hypot(pos.x - c.x, pos.z - c.z), under = ease(0, 160, pos.y - sky.groundHere) * (1 - ease(c.base + 120, c.base + 420, pos.y));
    const core = Math.exp(-((d / (c.r * 0.75)) ** 2));
    out.y += under * core * (c.phase === 'raining' ? -3.2 : c.kind.lift * (0.6 + c.sown * 0.5));
    out.y += core * under * c.kind.rough * Math.sin(t * 5 + d * 0.05) * 1.4;
  }
  return out;
}
