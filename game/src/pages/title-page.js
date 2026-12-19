import { REFITS } from '../career/refits.js';
import { FEATS } from '../career/feats.js';
import { SEASON, STAGES } from '../sorties/season.js';
import { showPage } from './page-frame.js';

export function titlePage(root, log, on) {
  const flown = Object.keys(log.best).length;
  showPage(root, 'title', `<div class="name"><h1>Rainwright</h1><p>You don't carry the mail.<br>You carry the rain.</p>
    <nav><button class="go" data-do="play">${flown ? `Fly sortie ${Math.min(12, flown + 1)}` : 'Fly your first rain'}</button><button data-do="season">Season</button><button data-do="daily">Today's sky</button><button data-do="hangar">Hangar</button><button data-do="logbook">Logbook</button><button data-do="help">How to fly</button></nav></div>
    <p class="counts"><b>${SEASON.length}</b> sorties <b>${STAGES}</b> legs <b>3</b> basins <b>3</b> aircraft <b>5</b> cloud kinds <b>7</b> in-flight decisions <b>${REFITS.length}</b> refits <b>${FEATS.length}</b> feats</p>`, on);
}
