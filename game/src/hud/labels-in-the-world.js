// Names and distances pinned to the things themselves: the ring, the field, the cloud, the runway.
import { Vector3 } from '../../vendor/three.module.min.js';
import { whereTo } from '../goals/goal-book.js';
import { gateAt } from '../seeding/sowing-gates.js';
import { INK, pill, word } from './ink.js';

const v = new Vector3(), say = (m) => (m > 950 ? `${(m / 1000).toFixed(1)} KM` : `${Math.round(m / 10) * 10} M`);

export function drawLabels(g, w, h, s, camera, inside) {
  const taken = [], { pos } = s.craft, far = (x, y, z) => Math.hypot(x - pos.x, y - pos.y, z - pos.z);
  const pin = (x, y, z, title, sub, color, must = false) => {
    v.set(x, y, z).project(camera);
    const back = v.z > 1, off = back || Math.abs(v.x) > 0.9 || Math.abs(v.y) > 0.92;
    if (off && !must) return;
    let a = (v.x * 0.5 + 0.5) * w, b = (0.5 - v.y * 0.5) * h;
    if (off) { const right = (back ? -v.x : v.x) > 0; a = right ? w - 540 : 506; b = 320; arrow(g, right ? w - 452 : 418, b - 20, right, color); }
    g.font = '900 22px "Sofia Extra Condensed"';
    const wide = Math.max(g.measureText(title).width, sub ? g.measureText(sub).width * 0.86 : 0) + 24, tall = sub ? 44 : 28;
    a = Math.max(412 + wide / 2, Math.min(w - 446 - wide / 2, a)); b = Math.max(128, Math.min(inside ? h * 0.4 : h - 230, b - tall - (off ? 0 : 14)));
    for (const q of taken) if (Math.abs(q[0] - a) < (q[2] + wide) / 2 && Math.abs(q[1] - b) < 48) b = q[1] - 50;
    if (b < 104) return;
    taken.push([a, b, wide]);
    pill(g, a - wide / 2, b, wide, tall, 6, 'rgba(18,22,58,.9)'); g.fillStyle = color; g.fillRect(a - wide / 2, b, 5, tall);
    if (!off) { g.beginPath(); g.moveTo(a - 6, b + tall); g.lineTo(a + 6, b + tall); g.lineTo(a, b + tall + 9); g.fillStyle = 'rgba(18,22,58,.9)'; g.fill(); }
    word(g, title, a + 2, b + 15, 22, color, { weight: 900 });
    if (sub) word(g, sub, a + 2, b + 33, 18, INK.cream, { weight: 700 });
  };
  const c = s.working, sowing = c && ['growing', 'ready'].includes(c.phase) && !s.goingTo, job = s.reading?.[s.stage]?.goals.find((q) => !q.done && !q.standing)?.goal.type;
  if (sowing && job !== 'land' && job !== 'rings' && job !== 'takeoff') {
    if (c.kind.rainR && c.gateNext !== undefined && far(c.x, pos.y, c.z) < 1100) { const [x, y, z] = gateAt(c, c.gateNext); pin(x, y + 34, z, 'SOWING RING', say(far(x, y, z)), INK.gold); }
    else pin(c.x, c.base - 30, c.z, c.kind.name.toUpperCase(), say(far(c.x, c.base, c.z)), INK.gold, true);
  }
  for (const q of s.reading?.[s.stage]?.goals ?? []) {
    if (q.done && !q.standing) continue;
    const at = whereTo(q.goal, s);
    if (!at || at.cloud) continue;
    const d = say(far(at.x, at.y, at.z));
    pin(at.x, at.y + (at.ring ? 36 : at.strip ? 14 : 30), at.z, at.label.toUpperCase(), at.ring || at.strip ? d : `${q.now.toUpperCase()} · ${d}`, at.dry ? '#ff8fae' : at.ring ? INK.gold : at.strip ? INK.sky : '#9be37a', at.ring || Boolean(at.strip && !s.goingTo));
  }
  if (s.goingTo) pin(s.goingTo.x, s.goingTo.up + 16, s.goingTo.z, `RUNWAY · ${s.goingTo.name.toUpperCase()}`, say(far(s.goingTo.x, s.goingTo.up, s.goingTo.z)), INK.sky, true);
  else if (s.approach && job !== 'land') pin(s.approach.strip.x, s.approach.strip.up + 16, s.approach.strip.z, `RUNWAY ${s.approach.number}`, say(s.approach.out), INK.sky);
}
function arrow(g, x, y, right, color) { g.fillStyle = color; g.beginPath(); g.moveTo(x + (right ? 16 : -16), y); g.lineTo(x, y - 16); g.lineTo(x, y + 16); g.fill(); }
