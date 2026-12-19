// The cloud you are working: how full, how well you are sowing it, and where its rain would fall.
import { FT } from '../core/numbers.js';
import { SALTS } from '../seeding/cloud-kinds.js';
import { el, write } from './ink.js';

const mark = (n, v) => `<li class="${v > 0.75 ? 'good' : v > 0.4 ? 'fair' : 'poor'}"><span>${n}</span><i style="--v:${v.toFixed(2)}"></i></li>`;
const note = (c) => (c.kind.id === 'hail' && c.hailIn > 0 && c.phase === 'growing' ? `Stones in ${Math.ceil(c.hailIn)} s` : c.phase === 'raining' ? `Raining · ${Math.ceil(c.rainLeft)} s left` : c.kind.id === 'fog' ? 'On the runway' : `Base ${Math.round((c.base * FT) / 10) * 10} ft`);
export function cloudCard(root) {
  const box = el('section', 'card cloud');
  root.append(box);
  return (s) => {
    const c = s.working, landing = s.reading?.[s.stage]?.goals.some((g) => ['land', 'takeoff', 'rings'].includes(g.goal.type) && !g.done);
    box.hidden = !c || landing || Boolean(s.goingTo && s.approach);
    if (box.hidden) return;
    const pct = Math.round(c.sown * 100), top = c.kind.hailAt * 100 + 10, q = s.sowing, f = s.forecast, ready = c.phase === 'ready', raining = c.phase === 'raining', hit = Math.round(Math.min(1, f?.best?.share ?? 0) * 100);
    write(box, `<header><small>${note(c)}</small><h2>${c.kind.name}</h2></header>
      <div class="sown ${c.overdone ? 'over' : ready ? 'ready' : ''}" style="--p:${Math.min(100, (pct / top) * 100)}%;--full:${(100 / top) * 100}%;--hail:${((c.kind.hailAt * 100) / top) * 100}%"><u></u><b>${pct}% sown</b>${c.kind.rainR ? '<s>hail</s>' : ''}</div>
      ${raining || !q ? '' : `<ul class="marks">${mark('Speed', q.speed)}${mark('Bank', q.lean)}${mark('Distance', q.ring)}${mark('Height', q.height)}</ul>`}
      ${q && q.right < 1 && !raining ? `<p class="warn">Wants ${SALTS[c.kind.wants].name.toLowerCase()}: press Q</p>` : ''}
      ${f ? `<p class="lane ${hit > 60 ? 'hit' : ''}"><span>${raining ? 'Falling on' : 'Rain would land on'}</span><b>${f.best ? `${f.best.field.name} ${hit}%` : 'nobody yet'}</b></p>` : ''}
      ${ready ? '<p class="press"><kbd>X</kbd> Let it rain</p>' : ''}`);
  };
}
