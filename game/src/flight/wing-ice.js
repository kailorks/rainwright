// Ice gathers in cold cloud, steals lift, and only warm air or boots will shift it.
import { clamp } from '../core/numbers.js';

export function gatherIce(craft, inColdCloud, dt) {
  const gain = inColdCloud ? 0.034 * craft.spec.ice : craft.pos.y < 420 ? -0.03 : -0.004;
  const before = craft.ice;
  craft.ice = clamp(craft.ice + (gain - (craft.boots > 0 ? 0.16 : 0)) * dt);
  craft.boots = Math.max(0, craft.boots - dt);
  if (before < 0.35 && craft.ice >= 0.35) craft.news.tell('ice');
}
export const liftUnderIce = (ice) => 1 - ice * 0.42;
