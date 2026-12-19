// Round instruments drawn once, lit from inside, with needles that swing: the tray and the cockpit share them.
import { INK, word } from './ink.js';

const faces = new Map(), TAU = Math.PI * 2, rad = (d) => ((d - 90) * Math.PI) / 180;

function plate(key, r, paint) {
  const id = `${key}-${r}`;
  if (!faces.has(id)) {
    const c = document.createElement('canvas'), s = (c.width = c.height = Math.ceil(r * 2 + 16)), g = c.getContext('2d');
    g.translate(s / 2, s / 2);
    const rim = g.createLinearGradient(0, -r, 0, r); rim.addColorStop(0, '#fff3cf'); rim.addColorStop(0.35, '#d9a441'); rim.addColorStop(1, '#6b4522');
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = rim; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.fill(); g.shadowColor = 'transparent';
    const face = g.createRadialGradient(0, r * 0.25, r * 0.1, 0, 0, r * 0.92); face.addColorStop(0, '#fffaf0'); face.addColorStop(0.7, '#fff0cd'); face.addColorStop(1, '#f0cf93');
    g.beginPath(); g.arc(0, 0, r * 0.9, 0, TAU); g.fillStyle = face; g.fill();
    paint(g, r);
    faces.set(id, c);
  }
  return faces.get(id);
}
const tick = (g, r, deg, a, b, w, color = INK.night) => { const t = rad(deg); g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(Math.cos(t) * r * a, Math.sin(t) * r * a); g.lineTo(Math.cos(t) * r * b, Math.sin(t) * r * b); g.stroke(); };
const arc = (g, r, from, to, color, w = 0.075, at = 0.83) => { g.beginPath(); g.arc(0, 0, r * at, rad(from), rad(to)); g.strokeStyle = color; g.lineWidth = r * w; g.stroke(); };
const mark = (g, r, deg, text, size, at = 0.6) => { const t = rad(deg); word(g, text, Math.cos(t) * r * at, Math.sin(t) * r * at, r * size, INK.night, { weight: 800 }); };
function needle(g, r, deg, long, wide, color = '#d92b1f', tail = 0.2) {
  g.save(); g.rotate((deg * Math.PI) / 180); g.shadowColor = 'rgba(30,10,0,.45)'; g.shadowBlur = 3; g.shadowOffsetY = 2;
  g.beginPath(); g.moveTo(-r * wide, r * tail); g.lineTo(0, -r * long); g.lineTo(r * wide, r * tail); g.closePath(); g.fillStyle = color; g.fill(); g.restore();
  g.beginPath(); g.arc(0, 0, r * 0.1, 0, TAU); g.fillStyle = INK.night; g.fill();
}
const glassOver = (g, r) => { g.save(); g.beginPath(); g.arc(0, 0, r * 0.9, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-r * 0.2, -r * 0.75, r * 0.95, r * 0.5, -0.3, 0, TAU); g.fill(); g.restore(); };
const put = (g, x, y, r, key, paint, live) => { const p = plate(key, r, paint); g.save(); g.drawImage(p, x - p.width / 2, y - p.height / 2); g.translate(x, y); live(g); glassOver(g, r); g.restore(); };
const BROWN = '#7a5a35';

