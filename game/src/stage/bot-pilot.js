// Flies a whole sortie by itself, with the same controls a player has: proof that the season can be finished.
import { clamp, turnBetween } from '../core/numbers.js';
import { answer } from '../decisions/ask-the-pilot.js';
import { approach, holdCourse, orbit } from '../flight/autopilot-orbit-and-approach.js';
import { handsOff } from '../flight/pilot-controls.js';
import { runServices } from '../career/turnaround-service.js';
import { unit } from '../world/lie-of-the-land.js';
import { whereTo } from '../goals/goal-book.js';
import { lightFlare } from '../seeding/flare-racks.js';
import { coverOf } from '../seeding/rain-drift-forecast.js';
import { orbitOf, sowingHeight } from '../seeding/updraft-core-scoring.js';
import { pressOpen } from '../sortie/fly-the-sortie.js';

const sector = (p, x, z) => ((Math.atan2(x - p.x, -(z - p.z)) * 180) / Math.PI + 360) % 360;

export function newBot(s) {
  const out = handsOff(), plan = {};
  const safe = (h) => { const p = s.craft.pos, v = s.craft.vel; let top = 0; for (const t of [2, 4, 7, 10, 14, 19]) top = Math.max(top, s.land.height(p.x + v.x * t, p.z + v.z * t)); s.craft.safe = top + 85; return Math.max(h, top + 85); };
  const pick = (goal, where) => {
    const ok = s.sky.cells.filter((c) => ['growing', 'ready'].includes(c.phase));
    if (where?.cloud) return where.cloud;
    if (!where) return ok[0];
    const w = s.sky.wind, v = Math.hypot(w.x, w.z) || 1;
    return ok.filter((c) => c.kind.rainR).map((c) => { const dx = where.x - c.x, dz = where.z - c.z, along = (dx * w.x + dz * w.z) / v, off = Math.abs((dx * -w.z + dz * w.x) / v); return { c, cost: off * 2 + Math.abs(along - 500) + (along < -100 ? 4000 : 0) }; }).sort((a, b) => a.cost - b.cost)[0]?.c;
  };
  return {
    hands() {
      const { craft } = s;
      craft.flapsAsked = 0;
      if (s.decision && !s.pondering) answer(s, ['plea', 'front'].includes(s.decision.id) ? 2 : 1);
      if (craft.ice > 0.3 && craft.bootsLeft > 0 && craft.boots <= 0) { craft.boots = 4; craft.bootsLeft--; }
      const todo = s.reading?.[s.stage]?.goals.find((g) => !g.done && !g.standing), empty = craft.racks.salt + craft.racks.silver < 2;
      if (craft.onGround && s.t > 5 && s.atRest > 1.5 && todo?.goal.type !== 'land') { runServices(s, ['fuel', 'mend', 'load']); s.goingTo = null; plan.land = null; plan.up = true; }
      if (craft.onGround && (!todo || todo.goal.type !== 'land' || s.t < 3) && !(s.goingTo && !plan.up)) { out.throttle = 1; out.brake = false; out.roll = 0; out.yaw = 0; out.pitch = craft.kt > craft.spec.stallKt + 6 ? 0.45 : 0; craft.flapsAsked = 0.35; return out; }
      if (craft.above > 60) plan.up = false;
      if (todo?.goal.type === 'land' || s.goingTo || empty || craft.fuel < craft.spec.tank * 0.14) {
        const strip = s.goingTo ?? (todo?.goal.strip ? s.land.strips.find((t) => t.id === todo.goal.strip) : null) ?? (plan.strip ??= s.land.strips.slice().sort((a, b) => Math.hypot(a.x - craft.pos.x, a.z - craft.pos.z) - Math.hypot(b.x - craft.pos.x, b.z - craft.pos.z))[0]);
        if (empty && !s.goingTo) s.goingTo = strip;
        plan.land ??= {};
        safe(0);
        if (craft.dead) return this.glide(strip);
        return approach(craft, out, strip, plan.land);
      }
      plan.strip = null; plan.land = null;
      const where = todo && whereTo(todo.goal, s);
      if (where?.ring) {
        const aim = sector(craft.pos, where.x, where.z), wide = Math.abs(turnBetween(craft.heading, aim)) > 35 && Math.hypot(where.x - craft.pos.x, where.z - craft.pos.z) < 560;
        return holdCourse(craft, out, { heading: wide ? craft.heading : aim, height: safe(where.y), kt: 82 });
      }
      const cloud = pick(todo?.goal, where);
      if (!cloud) return orbit(craft, out, { x: 0, z: 0, r: 700, height: safe(330), kt: 78 });
      s.salt = cloud.kind.wants;
      if (cloud.phase === 'growing' && craft.racks[s.salt] === 0 && !s.flares.length) s.goingTo = s.land.strips[0];
      const [slow, fast] = craft.spec.sow, kt = (slow + fast) / 2;
      if (cloud.phase === 'growing' && s.working === cloud && s.sowing?.all > 0.6 && !s.flares.length && cloud.sown < 1) lightFlare(s);
      if (cloud.phase === 'ready' && s.working === cloud && s.forecast) {
        const f = s.forecast, share = where?.field ? coverOf(where.field, f.from, f.to, f.r) : where?.r ? coverOf(where, f.from, f.to, f.r) : 1;
        if (share > 0.8 || (plan.best ?? 0) > share + 0.04 || cloud.held > 70) { pressOpen(s); plan.best = 0; } else plan.best = Math.max(plan.best ?? 0, share);
      }
      return orbit(craft, out, { x: cloud.x, z: cloud.z, r: orbitOf(cloud), height: safe(sowingHeight(cloud, s.sky.groundHere)), kt, way: (plan.way ??= 1) });
    },
    glide(strip) { // no engine: keep best glide, stay near the strip, join a short final with height to burn
      const { craft } = s, [ux, uz] = unit(strip), along = (craft.pos.x - strip.x) * ux + (craft.pos.z - strip.z) * uz;
      if (craft.onGround) return approach(craft, out, strip, plan.land);
      const way = (plan.down ??= along < 0 ? 1 : -1), a = along * way, off = ((craft.pos.x - strip.x) * -uz + (craft.pos.z - strip.z) * ux) * way;
      const toGo = -strip.length / 2 + 90 - a, high = craft.pos.y - strip.up - 1.55, course = strip.num * 10 + (way < 0 ? 180 : 0), need = (d) => d * 0.125;
      let heading;
      const lined = toGo > 60 && Math.abs(off) < 60 + toGo * 0.25;
      if (!plan.short) {
        const out1 = Math.min(1100, Math.max(350, high * 5)), gx = strip.x + ux * way * (-strip.length / 2 - out1), gz = strip.z + uz * way * (-strip.length / 2 - out1), d = Math.hypot(craft.pos.x - gx, craft.pos.z - gz);
        if (d < 260 || (lined && toGo < high * 8)) plan.short = true;
        heading = sector(craft.pos, gx, gz);
      }
      if (plan.short) heading = course - clamp(off * 0.45, -60, 60);
      craft.flapsAsked = plan.short && high > need(toGo) * 0.95 ? 1 : 0;
      holdCourse(craft, out, { heading, height: craft.pos.y, kt: 70, most: high < 40 ? 20 : 36 });
      const want = craft.spec.refKt + (high > need(toGo) * 1.5 && plan.short ? 16 : 5);
      out.pitch = clamp((craft.kt - want) * 0.05 - (craft.angle - 0.06) * 1.5, -0.5, 0.5);
      if (high < 11) { out.pitch = clamp((-0.25 - high * 0.25 - craft.climb) * 0.5, -0.2, 0.95); out.roll = clamp(-craft.bankDeg * 0.05, -0.5, 0.5); }
      return out;
    },
  };
}
