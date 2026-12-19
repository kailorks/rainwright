// The height of the ground anywhere in a basin: one function the mesh, the wheels and the map all ask.
import { clamp, ease, mix } from '../core/numbers.js';
import { layered, ridged } from '../core/seeded-noise.js';

export const REACH = 4800, RIVER_LEVEL = 12;
export const riverAt = (b, x) => b.river.z + Math.sin(x / b.river.stretch + b.seed) * b.river.sway + Math.sin(x / (b.river.stretch * 0.43)) * b.river.sway * 0.25;

const steps = (h, tall) => { const n = h / tall, f = n - Math.floor(n); return (Math.floor(n) + ease(0.72, 1, f)) * tall; };

function wall(side, d, x, z, seed) {
  const t = clamp((d - side.from) / side.over);
  if (t <= 0) return 0;
  const rough = side.step > 100 ? 0.55 + 0.6 * layered(x / 900, z / 900, seed, 3) : side.step ? 0.45 + 0.75 * layered(x / 1300, z / 1300, seed, 2) : 0.35 + 0.95 * ridged(x / 1500, z / 1500, seed, 4);
  const h = side.high * Math.pow(t, side.step > 100 ? 0.6 : 1.25) * rough;
  return side.step > 100 ? mix(h, steps(h, side.step), 0.94) : h; // narrow terraces are painted on, mesas are cut
}

export const unit = (strip) => { const a = (strip.num * 10 * Math.PI) / 180; return [Math.sin(a), -Math.cos(a)]; };

// metres along and across a strip, measured from its middle
export function stripFrame(strip, x, z) {
  const [ux, uz] = unit(strip), dx = x - strip.x, dz = z - strip.z;
  return [dx * ux + dz * uz, dx * -uz + dz * ux];
}

export function surveyBasin(b) {
  const wild = (x, z) => {
    const d = Math.abs(z - riverAt(b, x));
    let h = 34 + layered(x / 700, z / 700, b.seed, 3) * 34;
    h += wall(b.north, -z, x, z, b.seed + 3) + wall(b.south, z, x, z, b.seed + 9);
    h += ease(3600, 5200, Math.abs(x)) * 260 * ridged(x / 1100, z / 1100, b.seed + 5, 3);
    const k = b.lake, to = Math.hypot(x - k.x, z - k.z);
    if (to < k.r * 1.7) h = to < k.r ? Math.min(h, k.level - 16 * (1 - to / k.r) - 2) : mix(Math.max(k.level + 5, h * 0.4 + k.level * 0.6), h, ease(k.r, k.r * 1.7, to));
    return h - Math.exp(-((d / b.river.width) ** 2)) * Math.max(0, h - 3);
  };
  const strips = b.strips.map((s) => ({ ...s, up: Math.max(28, Math.round(wild(s.x, s.z))) }));
  const fields = b.fields.map((f) => ({ ...f, up: wild(f.x, f.z), gentle: wild(f.x, f.z) < 90 }));
  const height = (x, z) => {
    let h = wild(x, z);
    for (const f of fields) {
      if (!f.gentle) continue;
      const d = Math.hypot(x - f.x, z - f.z);
      if (d < f.r * 1.5) h = mix(mix(f.up, h, 0.35), h, ease(f.r * 0.9, f.r * 1.5, d));
    }
    for (const s of strips) {
      const [a, c] = stripFrame(s, x, z), out = Math.max(Math.abs(a) - s.length / 2 - 110, Math.abs(c) - 70);
      if (out < 240) h = mix(s.up, h, ease(0, 240, out));
    }
    return h;
  };
  return { basin: b, strips, fields, height, stripUnder: (x, z, spare = 0) => strips.find((s) => { const [a, c] = stripFrame(s, x, z); return Math.abs(a) < s.length / 2 + spare && Math.abs(c) < s.width / 2 + spare; }) };
}
