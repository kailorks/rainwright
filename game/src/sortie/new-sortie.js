// Sets a sortie on its marks: land surveyed, clouds placed upwind, aeroplane fuelled, goals unticked.
import { craftCalled } from '../aircraft/hangar-list.js';
import { basinCalled } from '../basins/index.js';
import { fitOut, REFITS } from '../career/refits.js';
import { openNewsdesk } from '../core/news.js';
import { dice } from '../core/seeded-noise.js';
import { newCraft } from '../flight/new-craft.js';
import { LEGS } from '../flight/wheels-on-the-ground.js';
import { newCloud } from '../seeding/cloud-life.js';
import { surveyBasin, unit } from '../world/lie-of-the-land.js';
import { openThirstMap } from '../world/thirst-map.js';
import { openRecorder } from './flight-recorder.js';
import { lightFire } from './fire-spread.js';

const lands = new Map();
export const landOf = (id) => { if (!lands.has(id)) lands.set(id, surveyBasin(basinCalled(id))); return lands.get(id); };

function placeCloud(c, land, wind) {
  if (!c.over) return newCloud(c);
  const t = c.over === 'lake' ? land.basin.lake : land.fields.find((f) => f.id === c.over), v = Math.hypot(wind.x, wind.z) || 1, ux = wind.x / v, uz = wind.z / v;
  return newCloud({ ...c, x: t.x - ux * c.upwind - uz * (c.aside ?? 0), z: t.z - uz * c.upwind + ux * (c.aside ?? 0) });
}

export function newSortie(spec, { craftId = 'wagtail', refits = [], number = 1 } = {}) {
  const land = landOf(spec.basin), news = openNewsdesk(), way = ((spec.wind.from + 180) * Math.PI) / 180, speed = spec.wind.kt / 1.94384;
  const wind = { x: Math.sin(way) * speed, z: -Math.cos(way) * speed };
  const start = spec.start, strip = start.strip && land.strips.find((t) => t.id === start.strip), fitted = fitOut(craftCalled(craftId), refits);
  let craft;
  if (strip) {
    const [ux, uz] = unit(strip), back = strip.length / 2 - 45;
    craft = newCraft(fitted, news, { x: strip.x - ux * back, z: strip.z - uz * back, y: strip.up + LEGS, heading: strip.num * 10 });
  } else craft = newCraft(fitted, news, { x: start.x, z: start.z, y: land.height(start.x, start.z) + start.up, heading: start.heading, kt: start.kt, throttle: 0.6, fuel: 0.92 });
  craft.refits = Object.fromEntries(refits.map((r) => [r, 1]));
  craft.bootsLeft += fitted.boots ?? 0;
  const s = {
    spec, number, land, news, craft, t: 0, stage: 0, over: null, score: 0, millimetres: 0, roll: dice(spec.name.length * 977 + number), refits: Object.fromEntries(REFITS.map((r) => [r.id, refits.includes(r.id) ? 1 : 0])),
    sky: { wind, gust: spec.wind.gust, groundHere: 0, cells: spec.clouds.map((c) => placeCloud(c, land, wind)) },
    thirst: openThirstMap(), fires: [], firesMost: 0, townBurnt: false, lakeFull: 0.06, front: spec.front ? { ...spec.front, of: spec.front.left, here: false } : null,
    stages: spec.stages.map((g) => ({ ...g, goals: g.goals.map((x) => ({ ...x, at: x.at?.map(([a, b, up]) => [a, land.height(a, b) + up, b]) })) })),
    bonus: (spec.bonus ?? []).map((g) => ({ ...g })), salt: 'salt', flares: [], flaresLit: 0, cleanSows: 0, bestSow: 0, sowMarks: [], landings: [], touches: [], working: null, forecast: null, hailHits: 0,
    asked: {}, decision: null, choices: [], wagers: [], goingTo: null, refused: 0, atRest: 0, service: null,
  };
  if (spec.fire) lightFire(s, spec.fire);
  s.recorder = openRecorder(s);
  return s;
}
