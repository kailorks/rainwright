// Sow a hail tower early and it comes down as soft rain; leave it and it comes down as stones.
export const breakHail = {
  read(g, s) {
    const tamed = s.sky.cells.filter((c) => c.kind.id === 'hail' && c.tamed).length, left = s.sky.cells.filter((c) => c.kind.id === 'hail' && !c.tamed && !c.burst).length;
    return { text: 'Break the hail towers', done: tamed >= g.n, failed: tamed + left < g.n, now: `${tamed}/${g.n}`, part: tamed / g.n, why: 'The hail reached the orchards.' };
  },
  where(g, s) {
    const c = s.sky.cells.filter((k) => k.kind.id === 'hail' && k.phase === 'growing').sort((a, b) => a.hailIn - b.hailIn)[0];
    return c && { x: c.x, y: c.base - 85, z: c.z, label: `Hail in ${Math.ceil(c.hailIn)} s`, cloud: c };
  },
};
