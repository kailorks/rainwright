// The three numbers a pilot never stops reading, on tapes beside the aeroplane.
import { three } from '../core/numbers.js';
import { INK, pill, word } from './ink.js';

export function drawHeading(g, x, y, s) {
  const { heading } = s.craft, w = 380;
  g.save(); g.translate(x, y); pill(g, -w / 2, 0, w, 40, 8, 'rgba(18,22,58,.84)'); g.beginPath(); g.roundRect(-w / 2, 0, w, 40, 8); g.clip();
  for (let d = Math.floor((heading - 45) / 5) * 5; d <= heading + 45; d += 5) {
    const a = (d - heading) * 4.6, n = ((d % 360) + 360) % 360;
    g.fillStyle = INK.cream; g.globalAlpha = d % 10 ? 0.35 : 0.8; g.fillRect(a - 1, 0, 2, d % 10 ? 7 : 12); g.globalAlpha = 1;
    if (!(d % 30)) word(g, n % 90 ? n / 10 : 'NESW'[n / 90], a, 26, n % 90 ? 19 : 23, n % 90 ? INK.cream : INK.gold);
  }
  g.restore();
  pill(g, x - 41, y - 3, 82, 47, 8, INK.cream); word(g, `${three(heading)}°`, x + 3, y + 22, 34, INK.night, { weight: 900 });
}
function tape(g, x, y, value, { step, mark, per, side, unit, name, tint = INK.cream, bands = [] }) {
  const h = 250, w = 64;
  g.save(); g.translate(x, y - h / 2); pill(g, 0, 0, w, h, 9, 'rgba(18,22,58,.72)'); g.beginPath(); g.roundRect(0, 0, w, h, 9); g.clip();
  for (const [a, b, c] of bands) { g.fillStyle = c; g.fillRect(side < 0 ? w - 9 : 0, h / 2 - (b - value) * per, 9, (b - a) * per); }
  for (let v = Math.ceil((value - h / 2 / per) / step) * step; v < value + h / 2 / per; v += step) {
    if (v < 0) continue;
    const a = h / 2 - (v - value) * per;
    g.fillStyle = 'rgba(255,244,220,.75)'; g.fillRect(side < 0 ? w - 20 : 9, a - 1, 11, 2);
    if (!(v % mark)) word(g, v, side < 0 ? w - 24 : 24, a, 19, 'rgba(255,244,220,.9)', { align: side < 0 ? 'right' : 'left', weight: 700 });
  }
  g.restore();
  const bw = side < 0 ? 104 : 122, bx = side < 0 ? x + w - bw : x;
  pill(g, bx, y - 27, bw, 54, 9, INK.night); g.strokeStyle = tint; g.lineWidth = 3; g.stroke();
  word(g, Math.round(value), bx + bw - 28, y + 3, 46, tint, { weight: 900, align: 'right' }); word(g, unit, bx + bw - 7, y + 13, 17, tint, { align: 'right' });
  pill(g, x + w / 2 - 38, y - h / 2 - 25, 76, 22, 5, 'rgba(18,22,58,.84)'); word(g, name, x + w / 2, y - h / 2 - 13, 18, INK.cream, { weight: 900 });
}
export function drawSpeed(g, x, y, s) {
  const { craft } = s, [a, b] = craft.spec.sow, slow = craft.kt < craft.spec.stallKt + 6 && !craft.onGround;
  tape(g, x, y, craft.kt, { step: 10, mark: 20, per: 2.5, side: -1, unit: 'KT', name: 'SPEED', tint: slow ? INK.red : craft.onSpeed ? INK.gold : INK.cream, bands: [[0, craft.spec.stallKt, INK.red], [a, b, INK.gold]] });
}
export function drawHeight(g, x, y, s) {
  const { craft } = s, ft = craft.pos.y * 3.28084, c = s.working, base = c && c.kind.rainR ? c.base * 3.28084 : null;
  tape(g, x, y, ft, { step: 50, mark: 100, per: 0.4, side: 1, unit: 'FT', name: 'ALTITUDE', tint: craft.above < 35 && !craft.onGround && !s.approach ? INK.red : INK.cream, bands: base ? [[base - 560, base - 50, INK.gold], [base, base + 900, '#aeb8e8']] : [] });
  const f = Math.round((craft.climb * 196.85) / 10) * 10;
  pill(g, x - 8, y + 130, 104, 42, 6, 'rgba(18,22,58,.8)');
  word(g, `${f > 0 ? '▲' : f < 0 ? '▼' : ''} ${Math.abs(f)} /MIN`, x + 44, y + 142, 17, f < -900 ? INK.red : INK.sky, { weight: 800 });
  word(g, `${Math.round(Math.max(0, craft.above) * 3.28084)} FT UP`, x + 44, y + 160, 17, INK.cream, { weight: 800 });
}
