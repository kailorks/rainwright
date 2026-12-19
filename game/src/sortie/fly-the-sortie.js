// One tick of a whole sortie, in the order things happen: air, hands, wings, ground, flares, clouds, rain, jobs.
import { Vector3 } from '../../vendor/three.module.min.js';
import { hurt, wholeness } from '../damage/airframe-damage.js';
import { explainBreakUp, explainTouch } from '../damage/crash-report.js';
import { skyStrikes } from '../damage/hail-and-lightning-strikes.js';
import { maybeJam } from '../damage/jams-and-failures.js';
import { offerDecisions } from '../decisions/ask-the-pilot.js';
import { flyStep } from '../flight/flight-model.js';
import { easeHands } from '../flight/pilot-controls.js';
import { meetGround } from '../flight/wheels-on-the-ground.js';
import { airAt } from '../flight/wind-gusts-and-updrafts.js';
import { gatherIce } from '../flight/wing-ice.js';
import { approachOn } from '../landing/glide-slope-lights.js';
import { whereTo } from '../goals/goal-book.js';
import { gradeLanding } from '../landing/landing-grader.js';
import { ageCloud, openCloud } from '../seeding/cloud-life.js';
import { burnFlares } from '../seeding/flare-racks.js';
import { tendNursery } from '../seeding/cloud-nursery.js';
import { watchForHail } from '../seeding/hail-from-overseeding.js';
import { forecastRain } from '../seeding/rain-drift-forecast.js';
import { letItRain } from '../seeding/rainfall-wets-the-land.js';
import { scoreSowing } from '../seeding/updraft-core-scoring.js';
import { passGates } from '../seeding/sowing-gates.js';
import { chooseCloud } from '../seeding/working-cloud.js';
import { marchDust } from './dust-wall.js';
import { spreadFire } from './fire-spread.js';
import { finish, readProgress } from './stage-progress.js';

const air = new Vector3();
const STEP = 1 / 60;

export function flySortie(s, hands, dt) {
  let left = Math.min(dt, 0.1) + (s.spare ?? 0);
  while (left >= STEP) { tick(s, hands, STEP); left -= STEP; }
  s.spare = left;
}

export function tick(s, hands, dt) {
  const { craft, sky, land } = s;
  if (s.over?.still) return;
  s.t += dt;
  sky.groundHere = craft.groundHere = land.height(craft.pos.x, craft.pos.z);
  easeHands(craft, hands, dt);
  flyStep(craft, airAt(sky, craft.pos, s.t, air), dt);
  keepInside(s);
  const touch = meetGround(craft, land, dt);
  if (touch) touched(s, touch);
  craft.inCloud = false;
  skyStrikes(s, dt);
  gatherIce(craft, craft.inCold && craft.inCloud, dt);
  marchDust(s, dt);

  s.working = chooseCloud(s);
  passGates(s);
  burnFlares(s, dt);
  s.sowing = s.working ? scoreSowing(craft, s.working, s.salt) : null;
  s.forecast = s.working && s.working.kind.rainR ? forecastRain(s.working, sky, land, jobsBelow(s)) : null;
  for (const c of sky.cells) ageCloud(c, sky, s.news, dt);
  watchForHail(s, dt);
  letItRain(s, dt);
  spreadFire(s, dt);
  if (craft.wrecked && !s.over) finish(s, false, explainBreakUp(s.lastHurt ?? {}));

  s.approach = null;
  for (const strip of land.strips) { const a = approachOn(craft, strip); if (a.lined && !craft.onGround && (!s.approach || a.out < s.approach.out)) s.approach = { ...a, strip }; }
  s.slow = (s.slow ?? 0) - dt;
  if (s.slow <= 0) { s.slow = 0.1; readProgress(s); offerDecisions(s, 0.1); tendNursery(s); }
  s.atRest = craft.onGround && craft.rolling < 2 ? s.atRest + dt : 0;
  if (s.atRest > 4 && !s.over && !land.stripUnder(craft.pos.x, craft.pos.z, 12) && (craft.dead || craft.fuel <= 0)) finish(s, false, { title: 'Down in a field', why: 'No engine and no runway under you.', next: 'Turn for the strip while you still have height to spend.' });
  s.recorder.note();
}

const jobsBelow = (s) => (s.reading?.[s.stage]?.goals ?? []).filter((g) => !g.done && ['green', 'fillLake', 'snow', 'douse'].includes(g.goal.type)).map((g) => whereTo(g.goal, s)).filter(Boolean).map((p) => p.field ?? { ...p, name: p.label });

function touched(s, touch) {
  const { craft, news } = s, why = s.over ? null : explainTouch(touch, craft);
  s.touches.push(touch);
  if (why) { craft.vel.multiplyScalar(0.25); craft.wrecked = true; news.tell('crash', why); finish(s, false, why); return; }
  if (touch.sinkFpm > 520) { hurt(craft, 'wheels', (touch.sinkFpm - 420) / 1500, 'landing'); if (touch.sinkFpm > 800) hurt(craft, touch.bank > 0 ? 'right' : 'left', 0.12, 'landing'); }
  if (!touch.strip) { if (touch.kt > 25) { hurt(craft, 'wheels', 0.3, 'landing'); hurt(craft, 'tail', 0.15, 'landing'); } news.tell('offField', {}); return; }
  const back = s.lastTouch && s.t - s.lastTouch < 12;
  s.lastTouch = s.t;
  const turned = Math.cos(((craft.heading - touch.strip.num * 10) * Math.PI) / 180);
  touch.way = turned >= 0 ? 1 : -1;
  const grade = { ...gradeLanding(touch, craft, back), stage: s.stage };
  if (back && s.landings.length) s.landings[s.landings.length - 1] = { ...s.landings[s.landings.length - 1], bounced: true, points: Math.round(s.landings[s.landings.length - 1].points * 0.9) };
  else { s.landings.push(grade); s.score += grade.points * 3; news.tell('touchdown', { grade }); }
}

function keepInside(s) {
  const p = s.craft.pos, far = Math.max(Math.abs(p.x), Math.abs(p.z));
  if (far > 4450 && !s.warnedEdge) { s.warnedEdge = true; s.news.tell('edge'); }
  if (far < 4200) s.warnedEdge = false;
  if (far > 4780) { p.x = Math.max(-4780, Math.min(4780, p.x)); p.z = Math.max(-4780, Math.min(4780, p.z)); }
  if (p.y > 1500) s.craft.vel.y = Math.min(s.craft.vel.y, 0);
}

export function pressOpen(s) { return s.working ? openCloud(s.working, s.news) : false; }
export function listenForDamage(s) {
  s.news.read((what, about) => {
    if (what === 'hurt') { s.lastHurt = about; maybeJam(s.craft, s.roll, about.by); }
  });
}
export const health = wholeness;
