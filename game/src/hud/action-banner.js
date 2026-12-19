// One line, always the next useful thing to do.
import { el, write } from './ink.js';
import { minutesLeft } from '../flight/fuel-burn-and-range.js';

export function nextThing(s) {
  const { craft, working: c, sowing: q } = s, { spec } = craft, goal = s.reading?.[s.stage]?.goals.find((g) => !g.done && !g.standing)?.goal, [slow, fast] = spec.sow;
  if (craft.stalled) return ['Stall: push W, full throttle', 'red'];
  if (craft.onGround && goal?.type !== 'land') return craft.kt < spec.stallKt + 4 ? ['Hold Shift for full throttle', ''] : ['Pull S to lift off', 'gold'];
  if (craft.dead) return [`No engine: hold ${spec.refKt + 5}-${spec.refKt + 15} knots and turn for the strip`, 'red'];
  if (s.approach && (goal?.type === 'land' || s.goingTo)) return s.approach.out < 260 ? ['Throttle closed, ease the nose up', 'gold'] : craft.flaps < 0.4 ? ['Press F for flaps', ''] : [`Hold ${spec.refKt}-${spec.refKt + 10} knots down the slope`, ''];
  if (craft.onGround) return ['Hold B to brake', ''];
  if (s.goingTo) return [`Go to ${s.goingTo.name}`, 'blue'];
  if (goal?.type === 'rings') return ['Fly through the gold rings', 'gold'];
  if (goal?.type === 'land') return [minutesLeft(craft) < 3 ? 'Fuel is low: pick the nearest strip' : 'Job done: take her home', 'blue'];
  if (!c) return ['Look for a cloud upwind of the job', ''];
  if (c.phase === 'raining') return ['Stay out from under the rain', 'blue'];
  if (c.phase === 'ready') return s.forecast?.best?.share > 0.6 ? ['Lane is on the field: press X now', 'gold'] : ['Cloud is full: wait for the lane to cross the field', 'blue'];
  if (!q?.inReach) return [c.kind.id === 'fog' ? 'Fly low over the fog bank' : 'Join the rings under the cloud', 'gold'];
  if (q.right < 1) return ['Wrong salt: press Q', 'red'];
  if (craft.kt > fast) return [`Too fast, the smoke is shearing: ${slow}-${fast} knots`, 'red'];
  if (craft.kt < slow) return [`Too slow: ${slow}-${fast} knots`, 'red'];
  if (q.lean < 0.5) return [`Bank ${spec.bank[0]}-${spec.bank[1]}° round the core`, ''];
  const place = c.kind.id === 'fog' ? 'over the fog' : 'in the updraft';
  return s.flares.length ? [`On speed, ${place}: hold it there`, 'gold'] : [`On speed, ${place}: Space lights a flare`, 'gold'];
}
export function actionBanner(root) {
  const box = el('div', 'banner');
  root.append(box);
  return (s) => { const [text, tint] = nextThing(s); write(box, text); box.dataset.tint = tint; };
}
