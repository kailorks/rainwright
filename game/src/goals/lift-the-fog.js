// Salt the fog off a runway so somebody waiting above it can come down.
export const liftFog = {
  read(g, s) {
    const all = s.sky.cells.filter((c) => c.kind.id === 'fog'), up = all.filter((c) => c.phase === 'spent' || c.phase === 'gone').length;
    return { text: g.text ?? 'Lift the fog', done: up >= (g.n ?? all.length), now: `${up}/${g.n ?? all.length}`, part: up / (g.n ?? all.length) };
  },
  where(g, s) { const c = s.sky.cells.find((k) => k.kind.id === 'fog' && k.phase === 'growing'); return c && { x: c.x, y: c.base + 100, z: c.z, label: 'Fog bank', cloud: c }; },
};
