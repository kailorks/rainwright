// Draws a basin from above, dry or watered: briefings, the season board and the before-and-after both use it.
import { ease } from '../core/numbers.js';
import { REACH, RIVER_LEVEL, riverAt } from '../world/lie-of-the-land.js';
import { landOf } from '../sortie/new-sortie.js';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const kept = new Map();
export function drawLand(canvas, id, { thirst = null, winter = false } = {}) {
  const land = landOf(id), b = land.basin, w = canvas.width, h = canvas.height, g = canvas.getContext('2d'), wide = REACH * 1.72, tall = (wide * h) / w, key = `${id}${w}`;
  if (!kept.has(key)) { const H = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) H[j * w + i] = land.height((i / w - 0.5) * wide, (j / h - 0.5) * tall); kept.set(key, H); }
  const H = kept.get(key), img = g.createImageData(w, h), D = b.look.dry.map(hex), W = b.look.wet.map(hex), hd = hex(b.look.hillDry), hw = hex(b.look.hillWet), sn = hex(b.look.snow), wa = hex('#3f9fc0');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i, y = H[k], x = (i / w - 0.5) * wide, z = (j / h - 0.5) * tall, sun = 1 + Math.max(-0.4, Math.min(0.4, (y - (H[k - 1 - w] ?? y)) * 0.03)), wet = thirst ? ease(0.08, 0.4, thirst.here(x, z)) : 0;
    const lake = Math.hypot(x - b.lake.x, z - b.lake.z) < b.lake.r * 0.9, row = Math.floor(z / 290), plot = Math.abs(Math.floor((x + row * 170) / 410) * 7 + row * 13) % 5, hill = ease(90, 240, y), snow = ease(b.snowline - 40, b.snowline + 80, y);
    for (let c = 0; c < 3; c++) { const own = D[0][c] + (D[plot][c] - D[0][c]) * 0.6, dry = own + (hd[c] - own) * hill, green = winter ? sn[c] : W[plot][c] + (hw[c] - W[plot][c]) * hill; let v = dry + (green - dry) * wet; v += (sn[c] - v) * snow; v = y < RIVER_LEVEL || lake ? wa[c] : v * sun; img.data[k * 4 + c] = v; }
    img.data[k * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const at = (x, z) => [(x / wide + 0.5) * w, (z / tall + 0.5) * h];
  g.beginPath(); for (let x = -wide / 2; x <= wide / 2; x += 90) g.lineTo(...at(x, riverAt(b, x))); g.strokeStyle = '#3f9fc0'; g.lineWidth = Math.max(2, w / 110); g.stroke();
  for (const s of land.strips) { const [x, y] = at(s.x, s.z); g.save(); g.translate(x, y); g.rotate((s.num * Math.PI) / 18); g.fillStyle = '#1b2047'; g.fillRect(-w / 130, -w / 36, w / 65, w / 18); g.fillStyle = '#fff'; g.fillRect(-w / 600, -w / 45, w / 300, w / 22.5); g.restore(); }
  return { at, k: w / wide, land, g };
}
export function ringJob(pic, x, z, r, color, label, size = 17) {
  const [a, b] = pic.at(x, z), { g } = pic;
  g.beginPath(); g.arc(a, b, r * pic.k, 0, 7); g.strokeStyle = color; g.lineWidth = 3; g.stroke();
  if (label) { g.font = `900 ${size}px "Sofia Extra Condensed"`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1b2047'; g.lineJoin = 'round'; const y = b + r * pic.k + size * 0.9; g.strokeText(label, a, y); g.fillStyle = '#fff4dc'; g.fillText(label, a, y); }
}
