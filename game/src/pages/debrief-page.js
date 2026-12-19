// What happened: the whole flight drawn, the land before and after, the landing read line by line, and the sums.
import { clock } from '../core/numbers.js';
import { drawFlightChart } from './flight-chart.js';
import { drawLand } from './land-picture.js';
import { nextTimeAdvice } from './next-time-advice.js';
import { seal, showPage } from './page-frame.js';

const HOW = ['', 'it rained', 'well flown', 'beautifully flown'];
const bar = (good) => `<i style="--v:${good.toFixed(2)}"></i>`;
const landingTable = (l) => (l ? `<caption>${l.word} <b>${l.points}</b></caption>${l.rows.map((r) => `<tr><td>${r.name}</td><td>${r.value}</td><td>${bar(r.good)}</td></tr>`).join('')}` : '<caption>No landing this time</caption>');
const sumsTable = (r) => `${r.lines.filter((x) => x[1]).slice(0, 7).map(([name, v]) => `<tr><td>${name}</td><td>${v.toLocaleString('en')}</td></tr>`).join('')}<tr class="sum"><td>${r.newBest ? 'New best' : 'Score'}</td><td>${r.score.toLocaleString('en')}</td></tr><tr><td>Credits</td><td>+${r.credits.toLocaleString('en')}</td></tr>`;

export function debriefPage(root, s, report, on) {
  const { won } = report, title = won ? `${s.spec.name}: ${HOW[report.seal]}` : s.over.title;
  const calls = report.choices.slice(0, 3).map((c) => `<span><small>${c.title}</small><b>${c.pick}</b></span>`).join('');
  const feats = report.feats.slice(0, 3).map((f) => `<span class="feat"><small>New feat</small><b>${f.name}</b></span>`).join('');
  showPage(root, 'debrief', `<section class="sheet ${won ? '' : 'lost'}">
    <header><small>${s.spec.daily ? 'Sortie of the day' : `Sortie ${s.number} of 12`} · ${clock(report.t)} in the air</small><h1>${title}</h1>${seal(report.seal)}</header>
    ${won ? '' : `<p class="why"><b>${s.over.why}</b> ${s.over.next}</p>`}
    <canvas class="chart" width="1150" height="258"></canvas>
    <div class="three">
      <div><figure><div><canvas width="262" height="166"></canvas><figcaption>Before</figcaption></div><div><canvas width="262" height="166"></canvas><figcaption>After: ${report.greened.toFixed(1)} km² ${s.spec.winter ? 'under snow' : 'green'}</figcaption></div></figure>
      <p class="advice"><b>Next time</b> ${won ? nextTimeAdvice(report) : s.over.next}</p></div>
      <table class="landing">${landingTable(report.landing)}</table><table class="sums">${sumsTable(report)}</table>
    </div>
    <footer>${calls || feats ? `<p class="calls">${calls}${feats}</p>` : ''}<button data-do="season">Season</button><button data-do="hangar">Hangar</button><button data-do="again">Fly it again</button>${won && !s.spec.daily && s.number < 12 ? '<button class="go" data-do="next">Next sortie</button>' : ''}</footer></section>`, on);
  const [big, before, after] = root.querySelectorAll('canvas');
  drawFlightChart(big, s);
  drawLand(before, s.spec.basin);
  drawLand(after, s.spec.basin, { thirst: s.thirst, winter: s.spec.winter });
}
