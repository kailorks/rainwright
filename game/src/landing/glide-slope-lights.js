// The four lamps beside the runway: white too high, red too low, two of each just right.
import { stripFrame, unit } from '../world/lie-of-the-land.js';

export const SLOPE = 5; // degrees

export function approachOn(craft, strip) {
  const [along, across] = stripFrame(strip, craft.pos.x, craft.pos.z), [ux, uz] = unit(strip), way = craft.vel.x * ux + craft.vel.z * uz >= 0 ? 1 : -1;
  const out = -(along * way) - strip.length / 2 + 70, high = craft.pos.y - strip.up - 1.5;
  const angle = out > 10 ? (Math.atan2(high, out) * 180) / Math.PI : 0;
  const whites = angle > SLOPE + 1.1 ? 4 : angle > SLOPE + 0.4 ? 3 : angle > SLOPE - 0.4 ? 2 : angle > SLOPE - 1.1 ? 1 : 0;
  const course = (strip.num * 10 + (way < 0 ? 180 : 0)) % 360, number = String((way < 0 ? ((strip.num + 17) % 36) + 1 : strip.num)).padStart(2, '0');
  return { out, high, angle, whites, across: across * way, way, course, number, lined: out > 0 && out < 3200 && Math.abs(across) < 140 + out * 0.3 && Math.cos(((craft.heading - course) * Math.PI) / 180) > 0.75 };
}
