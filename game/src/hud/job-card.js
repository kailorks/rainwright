// The clipboard: what this leg asks for, what is ticked, and the extras worth chasing.
import { el, write } from './ink.js';

const row = (g, worth) => `<li class="${g.failed ? 'lost' : g.done && !g.standing ? 'done' : g.standing ? 'keep' : ''}"><i></i><span>${g.text}</span><b>${worth ? `+${worth}` : g.now}</b>${g.part !== undefined && !g.done ? `<u style="width:${Math.round(g.part * 100)}%"></u>` : ''}</li>`;
export function jobCard(root) {
  const box = el('section', 'card jobs');
  root.append(box);
  return (s) => {
    const read = s.reading;
    if (!read) return;
    const at = Math.min(s.stage, read.length - 1), legs = read.map((r, i) => `<em class="${i < s.stage ? 'past' : i === at ? 'now' : ''}">${i < s.stage ? '✓ ' : ''}${r.name}</em>`).join('');
    write(box, `<header><small>Sortie ${s.spec.daily ? 'of the day' : `${s.number} of 12`} · ${s.spec.kind}</small><h2>${s.spec.name}</h2></header><p class="legs">${legs}</p><ul>${read[at].goals.map((g) => row(g)).join('')}</ul><h3>Extras</h3><ul class="extra">${s.extras.map((g) => row(g, g.worth)).join('')}${s.wagers.map((w) => `<li class="keep"><i></i><span>${w.name}</span><b>+${w.worth}</b></li>`).join('')}</ul>`);
  };
}
