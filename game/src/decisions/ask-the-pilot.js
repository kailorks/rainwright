// In-flight decisions: a card with two honest answers, a clock, and something real riding on each.
import { bingoFuel } from './bingo-fuel.js';
import { dryFrontClosing } from './dry-front-closing.js';
import { hotEngine } from './hot-engine.js';
import { icyWings } from './icy-wings.js';
import { jammedFlaps } from './jammed-flaps.js';
import { oneMoreFlare } from './one-more-flare.js';
import { villageBegs } from './village-begs.js';

const CARDS = [bingoFuel, dryFrontClosing, jammedFlaps, icyWings, hotEngine, oneMoreFlare, villageBegs];

export function offerDecisions(s, dt) {
  if (s.over || s.craft.onGround) return;
  if (s.decision) {
    s.decision.left -= dt;
    if (s.decision.left <= 0) answer(s, 2, true);
    return;
  }
  s.quiet = Math.max(0, (s.quiet ?? 6) - dt);
  if (s.quiet > 0) return;
  for (const card of CARDS) {
    if (s.asked[card.id] || !card.when(s)) continue;
    s.asked[card.id] = true;
    s.decision = { id: card.id, left: card.seconds ?? 14, ...card.write(s) };
    s.news.tell('decision', { card: s.decision });
    return;
  }
}

export function answer(s, n, byClock = false) {
  const d = s.decision;
  if (!d) return;
  s.decision = null;
  s.quiet = 9;
  const pick = n === 1 ? d.one : d.two;
  pick.then?.(s);
  s.choices.push({ t: s.t, title: d.title, pick: pick.label });
  s.news.tell('answered', { title: d.title, pick, byClock });
}
