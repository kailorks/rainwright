// When it goes wrong, say exactly what happened and what would have saved it.
import { KT } from '../core/numbers.js';

export function explainTouch(t, craft) {
  if (t.water) return { title: 'Into the water', why: `Touched the water at ${Math.round(t.kt)} knots.`, next: 'Keep the altimeter above the river when you turn.' };
  if (!t.strip && t.rising > craft.v * 0.35) return { title: 'Flew into the hillside', why: `Ground rose faster than you did at ${Math.round(t.kt)} knots.`, next: 'Turn away early; a full-throttle climb gains only five metres a second.' };
  if (Math.abs(t.bank) > 24) return { title: 'Wingtip first', why: `${Math.round(Math.abs(t.bank))} degrees of bank at touchdown.`, next: 'Level the wings before the flare.' };
  if (t.sinkFpm > 1150) return { title: 'Too hard', why: `Came down at ${Math.round(t.sinkFpm)} feet a minute.`, next: 'Add power on the approach and ease the nose up over the numbers.' };
  if (t.pitch < -9) return { title: 'Nose first', why: `The nose was ${Math.round(-t.pitch)} degrees low.`, next: 'Round out sooner; look down the strip, not at it.' };
  return null;
}
export function explainBreakUp({ part, by }) {
  return { title: by === 'hail' ? 'Beaten down by hail' : by === 'lightning' ? 'Struck once too often' : 'She came apart', why: `${{ left: 'The left wing', right: 'The right wing', tail: 'The tail', engine: 'The engine' }[part] ?? 'The airframe'} took more than it had left.`, next: by === 'hail' ? 'Leave an overdone cloud at once; stones fall only underneath it.' : 'Stay a wingspan below the base of a tall cloud.' };
}
export const impactSpeed = (craft) => Math.round(craft.v * KT);
