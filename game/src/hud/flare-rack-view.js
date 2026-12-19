// What is left on the racks, drawn as the flares themselves; the salt in your hand is lit.
import { BURNS } from '../seeding/flare-racks.js';
import { INK, pill, word } from './ink.js';

export function drawRacks(g, x, y, s, scale = 1) {
  g.save(); g.translate(x, y); g.scale(scale, scale);
  [['silver', 'SILVER', '#ff5a4a', '#dfe6f2'], ['salt', 'SALT', '#ffc928', '#fff6da']].forEach(([id, name, hot, pale], row) => {
    const on = s.salt === id, top = row * 61, n = s.craft.racks[id], most = s.craft.spec.racks[id];
    pill(g, 0, top, 206, 56, 9, on ? 'rgba(255,244,220,.16)' : 'rgba(255,255,255,.04)');
    if (on) { g.strokeStyle = hot; g.lineWidth = 2.5; g.stroke(); }
    word(g, name, 10, top + 15, 19, on ? INK.cream : INK.dim, { align: 'left' });
    word(g, n, 196, top + 16, 27, n ? (on ? INK.cream : INK.dim) : INK.red, { align: 'right' });
    const gap = Math.min(22, 186 / most);
    for (let i = 0; i < most; i++) { const left = i < n; g.globalAlpha = left ? 1 : 0.22; pill(g, 11 + i * gap, top + 28, gap * 0.62, 22, 2.5, left ? hot : '#777'); pill(g, 11 + i * gap, top + 28, gap * 0.62, 6, 2.5, pale); g.globalAlpha = 1; }
  });
  s.flares.forEach((f, i) => { pill(g, 0, 124 + i * 11, 206, 8, 4, 'rgba(255,255,255,.14)'); pill(g, 0, 124 + i * 11, 206 * Math.max(0.03, f.left / BURNS), 8, 4, f.salt === 'silver' ? '#ff7a5a' : INK.gold); });
  g.restore();
}
