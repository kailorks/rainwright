// The panel you see from the seat: walnut, brass, eight lit dials and the flare switches.
import { clock } from '../core/numbers.js';
import { minutesLeft } from '../flight/fuel-burn-and-range.js';
import { airspeed, altimeter, attitude, climbRate, compass, engineHeat, fuelGauge, turnCoordinator } from './dial-faces.js';
import { drawDamage } from './damage-plan.js';
import { drawMap } from './drift-map.js';
import { drawRacks } from './flare-rack-view.js';
import { INK, pill, word } from './ink.js';

export const PANEL = [1640, 640];
let wood = null;
function walnut() {
  if (wood) return wood;
  wood = document.createElement('canvas'); [wood.width, wood.height] = PANEL;
  const g = wood.getContext('2d'); g.fillStyle = '#6a3d28'; g.fillRect(0, 0, ...PANEL);
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${i % 2 ? '30,12,8' : '160,100,60'},${0.05 + (i % 7) * 0.018})`; g.lineWidth = 1 + (i % 4); g.beginPath(); const y = i * 2.6; g.moveTo(0, y); g.bezierCurveTo(500, y + Math.sin(i) * 22, 1100, y - Math.cos(i * 1.7) * 24, 1640, y + Math.sin(i * 0.6) * 14); g.stroke(); }
  const v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, 'rgba(10,6,24,.5)'); v.addColorStop(0.14, 'rgba(10,6,24,0)'); v.addColorStop(1, 'rgba(10,6,24,.4)'); g.fillStyle = v; g.fillRect(0, 0, ...PANEL);
  return wood;
}
export function drawCockpitPanel(g, s, t) {
  const c = s.craft, box = (x, y, w, h, r = 18) => { pill(g, x, y, w, h, r, 'rgba(14,16,44,.92)'); g.strokeStyle = '#d9a441'; g.lineWidth = 4; g.stroke(); };
  g.drawImage(walnut(), 0, 0);
  const lit = (dial, x, y, r) => { const k = g.createRadialGradient(x, y, r * 0.7, x, y, r * 1.5); k.addColorStop(0, 'rgba(255,190,90,.55)'); k.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = k; g.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); dial(g, x, y, r, c); };
  for (const [dial, x, y] of [[airspeed, 500, 130], [attitude, 745, 130], [altimeter, 990, 130], [turnCoordinator, 500, 378], [compass, 745, 378], [climbRate, 990, 378]]) lit(dial, x, y, 112);
  lit(engineHeat, 1200, 108, 86); lit(fuelGauge, 1200, 300, 86);
  box(60, 34, 330, 272); drawRacks(g, 82, 58, s, 1.4);
  box(60, 326, 330, 150); drawDamage(g, 140, 384, s, 1.15); word(g, minutesLeft(c).toFixed(1), 300, 376, 64, minutesLeft(c) < 2.6 ? INK.red : INK.cream); word(g, 'MIN OF FUEL', 300, 426, 26, INK.dim);
  drawMap(g, 1452, 176, 140, s);
  box(1326, 346, 252, 64, 12); word(g, clock(s.front && !s.front.here ? s.front.left : s.t), 1452, 380, 48, s.front ? INK.red : INK.gold);
  [['STALL', c.buffet > 0.4, INK.red], ['HOT', c.heat > 205, INK.red], ['ICE', c.ice > 0.2, INK.sky], ['FLARE', s.flares.length > 0, INK.gold]].forEach(([n, on, k], i) => { const now = on && t % 0.7 < 0.5; pill(g, 1112 + i * 118, 428, 108, 44, 8, now ? k : 'rgba(14,16,44,.85)'); word(g, n, 1166 + i * 118, 452, 30, now ? INK.deep : INK.dim, { weight: 900 }); });
  word(g, c.spec.name.toUpperCase(), 1335, 500, 26, '#e7bd78');
}
