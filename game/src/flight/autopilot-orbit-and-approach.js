// The bureau's autopilot: flies a heading and a height, orbits a cloud, and flies an approach. It runs the title
// screen, the level-hold key and the bot that proves every sortie can be finished.
import { clamp, KT, turnBetween } from '../core/numbers.js';
import { unit } from '../world/lie-of-the-land.js';

const bearing = (craft, x, z) => ((Math.atan2(x - craft.pos.x, -(z - craft.pos.z)) * 180) / Math.PI + 360) % 360;

export function holdCourse(craft, out, { heading, height, kt, most = 32 }) {
  const bank = clamp(turnBetween(craft.heading, heading) * 1.3, -most, most);
  return holdBank(craft, out, { bank, height, kt });
}

export function holdBank(craft, out, { bank, height, kt }) {
  out.roll = clamp((bank - craft.bankDeg) * 0.045 + craft.spin.z * 0.25, -1, 1);
  const climb = clamp((height - craft.pos.y) * 0.14, -5.5, clamp((craft.kt - craft.spec.stallKt * 1.28) * 0.28, -2, 5));
  out.pitch = clamp((climb - craft.climb) * 0.16, -0.6, 0.75);
  out.throttle = clamp((kt - craft.kt) * 0.09 + (climb - craft.climb) * 0.03 - (craft.throttle - 0.5) * 0.1, -1, 1);
  out.yaw = 0;
  out.brake = false;
  return out;
}

export function orbit(craft, out, { x, z, r, height, kt, way = 1, drift = { x: 0, z: 0 } }) {
  const d = Math.hypot(craft.pos.x - x, craft.pos.z - z), out0 = bearing(craft, x, z) + 180;
  if (d > r * 2.2) return holdCourse(craft, out, { heading: bearing(craft, x + Math.cos((out0 * Math.PI) / 180) * r * 0.8 * way, z + Math.sin((out0 * Math.PI) / 180) * r * 0.8 * way), height, kt });
  const tangent = out0 + 90 * way, want = tangent + clamp((d - r) * 0.28, -55, 55) * way;
  const lean = Math.atan(((kt / KT) ** 2) / (9.81 * r)) * 57.3 * way;
  const bank = clamp(lean + turnBetween(craft.heading, want) * 1.1, -44, 44);
  return holdBank(craft, out, { bank, height, kt });
}

// pattern: line up two kilometres out on whichever end is nearer, then ride the slope down and flare
export function approach(craft, out, strip, plan) {
  const [ux, uz] = unit(strip), dx = craft.pos.x - strip.x, dz = craft.pos.z - strip.z, along = dx * ux + dz * uz;
  plan.way ??= along < 0 ? 1 : -1;
  const a = along * plan.way, off = (dx * -uz + dz * ux) * plan.way, course = (strip.num * 10 + (plan.way < 0 ? 180 : 0)) % 360;
  const aim = -strip.length / 2 + 70, toGo = aim - a, ref = craft.spec.refKt + craft.ice * 12;
  craft.flapsAsked = toGo < 1500 && toGo > -50 ? 1 : craft.onGround ? 0.5 : 0.3;
  if (craft.onGround) { out.throttle = -1; out.brake = true; out.pitch = 0.1; out.roll = clamp(turnBetween(craft.heading, course) * 0.05 - off * 0.02, -0.6, 0.6); return out; }
  if (!plan.final) {
    const gx = strip.x + (ux * (aim - 2000)) * plan.way, gz = strip.z + (uz * (aim - 2000)) * plan.way, d = Math.hypot(craft.pos.x - gx, craft.pos.z - gz);
    if (d < 320 || (toGo > 900 && toGo < 2600 && Math.abs(off) < 260 && Math.abs(turnBetween(craft.heading, course)) < 60)) plan.final = true;
    return holdCourse(craft, out, { heading: bearing(craft, gx, gz), height: Math.max(strip.up + 190, (craft.safe ?? 0)), kt: ref + 18 });
  }
  if (toGo < -strip.length * 0.75 || (toGo > 250 && toGo < 800 && Math.abs(off) > 130)) { plan.final = false; plan.way = -plan.way; return out; }
  const slope = strip.up + 1.55 + Math.max(0, toGo) * 0.088, heading = course - clamp(off * 0.5, -55, 55) ;
  const vxz = Math.hypot(craft.vel.x, craft.vel.z), track = (Math.atan2(craft.vel.x, -craft.vel.z) * 180) / Math.PI, crab = vxz > 5 ? turnBetween(track, craft.heading) : 0;
  holdCourse(craft, out, { heading: heading + clamp(crab, -20, 20) * (toGo > 60 ? 1 : 0.6), height: slope, kt: ref, most: toGo < 300 ? 14 : 28 });
  if (toGo < 900) { const sink = -vxz * 0.088 + (slope - craft.pos.y) * 0.25; out.pitch = clamp((clamp(sink, -6, 1) - craft.climb) * 0.22, -0.5, 0.8); }
  const high = craft.pos.y - strip.up - 1.55;
  if (high < 9 && toGo < 260) { out.throttle = -1; out.pitch = clamp((-0.25 - high * 0.22 - craft.climb) * 0.5, -0.2, 0.9); out.roll = clamp(-craft.bankDeg * 0.05 + turnBetween(craft.heading, course) * 0.01, -0.5, 0.5); }
  return out;
}
