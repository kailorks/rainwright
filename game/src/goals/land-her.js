// Down, straight and stopped on a strip.
export const land = {
  read(g, s) {
    const strip = s.land.strips.find((t) => t.id === g.strip), last = s.landings[s.landings.length - 1];
    const here = s.craft.onGround && s.craft.rolling < 2.2 && last && last.stage === s.stage && (!g.strip || last.strip.id === g.strip);
    return { text: `Land at ${strip?.name ?? 'any strip'}`, done: g.done ||= Boolean(here), now: strip ? `runway ${String(strip.num).padStart(2, '0')}` : 'your choice' };
  },
  where(g, s) { const t = s.land.strips.find((x) => x.id === g.strip) ?? s.land.strips[0]; return { x: t.x, y: t.up + 5, z: t.z, label: t.name, strip: t }; },
};
