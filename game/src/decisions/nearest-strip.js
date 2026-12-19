// The strip you could reach soonest, and whether the tanks agree.
import { metresLeft } from '../flight/fuel-burn-and-range.js';

export function nearestStrip(s, notThis) {
  const { craft, land } = s;
  const list = land.strips.filter((t) => t.id !== notThis).map((strip) => ({ strip, far: Math.hypot(strip.x - craft.pos.x, strip.z - craft.pos.z) + Math.max(0, strip.up - craft.pos.y + 60) * 9 })).sort((a, b) => a.far - b.far);
  return { ...list[0], inReach: metresLeft(craft) > list[0].far * 1.3 };
}
export const km = (m) => `${(m / 1000).toFixed(1)} km`;
