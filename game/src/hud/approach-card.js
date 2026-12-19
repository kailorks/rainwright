// On final: the slope lamps, the line, and five things that should be true.
import { checkStable } from '../landing/stable-approach-check.js';
import { el, write } from './ink.js';

export function approachCard(root) {
  const box = el('section', 'card approach');
  root.append(box);
  return (s) => {
    const a = s.approach, wants = s.goingTo || s.reading?.[s.stage]?.goals.some((g) => g.goal.type === 'land');
    box.hidden = !a || !wants;
    if (box.hidden) return;
    const list = checkStable(s.craft, a), ok = list.filter((x) => x.ok).length, tall = Math.max(-1, Math.min(1, (a.angle - 5) / 3)), side = Math.max(-1, Math.min(1, a.across / (20 + a.out * 0.1)));
    write(box, `<header><small>Final approach · ${a.strip.name}</small><h2>Runway ${a.number}</h2></header><div class="papi">${[0, 1, 2, 3].map((i) => `<i class="${i < a.whites ? 'w' : 'r'}"></i>`).join('')}<b>${a.whites > 2 ? 'Too high' : a.whites < 2 ? 'Too low' : 'On the slope'}</b></div>
      <svg class="cross" viewBox="0 0 200 92"><path d="M80 90 96 14h8l16 76z" fill="#3a3f78"/><path d="M100 20v66" stroke="#fff4dc" stroke-width="2" stroke-dasharray="7 6"/><path d="M14 46h172" stroke="#8f94bd" stroke-dasharray="3 5"/><g transform="translate(${(100 + side * 78).toFixed(0)} ${(46 - tall * 34).toFixed(0)})"><path d="M-26 0h52M0-10v16M-8 6h16" stroke="#ffc928" stroke-width="5" stroke-linecap="round"/></g></svg>
      <ul class="stable">${list.map((x) => `<li class="${x.ok ? 'ok' : ''}">${x.name}</li>`).join('')}</ul><p class="verdict ${ok >= 4 ? 'go' : ''}">${ok >= 4 ? 'Stable: continue' : a.out < 700 ? 'Not stable: go around' : `${ok} of 5 so far`}</p>`);
  };
}
