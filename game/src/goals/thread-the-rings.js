// Rings laid along a route: pass inside, near the middle and on speed for the full reward.
export const rings = {
  read(g, s) {
    g.next ??= 0;
    const { pos, vel } = s.craft, r = g.at[g.next];
    if (r) {
      const d = Math.hypot(pos.x - r[0], pos.y - r[1], pos.z - r[2]);
      const gone = g.was !== undefined && d > g.was;
      g.was = d;
      if (d < 46 || (gone && d < 60)) {
        const near = d < 22;
        g.next++; g.was = undefined;
        s.score += near ? 150 : 100;
        s.news.tell('ring', { n: g.next, of: g.at.length, near, vel: vel.length() });
      }
    }
    return { text: g.text ?? 'Thread the rings', done: g.next >= g.at.length, now: `${g.next}/${g.at.length}` };
  },
  where: (g) => { const r = g.at[g.next ?? 0]; return r && { x: r[0], y: r[1], z: r[2], label: `Ring ${(g.next ?? 0) + 1} of ${g.at.length}`, ring: true }; },
};
