// A ridge fire that walks downwind until enough rain falls on it.
const alive = (s) => s.fires.filter((f) => f.heat > 0);
export const douse = {
  read(g, s) {
    const n = alive(s).length, start = Math.max(s.firesMost, 1);
    return { text: 'Drown the ridge fire', done: s.firesMost > 0 && n <= start * (1 - g.to), failed: s.townBurnt, now: `${n} burning`, part: Math.min(1, (1 - n / start) / g.to), why: 'The fire reached the houses.' };
  },
  where(g, s) { const l = alive(s); if (!l.length) return null; const x = l.reduce((a, f) => a + f.x, 0) / l.length, z = l.reduce((a, f) => a + f.z, 0) / l.length; return { x, y: s.land.height(x, z) + 40, z, r: 300, label: 'Fire line' }; },
};
