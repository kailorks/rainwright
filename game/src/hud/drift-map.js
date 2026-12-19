// The drift map: fields by thirst, clouds by kind, wind, and the lane your rain would fall along.
import { riverAt } from '../world/lie-of-the-land.js';
import { whereTo } from '../goals/goal-book.js';
import { INK, word } from './ink.js';

const disc = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } };
const ring = (g, x, y, r, color, w) => { disc(g, x, y, r); g.strokeStyle = color; g.lineWidth = w; g.stroke(); };

export function drawMap(g, x, y, r, s, reach = 1900) {
  const { craft, sky, land } = s, k = r / reach, b = land.basin, X = (a) => (a - craft.pos.x) * k, Z = (a) => (a - craft.pos.z) * k;
  g.save(); g.translate(x, y);
  disc(g, 0, 0, r + 5, '#d9a441'); disc(g, 0, 0, r, '#cf9f58'); g.clip();
  g.save(); g.rotate((-craft.heading * Math.PI) / 180);
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
    const wx = craft.pos.x + (i * reach) / 5, wz = craft.pos.z + (j * reach) / 5, h = land.height(wx, wz);
    if (h > 100) { g.globalAlpha = Math.min(0.5, (h - 80) / 1100); disc(g, X(wx), Z(wz), r / 5.4, '#6d4636'); }
  }
  g.globalAlpha = 1;
  g.beginPath(); for (let a = -reach * 1.5; a <= reach * 1.5; a += 130) g.lineTo(X(craft.pos.x + a), Z(riverAt(b, craft.pos.x + a))); g.strokeStyle = '#4fb0cf'; g.lineWidth = 5; g.stroke();
  disc(g, X(b.lake.x), Z(b.lake.z), b.lake.r * k, '#4fb0cf');
  for (const f of land.fields) { const w = s.thirst.share(f.x, f.z, f.r * 0.8); disc(g, X(f.x), Z(f.z), f.r * k, w > 0.35 ? '#48a84e' : w > 0.12 ? '#b5b54a' : '#ffe29a'); g.strokeStyle = 'rgba(60,30,20,.55)'; g.lineWidth = 1.5; g.stroke(); }
  for (const q of s.reading?.[s.stage]?.goals ?? []) { const w = !q.done && whereTo(q.goal, s); if (w) ring(g, X(w.x), Z(w.z), Math.max(8, (w.r ?? 90) * k) + 3, w.dry ? '#ff4d7a' : '#fff', 3); }
  for (const t of land.strips) { g.save(); g.translate(X(t.x), Z(t.z)); g.rotate((t.num * Math.PI) / 18); g.fillStyle = INK.night; g.fillRect(-3.5, -10, 7, 20); g.fillStyle = '#fff'; g.fillRect(-0.8, -8, 1.6, 16); g.restore(); }
  for (const f of s.fires) if (f.heat > 0) disc(g, X(f.x), Z(f.z), 2.6, '#ff4a1c');
  const lane = s.forecast;
  if (lane) { g.lineCap = 'round'; g.strokeStyle = 'rgba(40,110,255,.42)'; g.lineWidth = lane.r * 2 * k; g.beginPath(); g.moveTo(X(lane.from.x), Z(lane.from.z)); g.lineTo(X(lane.to.x) + 0.1, Z(lane.to.z)); g.stroke(); }
  for (const c of sky.cells) {
    if (c.phase === 'gone') continue;
    g.globalAlpha = c.phase === 'spent' ? 0.3 : 0.94;
    const tint = c.phase === 'raining' ? '#3f6fe0' : c.kind.id === 'hail' ? '#9fd6b0' : '#fff', u = c.r * k;
    for (const [a, e, q] of [[-0.45, 0.12, 0.5], [0.05, -0.15, 0.66], [0.5, 0.12, 0.46]]) disc(g, X(c.x) + a * u, Z(c.z) + e * u, q * u, tint);
    if (c === s.working) ring(g, X(c.x), Z(c.z), u * 1.15, INK.gold, 2.5);
    g.globalAlpha = 1;
  }
  g.restore();
  g.fillStyle = '#e8301f'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { const a = ((i * 90 - craft.heading - 90) * Math.PI) / 180; word(g, 'NESW'[i], Math.cos(a) * (r - 10), Math.sin(a) * (r - 10), 17, i ? INK.night : '#d2261a', { weight: 900 }); }
  g.restore();
}
export function drawWind(g, x, y, s) {
  const { wind } = s.sky, kt = Math.hypot(wind.x, wind.z) * 1.94384, to = (Math.atan2(wind.x, -wind.z) * 180) / Math.PI, a = ((to - s.craft.heading) * Math.PI) / 180;
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = INK.sky; g.beginPath(); [[0, -15], [9, 0], [3.4, -2], [3.4, 14], [-3.4, 14], [-3.4, -2], [-9, 0]].forEach(([p, q]) => g.lineTo(p, q)); g.fill(); g.restore();
  const side = Math.sin(a) * kt;
  word(g, `WIND ${Math.round(kt)} KT`, x + 16, y - 6, 18, INK.cream, { align: 'left' });
  word(g, `${Math.abs(Math.round(side))} FROM ${side > 0 ? 'LEFT' : 'RIGHT'}`, x + 16, y + 10, 14, INK.sky, { align: 'left' });
}
