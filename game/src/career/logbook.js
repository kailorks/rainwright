// The pilot's logbook, kept on this computer: seals, credits, refits, feats, kilometres turned green.
import { SEASON } from '../sorties/season.js';
import { FEATS } from './feats.js';

const KEY = 'rainwright-logbook-1';
const blank = () => ({ best: {}, credits: 0, refits: [], feats: [], greened: 0, flown: 0, craft: 'wagtail', daily: {}, settings: { sound: 0.7, invert: false, shake: true, quality: 'auto' } });

export function openLogbook() {
  let log = blank();
  try { const kept = JSON.parse(localStorage.getItem(KEY)); if (kept) log = { ...log, ...kept, settings: { ...log.settings, ...kept.settings } }; } catch { /* a fresh book */ }
  return log;
}
export const keepLogbook = (log) => { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch { /* flying without a book */ } };
export const unlocked = (log, i) => i === 0 || Boolean(log.best[SEASON[i - 1].id]) || Boolean(log.best[SEASON[i].id]) || i <= Object.keys(log.best).length + 1;
export const sealsOf = (log) => Object.values(log.best).reduce((a, b) => a + b.seal, 0);

export function writeUp(log, report) {
  const was = log.best[report.id] ?? log.daily[report.id];
  log.flown++;
  log.credits += report.credits;
  log.greened += report.greened;
  if (report.won && report.id.startsWith('daily')) log.daily[report.id] = { score: Math.max(report.score, was?.score ?? 0), seal: Math.max(report.seal, was?.seal ?? 0) };
  else if (report.won) log.best[report.id] = { score: Math.max(report.score, was?.score ?? 0), seal: Math.max(report.seal, was?.seal ?? 0) };
  report.newBest = report.won && report.score > (was?.score ?? 0);
  report.feats = FEATS.filter((f) => !log.feats.includes(f.id) && f.won(report, log));
  log.feats.push(...report.feats.map((f) => f.id));
  keepLogbook(log);
  return report;
}
