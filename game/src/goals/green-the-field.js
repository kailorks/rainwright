// Rain on one field until it has drunk enough to turn green.
export const green = {
  read(g, s) {
    const f = s.land.fields.find((x) => x.id === g.field), share = s.thirst.share(f.x, f.z, f.r * 0.85);
    return { text: `${g.promised ? 'Promised: water' : 'Water'} ${f.name}`, done: g.done ||= share >= g.to, now: `${Math.round(Math.min(1, share / g.to) * 100)}%`, part: Math.min(1, share / g.to) };
  },
  where(g, s) { const f = s.land.fields.find((x) => x.id === g.field); return { x: f.x, y: s.land.height(f.x, f.z) + 10, z: f.z, r: f.r, label: f.name, field: f }; },
};
