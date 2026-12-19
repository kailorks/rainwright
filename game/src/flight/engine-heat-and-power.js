// Full throttle buys speed with heat; a hot engine loses power, then oil, then patience.
import { clamp, toward } from '../core/numbers.js';

export function runEngine(craft, dt) {
  const { spec, parts } = craft, dry = craft.fuel <= 0 || craft.dead;
  const asked = dry ? 0 : craft.throttle;
  craft.rpm = toward(craft.rpm, dry ? Math.min(0.28, craft.kt / 260) : 0.26 + asked * 0.74, dt * 0.6);
  const airflow = clamp(craft.kt / 85, 0.35, 1.25);
  const settle = 84 + (asked ** 2 * 112 * spec.cool) / Math.sqrt(airflow) + (1 - parts.engine) * 45;
  craft.heat += (settle - craft.heat) * dt * 0.05;
  if (craft.heat > 225) parts.engine = Math.max(0.15, parts.engine - dt * 0.012 * ((craft.heat - 225) / 12));
  const worth = (0.35 + 0.65 * parts.engine) * (craft.heat > 225 ? 0.86 : 1);
  return dry ? 0 : (spec.power * asked * worth * 0.82) / Math.max(craft.v, 24);
}
