// The card that will not wait: two answers, both reasonable, one clock.
import { el, write } from './ink.js';

const opt = (n, o) => `<button data-n="${n}"><kbd>${n}</kbd><span><b>${o.label}</b><small>${o.cost}</small></span></button>`;
export function decisionCard(root, answer) {
  const box = el('section', 'card decide');
  root.append(box);
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (b) answer(Number(b.dataset.n)); });
  return (s) => {
    const d = s.decision;
    box.hidden = !d;
    if (d) write(box, `<header><small>Your call</small><em>${Math.ceil(d.left)}</em><h2>${d.title}</h2></header><p>${d.say}</p>${opt(1, d.one)}${opt(2, d.two)}`);
  };
}
