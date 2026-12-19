// Wing arithmetic: how much the air holds you up and how much it holds you back.
import { clamp } from '../core/numbers.js';

export const AIR = 1.1, SLOPE = 5, STALL_AT = 0.27;

export function liftAt(angle, flaps) {
  const base = 0.32 + flaps * 0.45;
  if (angle > STALL_AT) return Math.max(0.55, base + SLOPE * STALL_AT - (angle - STALL_AT) * 7);
  return Math.max(-0.8, base + SLOPE * angle);
}
export const dragAt = (lift, flaps, craft) => craft.spec.drag + craft.ice * 0.035 + flaps * 0.045 + 0.052 * lift * lift + craft.burning * 0.002;

// the angle that carries the weight in this bank at this speed: the trim wheel turns itself
export function trimmedAngle(weight, push, flaps, bank, liftShare) {
  const load = 1 / Math.max(0.6, Math.cos(clamp(Math.abs(bank), 0, 0.95)));
  return clamp((weight * load) / Math.max(400, push * liftShare) / SLOPE - (0.32 + flaps * 0.45) / SLOPE, -0.06, STALL_AT - 0.03);
}
