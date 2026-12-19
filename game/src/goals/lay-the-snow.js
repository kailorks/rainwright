// Winter work: lay snow on the high ground now and it is river water in spring.
export const snow = {
  read(g, s) { const share = s.thirst.share(g.x, g.z, g.r); return { text: `Lay snow on ${g.name}`, done: g.done ||= share >= g.to, now: `${Math.round(Math.min(1, share / g.to) * 100)}%`, part: Math.min(1, share / g.to) }; },
  where: (g, s) => ({ x: g.x, y: s.land.height(g.x, g.z) + 30, z: g.z, r: g.r, label: g.name }),
};
