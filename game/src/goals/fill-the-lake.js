// Rain on the catchment, not the field: the lake keeps what the hills collect.
export const fillLake = {
  read: (g, s) => ({ text: `Fill ${s.land.basin.lake.name}`, done: s.lakeFull >= g.to, now: `${Math.round((s.lakeFull / g.to) * 100)}%`, part: Math.min(1, s.lakeFull / g.to) }),
  where: (g, s) => { const k = s.land.basin.lake; return { x: k.x, y: k.level + 10, z: k.z, r: k.r, label: k.name }; },
};
