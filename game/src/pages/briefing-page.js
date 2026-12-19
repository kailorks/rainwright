import { AIRCRAFT } from '../aircraft/hangar-list.js';
import { faceOf } from '../hud/faces.js';
import { CLOUD_KINDS, SALTS } from '../seeding/cloud-kinds.js';
import { newSortie } from '../sortie/new-sortie.js';
import { readGoal } from '../goals/goal-book.js';
import { drawLand, ringJob } from './land-picture.js';
import { showPage } from './page-frame.js';

export function briefingPage(root, spec, number, log, on) {
  const s = newSortie(spec, { number }), kinds = [...new Set(spec.clouds.map((c) => c.kind))], gold = Object.keys(log.best).length;
  showPage(root, 'briefing', `<section class="sheet"><header><small>${spec.daily ? 'Sortie of the day' : `Sortie ${number} of 12`} · ${spec.kind} · ${s.land.basin.name}</small><h1>${spec.name}</h1></header>
    <div class="two"><div><canvas width="600" height="372"></canvas><p class="sky">${kinds.map((k) => `<span><b>${CLOUD_KINDS[k].name}</b> wants ${SALTS[CLOUD_KINDS[k].wants].name.toLowerCase()}</span>`).join('')}<span><b>Wind</b> ${Math.round(spec.wind.from)}° at ${Math.round(spec.wind.kt)} kt</span></p></div>
    <div><p class="brief">${spec.brief}</p><blockquote><div class="face">${faceOf(spec.who)}</div><p>${spec.says}<small>${spec.who}</small></p></blockquote>
    <ol>${s.stages.map((g) => `<li><b>${g.name}</b> ${g.goals.map((x) => readGoal(x, s).text).join(', ')}</li>`).join('')}</ol>
    <div class="craft">${AIRCRAFT.map((a) => `<button data-do="craft:${a.id}" class="${log.craft === a.id ? 'on' : ''}" ${gold >= a.needs ? '' : 'disabled'}><b>${a.name}</b><span>${gold >= a.needs ? `${a.sow[0]}-${a.sow[1]} kt · ${a.racks.silver}+${a.racks.salt} flares` : `after ${a.needs} sorties`}</span></button>`).join('')}</div>
    <footer><button data-do="back">Back</button><button class="go" data-do="fly">Fly it</button></footer></div></div></section>`, on);
  const pic = drawLand(root.querySelector('canvas'), spec.basin), { g } = pic;
  for (const f of s.land.fields) { const wants = spec.stages.some((q) => q.goals.some((x) => x.field === f.id)); ringJob(pic, f.x, f.z, f.r, wants ? '#fff' : 'rgba(255,255,255,.35)', wants ? f.name : '', 21); }
  for (const q of spec.stages.flatMap((x) => x.goals)) { if (q.type === 'fillLake') ringJob(pic, s.land.basin.lake.x, s.land.basin.lake.z, 600, '#8fd0ff', s.land.basin.lake.name, 21); if (q.type === 'snow') ringJob(pic, q.x, q.z, q.r, '#fff', q.name, 21); if (q.type === 'keepDry') ringJob(pic, q.x, q.z, 270, '#ff5f8a', 'Keep dry', 21); }
  if (spec.fire) ringJob(pic, spec.fire.x, spec.fire.z, 330, '#ff4a1c', 'Fire', 21);
  for (const c of s.sky.cells) { const [x, y] = pic.at(c.x, c.z), r = c.r * pic.k; g.globalAlpha = 0.93; g.fillStyle = c.kind.id === 'hail' ? '#bfe8cb' : '#fff'; for (const [a, e, q] of [[-0.45, 0.12, 0.5], [0.05, -0.15, 0.66], [0.5, 0.12, 0.46]]) { g.beginPath(); g.arc(x + a * r, y + e * r, q * r, 0, 7); g.fill(); } g.globalAlpha = 1; const { wind } = s.sky, v = Math.hypot(wind.x, wind.z) || 1; g.strokeStyle = '#2f6fe8'; g.lineWidth = 3.5; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (wind.x / v) * 52, y + (wind.z / v) * 52); g.stroke(); g.setLineDash([]); }
}
