// The one place in the basin that must not get a drop today.
export const keepDry = {
  read(g, s) {
    const share = s.thirst.share(g.x, g.z, g.r);
    return { text: `Keep ${g.name} dry`, done: share < g.under && s.stage >= (g.until ?? 1), standing: true, failed: share >= g.under, now: share < 0.02 ? 'dry' : `${Math.round((share / g.under) * 100)}% damp`, why: `It rained on ${g.name}.` };
  },
  where: (g, s) => ({ x: g.x, y: s.land.height(g.x, g.z) + 15, z: g.z, r: g.r, label: `${g.name}: keep dry`, dry: true }),
};
