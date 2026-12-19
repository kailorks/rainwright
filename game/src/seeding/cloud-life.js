// A cloud from first puff to last drop: it drifts, ripens, holds its rain, lets go, and fades.
import { clamp } from '../core/numbers.js';
import { CLOUD_KINDS } from './cloud-kinds.js';

let count = 0;
export function newCloud({ kind, x, z, size = 1, base, sown = 0, fades = 0, hailIn = 0, still = false, threatens, name }) {
  const k = CLOUD_KINDS[kind];
  return {
    id: ++count, kind: k, x, z, r: k.r * size, base: base ?? k.base, sown, phase: 'growing', age: 0, rained: 0, held: 0, turn: (count * 1.7) % 6.28,
    water: size, fades, hailIn, still, threatens, name, rainLeft: 0, overdone: false, fade: 1, landed: 0, wasted: 0, flash: 0, gates: 0,
  };
}

export function ageCloud(cloud, sky, news, dt) {
  cloud.age += dt;
  cloud.flash = Math.max(0, cloud.flash - dt * 2.5);
  if (!cloud.still) { cloud.x += sky.wind.x * 0.62 * dt; cloud.z += sky.wind.z * 0.62 * dt; }
  if (cloud.phase === 'ready') {
    cloud.held += dt;
    if (cloud.held > 75) { openCloud(cloud, news); news.tell('cloudLetGo', { cloud }); }
  }
  if (cloud.phase === 'raining') {
    cloud.rainLeft -= dt;
    cloud.rained += dt;
    if (cloud.rainLeft <= 0) { cloud.phase = 'spent'; news.tell('cloudSpent', { cloud }); }
  }
  if (cloud.phase === 'spent') { cloud.fade = clamp(cloud.fade - dt * 0.05); if (cloud.fade <= 0) cloud.phase = 'gone'; }
  if (cloud.phase === 'growing' && cloud.fades && cloud.age > cloud.fades) { cloud.phase = 'spent'; news.tell('cloudFaded', { cloud }); }
}

export function openCloud(cloud, news) {
  if (cloud.phase !== 'ready') return false;
  cloud.phase = 'raining';
  cloud.full = cloud.kind.rainFor * cloud.water * (0.75 + Math.min(cloud.sown, 1.3) * 0.35);
  cloud.rainLeft = cloud.full;
  news.tell('rainStarts', { cloud });
  return true;
}
