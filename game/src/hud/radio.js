// Voices: the bureau, the villages and the ground crew, reacting to what you actually did.
import { el } from './ink.js';
import { faceOf } from './faces.js';

const ODILE = 'Odile Marsh', PELL = 'Pell, ground crew';
const LINES = {
  airborne: [PELL, 'Wheels off. She sounds better than she has any right to.'],
  flareOut: (a) => (a.run === 3 ? [ODILE, 'Three clean ones. Keep that bank and do not touch anything.'] : a.mark < 0.25 && a.cloud ? [ODILE, 'That one blew away. Slow down, tuck in, try again.'] : null),
  cloudReady: [ODILE, 'She is full. Watch the lane on the ground and open her when it crosses the field.'],
  rainStarts: [ODILE, 'There it goes. The wind has the last word now.'],
  overseeded: [ODILE, 'Too much! That is hail now. Get out from under it.'],
  bolt: (a) => (a.hits ? [PELL, 'I saw that bolt from here. Read me your engine.'] : null),
  lateCloud: (a) => [ODILE, `Something small is building upwind of ${a.label}. It will have to do.`],
  engineQuits: [PELL, 'That is the pump. Best glide is seventy. I am opening the hangar doors.'],
  frontNear: (a) => ['Bram Ocotillo', a.left > 60 ? 'Wall is two minutes out. I can taste it.' : a.left > 30 ? 'One minute. If you are not turning home, turn home.' : 'Thirty seconds. Flaps, throttle, prayer.'],
  fogLifts: ['Dr. Ines Vale', 'I can see lamps. I can see actual lamps. Keep going.'],
  ice: [ODILE, 'You are picking up ice. T for the boots, or get low and warm.'],
  jam: [PELL, 'Your flaps are stuck. Hold some stick against it and fly her wide.'],
  goal: (a) => (a.text.startsWith('Water') ? [ODILE, `${a.text.replace('Water ', '')} is green. They are out there dancing in it.`] : null),
  rackEmpty: [PELL, 'That rack is empty. Land anywhere and I will reload you.'],
  edge: [ODILE, 'You are leaving the basin. The rain is back the other way.'],
  touchdown: (a) => (a.grade.points >= 90 ? [PELL, 'Did you land? I was listening and I missed it.'] : a.grade.points < 58 ? [PELL, 'I will get the big spanner.'] : null),
};
export function radio(root, s) {
  const box = el('section', 'radio');
  root.append(box);
  let until = 0;
  const say = ([who, text], secs = 7) => { box.innerHTML = `<div class="face">${faceOf(who)}</div><div><small>${who}</small><p>${text}</p></div>`; box.hidden = false; until = s.t + secs; };
  s.news.read((what, about) => { const l = typeof LINES[what] === 'function' ? LINES[what](about) : LINES[what]; if (l && !(what === 'flareOut' && s.t < until - 3)) say(l); });
  say([s.spec.who, s.spec.says], 11);
  return { tick: () => { if (s.t > until) box.hidden = true; }, say };
}
