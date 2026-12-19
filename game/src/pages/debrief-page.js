// What happened: the flight recorder's chart, the land before and after, the sums, and the landing read line by line.
import { clock } from '../core/numbers.js';
import { drawLand } from './land-picture.js';
import { seal, showPage } from './page-frame.js';

function chart(c, s) {
  const g = c.getContext('2d'), w = c.width, h = c.height, rows = s.recorder.rows, end = Math.max(30, s.t), top = Math.max(...rows.map((r) => r.alt), 200) * 1.16, X = (t) => 46 + (t / end) * (w - 62), Y = (m) => h - 30 - (m / top) * (h - 74), put = (text, x, y, size, color, align = 'left') => { g.font = `800 ${size}px "Sofia Extra Condensed"`; g.textAlign = align; g.fillStyle = color; g.fillText(text, x, y); };
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#24306e'); sky.addColorStop(1, '#4a6db8'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let m = 0; m < top; m += 100) { g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(46, Y(m), w - 62, 1); if (m % 200 === 0) put(`${Math.round((m * 3.28) / 100) * 100}`, 40, Y(m) + 6, 18, '#cfdcff', 'right'); }
  g.beginPath(); g.moveTo(X(0), h - 30); rows.forEach((r) => g.lineTo(X(r.t), Y(r.ground))); g.lineTo(X(rows[rows.length - 1]?.t ?? 0), h - 30); g.fillStyle = '#c98b3f'; g.fill();
  const line = (pick, color, wide, dash = []) => { g.beginPath(); rows.forEach((r) => g.lineTo(X(r.t), pick(r))); g.strokeStyle = color; g.lineWidth = wide; g.setLineDash(dash); g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); };
  const [a, b] = s.craft.spec.sow, K = (k) => h - 30 - (k / 190) * (h - 74); g.fillStyle = 'rgba(255,201,40,.2)'; g.fillRect(46, K(b), w - 62, K(a) - K(b));
  line((r) => K(r.kt), '#ffc928', 2.5); line((r) => Y(r.alt), '#ffffff', 5);
  let last = -999, tier = 0;
  for (const m of s.recorder.marks) { const r = rows[Math.min(rows.length - 1, Math.round(m.t))]; if (!r) continue; const x = X(m.t), bad = ['stall', 'overseeded', 'bolt', 'jam', 'engineQuits'].includes(m.kind); if (x - last < 82) tier = (tier + 1) % 3; else tier = 0; last = x; if (m.kind !== 'flareOut' || tier === 0) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x, 28 + tier * 17, 1.5, Y(r.alt) - 28 - tier * 17); put(m.text, Math.min(w - 96, x + 4), 26 + tier * 17, 18, bad ? '#ff9a88' : m.kind === 'rainStarts' ? '#a9ccff' : '#fff'); } g.beginPath(); g.arc(x, Y(r.alt), 6, 0, 7); g.fillStyle = bad ? '#ff5240' : m.kind === 'flareOut' ? '#ffc928' : '#8ff0a0'; g.fill(); g.strokeStyle = '#1b2047'; g.lineWidth = 2; g.stroke(); }
  for (let t = 0; t <= end; t += end > 400 ? 120 : 60) put(clock(t), X(t), h - 9, 18, '#1b2047', 'center'); put('Height, feet', 50, h - 38, 18, '#fff'); put('Speed, with the sowing band', 140, h - 38, 18, '#ffc928');
}
export function debriefPage(root, s, report, on) {
  const l = report.landing, won = report.won;
  showPage(root, 'debrief', `<section class="sheet ${won ? '' : 'lost'}"><header><small>${s.spec.daily ? 'Sortie of the day' : `Sortie ${s.number} of 12`} · ${clock(report.t)} in the air</small><h1>${won ? `${s.spec.name}: ${['', 'it rained', 'well flown', 'beautifully flown'][report.seal]}` : s.over.title}</h1>${seal(report.seal)}</header>
    ${won ? '' : `<p class="why"><b>${s.over.why}</b> ${s.over.next}</p>`}
    <canvas class="chart" width="1150" height="270"></canvas>
    <div class="three"><figure><div><canvas width="262" height="166"></canvas><figcaption>Before</figcaption></div><div><canvas width="262" height="166"></canvas><figcaption>After: ${report.greened.toFixed(1)} km² ${s.spec.winter ? 'under snow' : 'green'}</figcaption></div></figure>
    <table class="landing">${l ? `<caption>${l.word} · ${l.points}</caption>${l.rows.map((r) => `<tr><td>${r.name}</td><td>${r.value}</td><td><i style="--v:${r.good}"></i></td></tr>`).join('')}` : '<caption>No landing this time</caption>'}</table>
    <table class="sums">${report.lines.filter((x) => x[1]).slice(0, 7).map(([n, v]) => `<tr><td>${n}</td><td>${v.toLocaleString('en')}</td></tr>`).join('')}<tr class="sum"><td>${report.newBest ? 'New best' : 'Score'}</td><td>${report.score.toLocaleString('en')}</td></tr><tr><td>Credits</td><td>+${report.credits.toLocaleString('en')}</td></tr></table></div>
    ${report.feats.length ? `<p class="newfeats">${report.feats.map((f) => `<span><b>${f.name}</b> ${f.does}</span>`).join('')}</p>` : ''}
    <footer><button data-do="season">Season</button><button data-do="hangar">Hangar</button><button data-do="again">Fly it again</button>${won && !s.spec.daily && s.number < 12 ? '<button class="go" data-do="next">Next sortie</button>' : ''}</footer></section>`, on);
  const [big, before, after] = root.querySelectorAll('canvas');
  chart(big, s); drawLand(before, s.spec.basin); drawLand(after, s.spec.basin, { thirst: s.thirst, winter: s.spec.winter });
}
