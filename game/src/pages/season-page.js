import { sealsOf, unlocked } from '../career/logbook.js';
import { basinCalled } from '../basins/index.js';
import { SEASON } from '../sorties/season.js';
import { drawLand, ringJob } from './land-picture.js';
import { landOf } from '../sortie/new-sortie.js';
import { seal, showPage } from './page-frame.js';

const ICON = { green: 'Water fields', liftFog: 'Lift fog', fillLake: 'Fill a lake', breakHail: 'Break hail', douse: 'Drown a fire', snow: 'Lay snow', land: 'Land', rings: 'Rings', takeoff: 'Take off', keepDry: 'Keep dry' };
export function seasonPage(root, log, on) {
  const card = (s, i) => {
    const open = unlocked(log, i), best = log.best[s.id], jobs = [...new Set(s.stages.flatMap((g) => g.goals.map((x) => x.type)))].filter((t) => !['land', 'rings', 'takeoff'].includes(t));
    return `<button class="sortie ${open ? '' : 'shut'}" data-do="pick:${i}" ${open ? '' : 'disabled'}><canvas width="216" height="112" data-i="${i}"></canvas>${seal(best?.seal ?? 0)}<b><i>${i + 1}</i>${s.name}</b><span>${basinCalled(s.basin).name} · wind ${s.wind.kt} kt</span><em>${jobs.length ? jobs.map((j) => ICON[j]).join(' + ') : 'Glide home'}</em>${best ? `<strong>${best.score.toLocaleString('en')}</strong>` : open ? '<strong>Fly it</strong>' : '<strong>Locked</strong>'}</button>`;
  };
  showPage(root, 'season', `<header><h1>The season</h1><p>${Object.keys(log.best).length} of 12 flown · ${sealsOf(log)} of 36 stars · ${log.greened.toFixed(1)} km² turned green</p><button data-do="back">Back</button></header><div class="board">${SEASON.map(card).join('')}</div>`, on);
  root.querySelectorAll('canvas').forEach((c) => {
    const s = SEASON[c.dataset.i], land = landOf(s.basin), done = Boolean(log.best[s.id]), jobs = s.stages.flatMap((g) => g.goals), fields = jobs.filter((g) => g.type === 'green').map((g) => land.fields.find((f) => f.id === g.field));
    const pic = drawLand(c, s.basin, { winter: s.winter, thirst: { here: (x, z) => (done && (fields.some((f) => Math.hypot(f.x - x, f.z - z) < f.r * 1.5) || jobs.some((g) => g.type === 'snow' && Math.hypot(g.x - x, g.z - z) < 560)) ? 1 : 0) } });
    for (const f of fields) ringJob(pic, f.x, f.z, f.r, '#fff');
    for (const g of jobs) { if (g.type === 'fillLake') ringJob(pic, land.basin.lake.x, land.basin.lake.z, 620, '#8fd0ff'); if (g.type === 'snow') ringJob(pic, g.x, g.z, g.r, '#fff'); if (g.type === 'keepDry') ringJob(pic, g.x, g.z, 260, '#ff6f95'); }
    if (s.fire) ringJob(pic, s.fire.x, s.fire.z, 330, '#ff4a1c');
    for (const k of s.clouds) if (k.kind === 'hail') { const f = land.fields.find((q) => q.id === k.over); ringJob(pic, f.x, f.z, f.r, '#a9ecc0'); }
  });
}
