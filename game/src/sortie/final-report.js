// Adds up a sortie: what it earned, how it was flown, which seal it takes home.
import { wholeness } from '../damage/airframe-damage.js';
import { settleWagers } from './wagers-settled.js';

export function writeReport(s) {
  const won = s.over.won, wagers = settleWagers(s), land = s.landings[s.landings.length - 1], whole = wholeness(s.craft), greened = s.thirst.greened();
  const sow = s.sowMarks.length ? s.sowMarks.reduce((a, b) => a + b, 0) / s.sowMarks.length : 0;
  const lines = [
    ['Jobs done', s.score],
    ['Land turned green', Math.round(greened * 90)],
    ['Sowing', Math.round(sow * 600)],
    ['Landing', won && land ? land.points * 8 : 0],
    ['Airframe', won ? Math.round(whole * 400) : 0],
    ...s.extras.filter((e) => won && e.standing && e.done).map((e) => [e.text, e.worth]),
    ...wagers.filter((w) => won && w.won).map((w) => [w.name, w.worth]),
  ];
  const score = lines.reduce((a, l) => a + l[1], 0), bonuses = s.extras.filter((e) => e.done).length;
  const quality = (land?.points ?? 0) * 0.35 + whole * 25 + sow * 25 + (s.extras.length ? bonuses / s.extras.length : 1) * 15;
  const seal = !won ? 0 : quality >= 82 ? 3 : quality >= 60 ? 2 : 1;
  return {
    id: s.spec.id, name: s.spec.name, won, over: s.over, lines, score, seal, quality, credits: Math.round(score * (won ? 0.25 : 0.1)), greened, whole, t: s.t, sow, landing: land,
    bestLanding: Math.max(0, ...s.landings.map((l) => l.points)), softest: Math.min(9999, ...s.touches.map((x) => x.sinkFpm)), bestSow: s.bestSow, cleanTurns: s.craft.cleanTurns,
    wagers: won ? wagers.filter((w) => w.won).map((w) => w.id) : [], jam: Boolean(s.craft.jam), promises: s.promises ?? 0, tamed: s.sky.cells.filter((c) => c.kind.id === 'hail' && c.tamed).length, choices: s.choices, mm: s.millimetres,
  };
}
