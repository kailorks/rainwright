// The sky never quite runs out: when a thirsty job has no cloud left upwind of it, a small new one starts to build.
import { newCloud } from './cloud-life.js';
import { whereTo } from '../goals/goal-book.js';

export function tendNursery(s) {
  if (s.over || s.craft.onGround) return;
  const open = (s.reading?.[s.stage]?.goals ?? []).find((g) => !g.done && ['green', 'fillLake', 'snow', 'douse'].includes(g.goal.type));
  if (!open) return;
  const { wind, cells } = s.sky, v = Math.hypot(wind.x, wind.z) || 1, spot = whereTo(open.goal, s);
  if (!spot) return;
  const useful = cells.some((c) => {
    if (c.phase === 'raining' || (c.phase === 'spent' && c.fade > 0.6)) return true;
    if (!['growing', 'ready'].includes(c.phase) || !c.kind.rainR) return false;
    const dx = spot.x - c.x, dz = spot.z - c.z, along = (dx * wind.x + dz * wind.z) / v, off = Math.abs((dx * -wind.z + dz * wind.x) / v);
    return along > -150 && off < 480;
  });
  if (useful) return;
  const lead = 420 + v * 34, kind = open.goal.type === 'snow' ? 'snow' : 'fair';
  const c = newCloud({ kind, x: spot.x - (wind.x / v) * lead, z: spot.z - (wind.z / v) * lead, size: 0.9, base: kind === 'snow' ? 630 : undefined });
  c.late = true;
  cells.push(c);
  s.news.tell('lateCloud', { cloud: c, label: spot.label });
}
