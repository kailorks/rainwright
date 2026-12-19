// Where the rain would land if you opened the cloud now: it falls for half a minute and the wind carries it the whole way.
export const FALLS = 13;
export const driftOf = (cloud, sky) => { const t = ((cloud.base - sky.groundHere * 0.3) / FALLS) * 0.8; return [sky.wind.x * t, sky.wind.z * t, t]; };

export function forecastRain(cloud, sky, land, jobs = []) {
  const [dx, dz, wait] = driftOf(cloud, sky), lasts = cloud.phase === 'raining' ? cloud.rainLeft : cloud.kind.rainFor * cloud.water;
  const from = { x: cloud.x + dx, z: cloud.z + dz }, to = { x: from.x + sky.wind.x * 0.62 * lasts, z: from.z + sky.wind.z * 0.62 * lasts };
  const r = cloud.kind.rainR * Math.sqrt(cloud.water);
  let best = null;
  for (const f of [...jobs, ...land.fields]) {
    const share = coverOf(f, from, to, r) * (jobs.includes(f) ? 1 : 0.7);
    if (share > 0.08 && (!best || share > best.share)) best = { field: f, share };
  }
  if (best && !jobs.includes(best.field)) best.share /= 0.7;
  return { from, to, r, wait, best };
}

export function coverOf(field, from, to, r) {
  let hit = 0;
  const n = 5;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    if (i * i + j * j > n * n) continue;
    const x = field.x + (i / n) * field.r, z = field.z + (j / n) * field.r;
    const ux = to.x - from.x, uz = to.z - from.z, t = Math.min(1, Math.max(0, ((x - from.x) * ux + (z - from.z) * uz) / (ux * ux + uz * uz || 1)));
    if (Math.hypot(x - from.x - ux * t, z - from.z - uz * t) < r * 0.8) hit++;
  }
  return hit / 81;
}
