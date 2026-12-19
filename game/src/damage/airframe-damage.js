// Damage by part, and what each part takes with it: a wing pulls, an engine fades, a tail goes vague, wheels drag.
import { clamp } from '../core/numbers.js';

export const PARTS = { left: 'Left wing', right: 'Right wing', engine: 'Engine', tail: 'Tail', wheels: 'Wheels' };
const PULLS = { left: 'rolls left', right: 'rolls right', engine: 'power down', tail: 'sluggish nose', wheels: 'weak brakes' };

export function hurt(craft, part, amount, by) {
  const was = craft.parts[part], tough = craft.spec.tough * (1 + (craft.refits?.ribs ?? 0) * 0.35);
  craft.parts[part] = clamp(was - amount / tough);
  craft.news.tell('hurt', { part, by, left: craft.parts[part], lost: was - craft.parts[part] });
  if (craft.parts[part] <= 0 && part !== 'wheels' && !craft.wrecked) { if (part === 'engine') craft.dead = true; else { craft.wrecked = true; craft.news.tell('brokeUp', { part, by }); } }
}
export const wholeness = (craft) => Object.values(craft.parts).reduce((a, v) => a + v, 0) / 5;
export function worstPart(craft) {
  const [part, left] = Object.entries(craft.parts).sort((a, b) => a[1] - b[1])[0];
  return { part, left, name: PARTS[part], does: PULLS[part] };
}
