// The extras: none of them is needed to pass, all of them are how you get good.
import { wholeness } from '../damage/airframe-damage.js';
import { clock } from '../core/numbers.js';

export const stayWhole = { read: (g, s) => ({ text: `Bring her home ${Math.round(g.over * 100)}% whole`, done: wholeness(s.craft) >= g.over, standing: true, failed: wholeness(s.craft) < g.over, now: `${Math.round(wholeness(s.craft) * 100)}%` }) };
export const keepFuel = { read: (g, s) => ({ text: `${Math.round(g.over * 100)}% fuel in reserve`, done: s.craft.fuel / s.craft.spec.tank >= g.over, standing: true, failed: s.craft.fuel / s.craft.spec.tank < g.over, now: `${Math.round((s.craft.fuel / s.craft.spec.tank) * 100)}%` }) };
export const sowClean = { read: (g, s) => ({ text: `${g.n} clean sowings in a row`, done: s.bestSow >= g.n, now: `${Math.min(s.bestSow, g.n)}/${g.n}` }) };
export const beatTheClock = { read: (g, s) => ({ text: `Home inside ${clock(g.under)}`, done: s.t <= g.under, standing: true, failed: s.t > g.under, now: clock(Math.max(0, g.under - s.t)) }) };
export const flySober = { read: (g, s) => ({ text: `${g.n} clean turns`, done: s.craft.cleanTurns >= g.n, now: `${Math.min(s.craft.cleanTurns, g.n)}/${g.n}` }) };
