// Which cloud you are working: the nearest one that can still be sown or opened.
export function chooseCloud(s) {
  const { craft, sky } = s;
  let best = null, close = 1e9;
  for (const c of sky.cells) {
    if (c.phase === 'gone' || c.phase === 'spent') continue;
    const d = Math.hypot(craft.pos.x - c.x, craft.pos.z - c.z) * (c === s.working ? 0.75 : 1) * (c.phase === 'raining' ? 3 : 1) * (c.kind.wants === s.salt ? 1 : 1.05);
    if (d < close) { close = d; best = c; }
  }
  return best;
}
