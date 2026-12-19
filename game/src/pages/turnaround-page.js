import { SERVICES } from '../career/turnaround-service.js';
import { minutesLeft } from '../flight/fuel-burn-and-range.js';
import { clock } from '../core/numbers.js';
import { faceOf } from '../hud/faces.js';
import { worstPart } from '../damage/airframe-damage.js';
import { showPage } from './page-frame.js';

export function turnaroundPage(root, s, picked, on) {
  const secs = SERVICES.filter((x) => picked.includes(x.id)).reduce((a, x) => a + x.secs, 0), w = worstPart(s.craft), land = s.landings[s.landings.length - 1];
  showPage(root, 'turnaround', `<section class="sheet"><header><small>On the ground at ${land?.strip.name ?? 'the strip'}</small><h1>Turnaround</h1><em>${s.front ? `Dust wall in ${clock(s.front.left - secs)}` : `Clock ${clock(s.t + secs)}`}</em></header>
    <blockquote><div class="face">${faceOf('Pell, ground crew')}</div><p>${w.left < 0.7 ? `${w.name} is at ${Math.round(w.left * 100)}%. I would not.` : minutesLeft(s.craft) < 3 ? 'You came in on the smell of it. Fill her up.' : 'Every job costs you seconds. The clouds are not waiting, so pick.'}<small>Pell, ground crew</small></p></blockquote>
    <div class="services">${SERVICES.map((x) => `<button data-do="pick:${x.id}" class="${picked.includes(x.id) ? 'on' : ''}"><b>${x.name}</b><span>${x.does(s)}</span><em>${x.secs} s</em></button>`).join('')}</div><footer><span>Costs ${secs} seconds</span><button class="go" data-do="done">Back in the air</button></footer></section>`, on);
}
