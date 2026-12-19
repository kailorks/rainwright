import { AIRCRAFT, craftCalled } from '../aircraft/hangar-list.js';
import { fitOut, REFITS } from '../career/refits.js';
import { showPage } from './page-frame.js';

export function hangarPage(root, log, on) {
  const c = fitOut(craftCalled(log.craft), log.refits), done = Object.keys(log.best).length, bar = (n, v, t) => `<li><span>${n}</span><i style="--v:${Math.min(1, v)}"></i><b>${t}</b></li>`;
  showPage(root, 'hangar', `<header><h1>Hangar</h1><p>${log.credits.toLocaleString('en')} credits</p><button data-do="back">Back</button></header>
    <div class="craft">${AIRCRAFT.map((a) => `<button data-do="craft:${a.id}" class="${log.craft === a.id ? 'on' : ''}" ${done >= a.needs ? '' : 'disabled'}><b>${a.name}</b><span>${done >= a.needs ? a.kind : `after ${a.needs} sorties`}</span></button>`).join('')}</div>
    <aside><p>${c.say}</p><ul>${bar('Sowing speed', (c.sow[1] - c.sow[0]) / 34, `${c.sow[0]}-${c.sow[1]} kt`)}${bar('Flares', (c.racks.silver + c.racks.salt) / 30, `${c.racks.silver} + ${c.racks.salt}`)}${bar('Fuel', c.tank / 120, `${Math.round(c.tank)} L`)}${bar('Toughness', c.tough / 2, `×${c.tough}`)}${bar('Stall', 1.5 - c.stallKt / 60, `${c.stallKt} kt`)}${bar('Power', c.power / 260000, `${Math.round(c.power / 746)} hp`)}</ul></aside>
    <div class="refits">${REFITS.map((r) => { const own = log.refits.includes(r.id); return `<button data-do="buy:${r.id}" class="${own ? 'own' : ''}" ${own || log.credits < r.cost ? 'disabled' : ''}><b>${r.name}</b><span>${r.does}</span><em>${own ? 'Fitted' : r.cost}</em></button>`; }).join('')}</div>`, on);
}
