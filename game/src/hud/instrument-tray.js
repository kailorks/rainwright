// The tray along the bottom of the chase view: racks, six lit dials, fuel, damage, throttle and the drift map.
import { minutesLeft } from '../flight/fuel-burn-and-range.js';
import { airspeed, altimeter, attitude, climbRate, engineHeat, turnCoordinator } from './dial-faces.js';
import { FEATS } from '../career/feats.js';
import { REFITS } from '../career/refits.js';
import { SEASON, STAGES } from '../sorties/season.js';
import { drawDamage } from './damage-plan.js';
import { drawMap, drawWind } from './drift-map.js';
import { drawRacks } from './flare-rack-view.js';
import { INK, pill, word } from './ink.js';

export const TRAY = 158;
export function drawTray(g, w, h, s, t) {
  const top = h - TRAY, { craft } = s, mid = w / 2, r = 50, x0 = mid - 318;
  const back = g.createLinearGradient(0, top, 0, h); back.addColorStop(0, '#2a2f63'); back.addColorStop(0.12, '#1d2250'); back.addColorStop(1, '#10143a');
  g.fillStyle = back; g.beginPath(); g.roundRect(8, top, w - 16, TRAY + 20, 18); g.fill(); g.strokeStyle = '#d9a441'; g.lineWidth = 2.5; g.stroke();
  strip(g, mid - 22, top - 25);
  drawRacks(g, 24, top + 12, s);
  [airspeed, attitude, altimeter, turnCoordinator, climbRate, engineHeat].forEach((dial, i) => {
    const x = x0 + i * 106, glow = g.createRadialGradient(x, top + 60, r * 0.7, x, top + 60, r * 1.35); glow.addColorStop(0, 'rgba(255,190,90,.5)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = glow; g.fillRect(x - 68, top + 2, 136, 120); dial(g, x, top + 60, r, craft);
  });
  lamps(g, x0 - 50, top + 122, s, t);
  throttle(g, x0 + 5 * 106 + 66, top + 12, craft);
  const fx = x0 + 5 * 106 + 110;
  fuel(g, fx, top + 12, craft, t);
  drawDamage(g, fx + 96, top + 44, s, 1.02);
  drawMap(g, w - 100, top + 42, 88, s);
  pill(g, w - 312, top - 46, 112, 40, 8, 'rgba(18,22,58,.8)'); drawWind(g, w - 298, top - 26, s);
}
const STRIP = `YOU DON'T CARRY THE MAIL, YOU CARRY THE RAIN   ·   ${SEASON.length} SORTIES   ·   ${STAGES} LEGS   ·   3 AIRCRAFT   ·   5 CLOUDS   ·   ${REFITS.length} REFITS   ·   ${FEATS.length} FEATS`;
function strip(g, x, y) { pill(g, x - 292, y, 584, 24, 6, 'rgba(18,22,58,.84)'); word(g, STRIP, x, y + 13, 16.5, INK.gold, { weight: 800 }); }
function lamps(g, x, y, s, t) {
  const c = s.craft, list = [['STALL', c.buffet > 0.4 || c.stalled, INK.red], ['HOT', c.heat > 205, INK.red], ['ICE', c.ice > 0.2, INK.sky], ['LOW FUEL', minutesLeft(c) < 2.6, INK.red], [`FLAPS ${Math.round(c.flaps * 30)}°`, c.flaps > 0.05, c.jam ? INK.red : INK.leaf], ['BRAKE', c.braking, INK.gold], ['ON SPEED', c.onSpeed, INK.gold], [c.pos.y > 1 && s.sowing?.inReach ? 'UPDRAFT' : 'UPDRAFT', s.sowing?.inReach, INK.leaf]];
  let at = x;
  for (const [name, on, color] of list) { const w = name.length * 7.4 + 20, lit = on && (color !== INK.red || t % 0.7 < 0.5); pill(g, at, y, w, 24, 5, lit ? color : 'rgba(255,255,255,.08)'); word(g, name, at + w / 2, y + 13, 17, lit ? INK.deep : INK.dim, { weight: 900 }); at += w + 5; }
}
function throttle(g, x, y, craft) {
  pill(g, x, y, 24, 104, 7, 'rgba(255,255,255,.1)'); const h = craft.throttle * 92; pill(g, x + 4, y + 100 - h, 16, h, 4, craft.throttle > 0.92 ? '#ff9a3c' : INK.gold); pill(g, x - 5, y + 93 - h, 34, 11, 4, INK.cream);
  word(g, `${Math.round(craft.throttle * 100)}%`, x + 12, y + 116, 20); word(g, 'THR', x + 12, y + 133, 15, INK.dim);
}
function fuel(g, x, y, craft, t) {
  const share = craft.fuel / craft.spec.tank, low = share < 0.2, c = low ? (t % 0.8 < 0.55 ? INK.red : '#8a2a2a') : INK.leaf;
  pill(g, x, y, 34, 88, 6, 'rgba(255,255,255,.1)'); for (let i = 0; i < 8; i++) if (share > i / 8 + 0.005) pill(g, x + 4, y + 77 - i * 10.4, 26, 8, 2, c);
  word(g, `${Math.round(share * 100)}%`, x + 17, y + 103, 24, low ? INK.red : INK.cream); word(g, `${minutesLeft(craft).toFixed(1)} MIN`, x + 17, y + 122, 17, low ? INK.red : INK.dim);
}
