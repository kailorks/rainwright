// The big words in the middle: short, true, and gone in two seconds.
import { el } from './ink.js';

const WORDS = {
  flareOut: (a) => (a.mark > 0.72 ? [`Clean sowing${a.run > 1 ? ` ×${a.run}` : ''}`, `${Math.round(a.mark * 100)}% of the flare went in`, 'gold'] : a.cloud ? ['Thin sowing', `Only ${Math.round(a.mark * 100)}% went in`, 'pale'] : ['Flare wasted', 'No updraft there', 'red']),
  cloudReady: () => ['Cloud is full', 'Press X when the lane crosses the field', 'blue'],
  rainStarts: () => ['Rain!', 'On its way to the ground', 'blue'],
  cloudLetGo: () => ['It would not wait', 'The cloud opened by itself', 'red'],
  overseeded: () => ['Hail!', 'One flare too many', 'red'],
  hailFalls: () => ['Stones on the crop', 'That tower was not sown in time', 'red'],
  cleanTurn: (a) => ['Clean turn', `${a.run} so far: on speed, ball in the middle`, 'gold'],
  ring: (a) => [a.near ? 'Dead centre' : 'Through', `Ring ${a.n} of ${a.of}`, 'gold'],
  goal: (a) => [`${a.text}: done`, '+400', 'green'],
  bonus: (a) => [a.text, `Extra earned, +${a.worth}`, 'green'],
  stage: (a) => [a.name, `Leg ${a.n} of ${a.of}`, 'pale'],
  touchdown: (a) => [a.grade.word, `${a.grade.points} points · ${a.grade.rows[0].value}`, a.grade.points >= 76 ? 'green' : 'pale'],
  bolt: (a) => (a.hits ? ['Lightning strike', 'Too close to the tower', 'red'] : null),
  stall: () => ['Stall', 'Nose down, power up', 'red'],
  engineQuits: () => ['Engine quits', 'Best glide 70 knots. Fly to Copperfield', 'red'],
  frontHere: () => ['Dust wall', 'Gusts double. Get down', 'red'],
  fogLifts: () => ['Fog lifts', 'The lamps are showing', 'blue'],
  jam: () => ['Flaps jammed', 'She will roll on you', 'red'],
  offField: () => ['Off the strip', 'That was a field', 'red'],
  answered: (a) => [a.pick.label, a.byClock ? 'You let the clock decide' : 'Decided', 'pale'],
};
export function callouts(root, s) {
  const box = el('div', 'callout');
  root.append(box);
  let until = 0;
  const show = ([big, small, tint], secs = 2.4) => { box.className = `callout ${tint}`; box.innerHTML = `<b>${big}</b><span>${small}</span>`; void box.offsetWidth; box.classList.add('on'); until = s.t + secs; };
  s.news.read((what, about) => { const w = WORDS[what]?.(about); if (w) show(w); });
  return { tick: () => { if (s.t > until) box.classList.remove('on'); }, show };
}
