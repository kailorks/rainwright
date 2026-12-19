// Greed turns to ice: one flare too many and the cloud drops stones on the crop and on you.
export function watchForHail(s, dt) {
  for (const c of s.sky.cells) {
    if (!c.overdone && c.sown > c.kind.hailAt && c.phase !== 'spent' && c.phase !== 'gone') { c.overdone = true; s.news.tell('overseeded', { cloud: c }); }
    if (c.kind.id === 'hail' && c.phase === 'growing' && c.hailIn) {
      c.hailIn -= dt;
      if (c.hailIn <= 0) {
        c.phase = 'raining'; c.overdone = true; c.rainLeft = c.full = 45; c.burst = true;
        s.hailHits++;
        s.news.tell('hailFalls', { cloud: c });
      }
    }
  }
}
