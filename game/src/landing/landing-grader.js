// Every touchdown is read like a sentence: how fast it came down, where, how straight, how level, at what speed.
import { clamp } from '../core/numbers.js';
import { stripFrame } from '../world/lie-of-the-land.js';

export function gradeLanding(touch, craft, bounced) {
  const strip = touch.strip, [along, across] = stripFrame(strip, touch.x, touch.z);
  const end = along * touch.way + strip.length / 2, ref = craft.spec.refKt;
  const rows = [
    { name: 'Sink', value: `${Math.round(touch.sinkFpm)} ft/min`, good: clamp(1.15 - touch.sinkFpm / 620) },
    { name: 'Centreline', value: `${Math.abs(across).toFixed(1)} m ${across < 0 ? 'left' : 'right'}`, good: clamp(1.1 - Math.abs(across) / 11) },
    { name: 'Touchdown', value: `${Math.max(0, Math.round(end))} m in`, good: clamp(1.15 - Math.abs(end - 110) / 330) },
    { name: 'Speed', value: `${Math.round(touch.kt)} kt, want ${ref - 8}`, good: clamp(1.15 - Math.abs(touch.kt - (ref - 8)) / 26) },
    { name: 'Wings', value: `${Math.abs(touch.bank).toFixed(1)}° bank`, good: clamp(1.1 - Math.abs(touch.bank) / 14) },
  ];
  const points = Math.round(((rows[0].good * 3 + rows[1].good * 2 + rows[2].good * 2 + rows[3].good + rows[4].good) / 9) * 100 * (bounced ? 0.85 : 1));
  const word = points >= 90 ? 'Feather landing' : points >= 76 ? 'Clean landing' : points >= 58 ? 'Firm landing' : 'Rough landing';
  return { rows, points, word, strip, bounced };
}
