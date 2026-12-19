// Six kinds of light: each sortie is flown under one of them, and everything outdoors takes its colour from here.
import { Color } from '../../vendor/three.module.min.js';

const MOODS = {
  morning: { sun: 2.6, sky: 1.15, tint: '#fff2d6', top: 0, warm: 0, high: 0 },
  noon: { sun: 2.8, sky: 1.25, tint: '#fffaf0', top: 0, warm: -0.2, high: 0.4 },
  dawn: { sun: 2.4, sky: 1.1, tint: '#ffd9b8', top: 0.1, warm: 0.25, high: -0.12 },
  evening: { sun: 3.1, sky: 1.15, tint: '#ffd09a', top: 0.12, warm: 0.36, high: -0.08 },
  storm: { sun: 3.1, sky: 1.2, tint: '#ffdca6', top: 0.42, warm: 0.15, high: -0.06, dark: 0.3 },
  winter: { sun: 2.3, sky: 1.25, tint: '#f2f4ff', top: 0.05, warm: -0.35, high: -0.05 },
};

export function lightFor(basin, mood = 'noon') {
  const m = MOODS[mood], k = basin.look, [x, y, z] = k.sunAt;
  const top = new Color(k.sky[0]).lerp(new Color('#2b2f66'), m.top), mid = new Color(k.sky[1]).lerp(new Color(m.warm > 0 ? '#e9a58c' : '#cfe3f2'), Math.abs(m.warm)), low = new Color(k.sky[2]).lerp(new Color(m.warm > 0 ? '#ff9f5e' : '#eaf2f6'), Math.abs(m.warm));
  if (m.dark) { top.lerp(new Color('#39406e'), m.dark); mid.lerp(new Color('#8d8fb0'), m.dark); }
  return { ...m, top, mid, low, haze: new Color(k.haze).lerp(low, 0.45), sunColor: new Color(k.sun).lerp(new Color(m.tint), 0.5), shade: new Color(k.shade), at: [x, Math.max(0.16, y + m.high), z] };
}
