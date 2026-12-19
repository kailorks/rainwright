// How well a flare is being flown into the updraft: distance from the core, height under the base, speed and bank.
import { clamp } from '../core/numbers.js';

const soft = (v, lo, hi, give) => (v < lo ? Math.exp(-(((lo - v) / give) ** 2)) : v > hi ? Math.exp(-(((v - hi) / give) ** 2)) : 1);
export const orbitOf = (cloud) => cloud.r * 0.92;
export const sowingHeight = (cloud, ground = 0) => (cloud.kind.id === 'fog' ? ground + 95 : cloud.base - 85);

export function scoreSowing(craft, cloud, salt) {
  const d = Math.hypot(craft.pos.x - cloud.x, craft.pos.z - cloud.z), fog = cloud.kind.id === 'fog';
  const under = fog ? craft.pos.y - craft.groundHere : cloud.base - craft.pos.y;
  const ring = fog ? soft(d, 0, cloud.r * 0.9, 120) : soft(d, orbitOf(cloud) - 75, orbitOf(cloud) + 75, 110);
  const height = fog ? soft(under, 35, 170, 60) : soft(under, 15, 170, 70);
  const [slow, fast] = craft.spec.sow, [flat, steep] = craft.spec.bank, bank = Math.abs(craft.bankDeg);
  const speed = soft(craft.kt, slow, fast, 9), lean = fog ? 1 : soft(bank, flat, steep, 12);
  const right = salt === cloud.kind.wants ? 1 : 0.25;
  const inReach = ring > 0.12 && height > 0.12;
  return { inReach, ring, height, speed, lean, right, all: inReach ? clamp(ring * height * (0.25 + 0.75 * speed) * (0.35 + 0.65 * lean) * right) : 0, d };
}
