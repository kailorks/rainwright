// Eight gates round the updraft, at the height the flares work best: fly them in order and the orbit flies itself.
import { orbitOf, sowingHeight } from './updraft-core-scoring.js';

export const GATES = 8;
export function gateAt(cloud, i) {
  const way = cloud.gateWay ?? 1, a = (i / GATES) * Math.PI * 2 * way, r = orbitOf(cloud);
  return [cloud.x + Math.sin(a) * r, sowingHeight(cloud), cloud.z - Math.cos(a) * r, a + (way * Math.PI) / 2];
}
export function passGates(s) {
  const c = s.working, { pos, vel } = s.craft;
  if (!c || !['growing', 'ready'].includes(c.phase) || !c.kind.rainR) return;
  const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz), here = Math.atan2(dx, -dz);
  if (d > orbitOf(c) * 1.9 || c.gateNext === undefined) {
    c.gateWay = dx * vel.z - dz * vel.x >= 0 ? 1 : -1;
    c.gateNext = (((Math.ceil((here * c.gateWay) / (Math.PI / 4) + 0.35) % GATES) + GATES) % GATES);
  }
  const [x, y, z] = gateAt(c, c.gateNext), near = Math.hypot(pos.x - x, pos.y - y, pos.z - z);
  const ahead = Math.atan2(Math.sin((here - ((c.gateNext / GATES) * Math.PI * 2) * c.gateWay) * c.gateWay), Math.cos(here - ((c.gateNext / GATES) * Math.PI * 2) * c.gateWay));
  if (near < 42) {
    c.gateNext = (c.gateNext + 1) % GATES;
    c.gates++;
    s.score += 25;
    if (c.phase === 'growing' && s.flares.length) c.sown += 0.012;
    s.news.tell('gate', { n: c.gates });
  } else if (ahead > 0.12 && d < orbitOf(c) * 1.9) c.gateNext = (c.gateNext + 1) % GATES;
}
