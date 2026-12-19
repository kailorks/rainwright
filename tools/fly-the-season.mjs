// Flies every sortie with the bot, no browser needed, and says which ones it finished.
//   node tools/fly-the-season.mjs [sortie id] [aircraft id]
import { SEASON } from '../game/src/sorties/season.js';
import { todaysForecast } from '../game/src/sorties/daily-forecast.js';
import { newSortie } from '../game/src/sortie/new-sortie.js';
import { listenForDamage, tick } from '../game/src/sortie/fly-the-sortie.js';
import { newBot } from '../game/src/stage/bot-pilot.js';
import { writeReport } from '../game/src/sortie/final-report.js';

const [only, craftId = 'wagtail', loud] = process.argv.slice(2);
let won = 0, flown = 0;
for (const [i, spec] of [...SEASON, todaysForecast('2026-12-20'), todaysForecast('2026-12-21')].entries()) {
  if (only && only !== 'all' && spec.id !== only) continue;
  const s = newSortie(spec, { craftId, number: i + 1 }), bot = newBot(s), said = [];
  listenForDamage(s);
  s.news.read((w, a) => { if (!['flareLit', 'ring', 'cleanTurn'].includes(w)) said.push(`${s.t.toFixed(0)}s ${w} ${a.text ?? a.name ?? a.grade?.points ?? a.why ?? a.card?.title ?? a.mark?.toFixed?.(2) ?? a.part ?? ''}`); });
  let next = 0;
  for (let n = 0; n < 60 * 60 * 22 && !s.over; n++) {
    tick(s, bot.hands(), 1 / 60);
    if (loud && s.t > next) { next = s.t + Number(loud); const c = s.craft; console.log(s.t.toFixed(0), `x${c.pos.x.toFixed(0)} z${c.pos.z.toFixed(0)} y${c.pos.y.toFixed(0)} agl${c.above.toFixed(0)} ${c.kt.toFixed(0)}kt hdg${c.heading.toFixed(0)} bank${c.bankDeg.toFixed(0)} pitch${c.pitchDeg.toFixed(0)} thr${c.throttle.toFixed(2)} fuel${c.fuel.toFixed(0)} sow${s.sowing?.all.toFixed(2)} cloud ${s.working?.kind.id} ${s.working?.sown.toFixed(2)} ${s.working?.phase}`); }
  }
  flown++;
  const r = s.over ? writeReport(s) : null;
  if (s.over?.won) won++;
  console.log(`${s.over?.won ? 'DONE' : 'LOST'}  ${spec.id}  ${s.t.toFixed(0)}s  stage ${s.stage}/${s.stages.length}  score ${r?.score}  seal ${r?.seal}  landing ${r?.landing?.points}  sow ${r?.sow.toFixed(2)}  green ${r?.greened.toFixed(1)}km2  whole ${r?.whole.toFixed(2)}  fuel ${(s.craft.fuel / s.craft.spec.tank).toFixed(2)} ${s.over?.why ?? ''}`);
  if (!s.over?.won || only) console.log('   ', said.slice(-45).join(' | '));
}
console.log(`${won} of ${flown} sorties finished by the bot in the ${craftId}`);
process.exitCode = won === flown ? 0 : 1;
