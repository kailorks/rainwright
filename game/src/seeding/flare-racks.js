// Flares on the wings: pick the salt, light one, and fly it well for the seven seconds it burns.
import { scoreSowing } from './updraft-core-scoring.js';

export const BURNS = 7, PER_FLARE = 0.235;

export function lightFlare(s) {
  const { craft, news } = s;
  if (craft.burning >= 2 || s.over) return false;
  if (craft.racks[s.salt] <= 0) { if (s.t - (s.toldEmpty ?? -9) > 3) { s.toldEmpty = s.t; news.tell('rackEmpty', { salt: s.salt }); } return false; }
  craft.racks[s.salt]--;
  s.flares.push({ salt: s.salt, left: BURNS, wing: s.flares.some((f) => f.wing < 0) ? 1 : -1, sum: 0, cloud: null });
  craft.burning = s.flares.length;
  s.flaresLit++;
  news.tell('flareLit', { salt: s.salt });
  return true;
}

export function burnFlares(s, dt) {
  const { craft, news } = s, cloud = s.working, strong = 1 + (s.refits.hotmix ? 0.2 : 0);
  for (const f of s.flares) {
    f.left -= dt;
    const score = cloud && scoreSowing(craft, cloud, f.salt);
    if (score?.inReach && (cloud.phase === 'growing' || cloud.phase === 'ready')) {
      f.sum += (score.all * dt) / BURNS;
      f.cloud = cloud;
      cloud.sown += (score.all * dt * PER_FLARE * strong * (1 + Math.min(s.cleanSows, 5) * 0.06)) / BURNS / cloud.kind.need / cloud.water;
    }
    if (f.left <= 0) {
      const mark = f.cloud ? f.sum : 0;
      s.cleanSows = mark > 0.72 ? s.cleanSows + 1 : 0;
      s.bestSow = Math.max(s.bestSow, s.cleanSows);
      s.sowMarks.push(mark);
      news.tell('flareOut', { mark, run: s.cleanSows, cloud: f.cloud });
    }
  }
  s.flares = s.flares.filter((f) => f.left > 0);
  craft.burning = s.flares.length;
  if (cloud?.phase === 'growing' && cloud.sown >= 1) {
    if (cloud.kind.id === 'fog') { cloud.phase = 'spent'; news.tell('fogLifts', { cloud }); } else { cloud.phase = 'ready'; cloud.tamed = true; news.tell('cloudReady', { cloud }); }
  }
}
