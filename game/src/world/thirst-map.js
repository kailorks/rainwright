// How wet every patch of the basin is, 0 to 1: rain paints it, the ground's colour and the goals read it.
import { clamp } from '../core/numbers.js';
import { REACH } from './lie-of-the-land.js';

export const CELLS = 192;
const size = (REACH * 2) / CELLS;

export function openThirstMap() {
  const wet = new Float32Array(CELLS * CELLS);
  const at = (x, z) => [clamp(Math.floor((x + REACH) / size), 0, CELLS - 1), clamp(Math.floor((z + REACH) / size), 0, CELLS - 1)];
  const around = (x, z, r, fn) => {
    const [x0, z0] = at(x - r, z - r), [x1, z1] = at(x + r, z + r);
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
      const d = Math.hypot((i + 0.5) * size - REACH - x, (j + 0.5) * size - REACH - z);
      if (d < r) fn(j * CELLS + i, d / r);
    }
  };
  return {
    wet, changed: true,
    rain(x, z, r, amount) {
      around(x, z, r, (k, far) => { wet[k] = clamp(wet[k] + amount * (1 - far * far * far)); });
      this.changed = true;
    },
    share(x, z, r) {
      let sum = 0, n = 0;
      around(x, z, r, (k) => { sum += wet[k]; n++; });
      return n ? sum / n : 0;
    },
    here(x, z) { const [i, j] = at(x, z); return wet[j * CELLS + i]; },
    greened: () => wet.reduce((a, v) => a + (v > 0.35 ? 1 : 0), 0) * size * size / 1e6,
  };
}
