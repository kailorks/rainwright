// The warning before the drop: buffet first, then the nose falls through and a wing may go with it.
import { ease } from '../core/numbers.js';
import { STALL_AT } from './lift-and-drag.js';

export function feelStall(craft, angle, kt) {
  craft.buffet = craft.onGround ? 0 : ease(STALL_AT - 0.06, STALL_AT + 0.02, angle);
  const gone = !craft.onGround && (angle > STALL_AT || kt < craft.spec.stallKt * (1 - craft.flaps * 0.14) * 0.86);
  if (gone && craft.above > 6 && !craft.stalled && craft.age - (craft.lastStall ?? -9) > 5) { craft.lastStall = craft.age; craft.news.tell('stall'); }
  craft.stalled = gone;
  return gone ? { pitch: -0.75, roll: Math.sin(craft.age * 2.3) * 0.5 } : { pitch: 0, roll: 0 };
}
