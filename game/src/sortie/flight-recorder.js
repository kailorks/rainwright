// Writes down height, speed, fuel and everything worth a pencil mark, once a second, for the debrief.
const MARKS = { flareOut: (a) => a.mark > 0.72 && 'Clean sowing', rainStarts: () => 'Rain', bolt: (a) => a.hits && 'Lightning strike', overseeded: () => 'Hail!', touchdown: (a) => a.grade?.word ?? 'Touchdown', stall: () => 'Stall', fogLifts: () => 'Fog lifts', engineQuits: () => 'Engine quits', jam: () => 'Flaps jam', stage: (a) => a.name };

export function openRecorder(s) {
  const rows = [], marks = [];
  let next = 0;
  s.news.read((what, about) => { const text = MARKS[what]?.(about); if (text && (!marks.length || s.t - marks[marks.length - 1].t > 3)) marks.push({ t: s.t, text, kind: what }); });
  return {
    rows, marks,
    note() {
      if (s.t < next) return;
      next = s.t + 1;
      const c = s.craft;
      rows.push({ t: s.t, alt: c.pos.y, ground: c.pos.y - c.above, kt: c.kt, fuel: c.fuel / c.spec.tank, x: c.pos.x, z: c.pos.z });
    },
  };
}
