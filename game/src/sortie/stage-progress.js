// Ticks goals, turns stages, and knows when a sortie is won or lost.
import { readGoal } from '../goals/goal-book.js';

export function readProgress(s) {
  const stage = s.stages[s.stage];
  s.reading = s.stages.map((g, i) => (i === s.stage ? { name: g.name, goals: g.goals.map((x) => ({ goal: x, ...readGoal(x, s) })) } : { name: g.name, goals: (s.reading?.[i]?.goals ?? g.goals.map((x) => ({ goal: x, ...readGoal(x, s) }))) }));
  s.extras = s.bonus.map((x) => ({ goal: x, ...readGoal(x, s) }));
  for (const e of s.extras) if (e.done && !e.standing && !e.goal.paid) { e.goal.paid = true; s.score += e.worth; s.news.tell('bonus', { text: e.text, worth: e.worth }); if (e.goal.promised) s.promises = (s.promises ?? 0) + 1; }
  if (s.over || !stage) return;
  for (const g of s.reading.slice(0, s.stage + 1).flatMap((r) => r.goals)) {
    const now = g.goal.type === 'keepDry' ? readGoal(g.goal, s) : g;
    if (now.failed) { finish(s, false, { title: 'Sortie lost', why: now.why, next: 'Go again: the clouds start where they started.' }); return; }
    if (g.done && !g.standing && !g.goal.ticked) { g.goal.ticked = true; s.score += 400; s.news.tell('goal', { text: g.text }); }
  }
  if (s.reading[s.stage].goals.every((g) => g.done || g.standing)) {
    s.stage++;
    s.score += 250;
    if (s.stage >= s.stages.length) return finish(s, true);
    const next = s.stages[s.stage];
    if (next.twist === 'quits') { s.craft.dead = true; s.craft.sealed = true; s.news.tell('engineQuits'); }
    s.news.tell('stage', { name: next.name, n: s.stage + 1, of: s.stages.length });
  }
}

export function finish(s, won, why = null) {
  if (s.over) return;
  s.over = { won, t: s.t, ...why };
  s.news.tell('over', s.over);
}
