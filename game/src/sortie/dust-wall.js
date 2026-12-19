// The dry front: a clock on the horizon, then a wall, then no horizon.
export function marchDust(s, dt) {
  const f = s.front;
  if (!f) return;
  const was = f.left;
  f.left -= dt;
  for (const mark of [120, 60, 30]) if (was > mark && f.left <= mark) s.news.tell('frontNear', { left: mark });
  if (!f.here && f.left <= 0) { f.here = true; s.sky.gust += 1.4; s.sky.wind.x *= 1.5; s.sky.wind.z *= 1.5; s.news.tell('frontHere'); }
  f.thick = Math.min(1, Math.max(0, (14 - f.left) / 26));
}