const KTS = (k) => 25 + (Math.max(20, Math.min(160, k)) - 20) * 2.3;
export function airspeed(g, x, y, r, craft) {
  const [a, b] = craft.spec.sow, stall = craft.spec.stallKt;
  put(g, x, y, r, `kt${a}${b}`, (p) => {
    arc(p, r, KTS(stall), KTS(stall + 8), INK.red); arc(p, r, KTS(a), KTS(b), INK.rain, 0.12); arc(p, r, KTS(130), KTS(158), INK.red);
    for (let k = 20; k <= 160; k += 10) { tick(p, r, KTS(k), 0.88, k % 20 ? 0.77 : 0.71, k % 20 ? 1.4 : 2.6); if (!(k % 40)) mark(p, r, KTS(k), k, 0.27, 0.53); }
    word(p, 'KNOTS', 0, r * 0.42, r * 0.17, BROWN);
  }, (p) => needle(p, r, KTS(craft.kt), 0.76, 0.055));
}
export function altimeter(g, x, y, r, craft) {
  const ft = craft.pos.y * 3.28084;
  put(g, x, y, r, 'alt', (p) => {
    for (let i = 0; i < 50; i++) tick(p, r, i * 7.2, 0.88, i % 5 ? 0.8 : 0.72, i % 5 ? 1.2 : 2.6);
    for (let i = 0; i < 10; i++) mark(p, r, i * 36, i, 0.27, 0.57);
    word(p, 'ALT x100', 0, r * 0.27, r * 0.15, BROWN);
  }, (p) => { needle(p, r, (ft / 10000) * 360, 0.44, 0.1, INK.night, 0.1); needle(p, r, ((ft % 1000) / 1000) * 360, 0.78, 0.05); });
}
export function climbRate(g, x, y, r, craft) {
  const f = Math.max(-1500, Math.min(1500, craft.climb * 196.85));
  put(g, x, y, r, 'vs', (p) => {
    for (let v = -15; v <= 15; v++) tick(p, r, 270 + v * 10, 0.88, v % 5 ? 0.8 : 0.7, v % 5 ? 1.3 : 2.6);
    for (const v of [5, 10, 15]) { mark(p, r, 270 + v * 10, v, 0.24, 0.53); mark(p, r, 270 - v * 10, v, 0.24, 0.53); }
    word(p, 'CLIMB', r * 0.28, 0, r * 0.17, BROWN);
  }, (p) => needle(p, r, 270 + f / 10, 0.76, 0.055));
}
export function engineHeat(g, x, y, r, craft) {
  const at = (c) => 225 + ((Math.max(60, Math.min(260, c)) - 60) / 200) * 270;
  put(g, x, y, r, 'heat', (p) => {
    arc(p, r, at(110), at(200), INK.leaf); arc(p, r, at(200), at(225), INK.gold); arc(p, r, at(225), at(260), INK.red);
    for (let c = 60; c <= 260; c += 20) { tick(p, r, at(c), 0.88, 0.74, 2); if ([60, 140, 220].includes(c)) mark(p, r, at(c), c, 0.22, 0.5); }
    word(p, 'ENGINE °C', 0, r * 0.48, r * 0.16, BROWN);
  }, (p) => needle(p, r, at(craft.heat), 0.74, 0.055));
}
export function turnCoordinator(g, x, y, r, craft) {
  const [flat, steep] = craft.spec.bank;
  put(g, x, y, r, `turn${flat}${steep}`, (p) => {
    arc(p, r, flat * 1.5, steep * 1.5, INK.rain, 0.12); arc(p, r, -steep * 1.5, -flat * 1.5, INK.rain, 0.12);
    for (const d of [-60, -45, -30, -15, 0, 15, 30, 45, 60]) tick(p, r, d * 1.5, 0.88, 0.72, d % 30 ? 1.5 : 2.6);
    word(p, 'BANK', 0, -r * 0.42, r * 0.17, BROWN);
    p.beginPath(); p.roundRect(-r * 0.5, r * 0.42, r, r * 0.23, r * 0.11); p.fillStyle = INK.night; p.fill();
    for (const k of [-1, 1]) { p.fillStyle = INK.cream; p.fillRect(k * r * 0.15 - 1, r * 0.42, 2, r * 0.23); }
  }, (p) => {
    needle(p, r, Math.max(-70, Math.min(70, craft.bankDeg)) * 1.5, 0.78, 0.05, INK.night, 0);
    p.beginPath(); p.arc(Math.max(-0.36, Math.min(0.36, craft.slipDeg * 0.05)) * r, r * 0.535, r * 0.095, 0, TAU); p.fillStyle = Math.abs(craft.slipDeg) < 3.5 ? INK.gold : INK.red; p.fill();
    p.save(); p.rotate((craft.bankDeg * Math.PI) / 180); p.strokeStyle = '#d92b1f'; p.lineWidth = r * 0.075; p.beginPath(); p.moveTo(-r * 0.5, 0); p.lineTo(r * 0.5, 0); p.moveTo(0, 0); p.lineTo(0, -r * 0.2); p.stroke(); p.restore();
  });
}
export function attitude(g, x, y, r, craft) {
  put(g, x, y, r, 'att', () => {}, (p) => {
    p.save(); p.beginPath(); p.arc(0, 0, r * 0.88, 0, TAU); p.clip(); p.rotate((-craft.bankDeg * Math.PI) / 180);
    const d = Math.max(-28, Math.min(28, craft.pitchDeg)) * r * 0.026;
    p.fillStyle = '#4f9fe8'; p.fillRect(-r * 2, -r * 3, r * 4, r * 3 + d); p.fillStyle = '#b8743a'; p.fillRect(-r * 2, d, r * 4, r * 3); p.fillStyle = '#fff'; p.fillRect(-r * 2, d - 1.5, r * 4, 3);
    for (const k of [-20, -10, 10, 20]) p.fillRect(-r * 0.22, d - k * r * 0.026 - 1, r * 0.44, 2);
    p.restore();
    p.strokeStyle = INK.gold; p.lineWidth = r * 0.08; p.beginPath(); p.moveTo(-r * 0.6, 0); p.lineTo(-r * 0.2, 0); p.lineTo(-r * 0.1, r * 0.12); p.moveTo(r * 0.6, 0); p.lineTo(r * 0.2, 0); p.lineTo(r * 0.1, r * 0.12); p.stroke();
    p.beginPath(); p.arc(0, 0, r * 0.05, 0, TAU); p.fillStyle = INK.gold; p.fill();
  });
}
export function compass(g, x, y, r, craft) {
  put(g, x, y, r, 'hdg', () => {}, (p) => {
    p.save(); p.rotate((-craft.heading * Math.PI) / 180);
    for (let d = 0; d < 360; d += 10) tick(p, r, d, 0.87, d % 30 ? 0.79 : 0.72, d % 30 ? 1.2 : 2.4);
    for (let d = 0; d < 360; d += 30) { p.save(); p.rotate((d * Math.PI) / 180); word(p, d % 90 ? d / 10 : 'NESW'[d / 90], 0, -r * 0.57, r * (d % 90 ? 0.2 : 0.28), d % 90 ? INK.night : '#d92b1f'); p.restore(); }
    p.restore();
    p.fillStyle = INK.night; p.beginPath();
    [[0, -0.34], [0.06, -0.05], [0.32, 0.1], [0.06, 0.1], [0.04, 0.28], [0.13, 0.35], [-0.13, 0.35], [-0.04, 0.28], [-0.06, 0.1], [-0.32, 0.1], [-0.06, -0.05]].forEach(([a, b]) => p.lineTo(a * r, b * r));
    p.fill();
  });
}
export function fuelGauge(g, x, y, r, craft) {
  const share = craft.fuel / craft.spec.tank, at = (v) => -110 + v * 220;
  put(g, x, y, r, 'fuel', (p) => {
    arc(p, r, at(0), at(0.16), INK.red, 0.12); arc(p, r, at(0.16), at(1), INK.leaf, 0.06);
    for (let i = 0; i <= 8; i++) tick(p, r, at(i / 8), 0.88, i % 4 ? 0.78 : 0.7, 2);
    mark(p, r, at(0), 'E', 0.28, 0.54); mark(p, r, at(1), 'F', 0.28, 0.54); word(p, 'FUEL', 0, r * 0.45, r * 0.18, BROWN);
  }, (p) => needle(p, r, at(share), 0.74, 0.055));
}
