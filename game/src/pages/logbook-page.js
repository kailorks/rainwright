import { FEATS } from '../career/feats.js';
import { sealsOf } from '../career/logbook.js';
import { SEASON } from '../sorties/season.js';
import { seal, showPage } from './page-frame.js';

export function logbookPage(root, log, on) {
  showPage(root, 'logbook', `<section class="sheet"><header><h1>Logbook</h1><p>${log.flown} sorties flown · ${sealsOf(log)} stars · ${log.greened.toFixed(1)} km² turned green</p></header><div class="two"><table>${SEASON.map((s, i) => { const b = log.best[s.id]; return `<tr><td>${i + 1}</td><td>${s.name}</td><td>${b ? b.score.toLocaleString('en') : 'not flown'}</td><td>${seal(b?.seal ?? 0)}</td></tr>`; }).join('')}</table>
    <ul class="feats">${FEATS.map((f) => `<li class="${log.feats.includes(f.id) ? 'won' : ''}"><b>${f.name}</b><span>${f.does}</span></li>`).join('')}</ul></div><footer><button data-do="back">Back</button></footer></section>`, on);
}
