// The slip ball and the judge behind it: a clean, balanced turn held at sowing speed earns its keep.
import { clamp } from '../core/numbers.js';

export function watchDiscipline(craft, dt) {
  const bank = Math.abs(craft.bankDeg), [slow, fast] = craft.spec.sow, [flat, steep] = craft.spec.bank;
  const balanced = Math.abs(craft.slipDeg) < 3.5, onSpeed = craft.kt >= slow && craft.kt <= fast;
  const turning = !craft.onGround && bank >= flat && bank <= steep;
  craft.onSpeed = onSpeed;
  craft.cleanFor = turning && balanced && onSpeed ? craft.cleanFor + dt : Math.max(0, craft.cleanFor - dt * 3);
  if (craft.cleanFor > 5) {
    craft.cleanFor = 0;
    craft.cleanTurns++;
    craft.news.tell('cleanTurn', { run: craft.cleanTurns });
  }
  craft.discipline = clamp(craft.discipline + (turning && balanced && onSpeed ? 0.012 : bank > 60 || craft.stalled ? -0.05 : 0) * dt);
}
