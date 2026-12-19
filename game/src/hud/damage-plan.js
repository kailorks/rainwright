// The aeroplane from above, each part coloured by what is left of it.
import { wholeness, worstPart } from '../damage/airframe-damage.js';
import { INK, word } from './ink.js';

const tone = (v) => (v > 0.85 ? INK.leaf : v > 0.55 ? INK.gold : v > 0.28 ? '#ff9a3c' : INK.red);
export function drawDamage(g, x, y, s, k = 1) {
  const p = s.craft.parts, worst = worstPart(s.craft);
  g.save(); g.translate(x, y); g.scale(k, k);
  const box = (part, a, b, w, h, r = 3) => { g.beginPath(); g.roundRect(a, b, w, h, r); g.fillStyle = tone(p[part]); g.fill(); g.strokeStyle = INK.deep; g.lineWidth = 2; g.stroke(); };
  box('left', -46, -16, 42, 13, 5); box('right', 4, -16, 42, 13, 5); box('wheels', -6, -12, 12, 34, 5); box('engine', -8, -32, 16, 18, 6); box('tail', -18, 24, 36, 9, 4);
  g.restore();
  word(g, `${Math.round(wholeness(s.craft) * 100)}%`, x, y + 49 * k, 24 * k, INK.cream);
  if (worst.left < 0.9) word(g, `${worst.name.toUpperCase()} ${Math.round(worst.left * 100)}%`, x, y + 67 * k, 16 * k, tone(worst.left));
  else word(g, 'AIRFRAME', x, y + 67 * k, 15 * k, INK.dim);
}
