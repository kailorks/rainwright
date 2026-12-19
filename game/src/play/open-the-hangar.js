// Carries you between the pages and the air.
import { AIRCRAFT } from '../aircraft/hangar-list.js';
import { openSound } from '../audio/engine-wind-and-weather.js';
import { keepLogbook, openLogbook, writeUp } from '../career/logbook.js';
import { REFITS } from '../career/refits.js';
import { runServices } from '../career/turnaround-service.js';
import { answer } from '../decisions/ask-the-pilot.js';
import { handsOff } from '../flight/pilot-controls.js';
import { raiseHud, stageSize } from '../hud/heads-up.js';
import { briefingPage } from '../pages/briefing-page.js';
import { debriefPage } from '../pages/debrief-page.js';
import { hangarPage } from '../pages/hangar-page.js';
import { helpPage } from '../pages/help-page.js';
import { logbookPage } from '../pages/logbook-page.js';
import { seasonPage } from '../pages/season-page.js';
import { titlePage } from '../pages/title-page.js';
import { turnaroundPage } from '../pages/turnaround-page.js';
import { lightFlare } from '../seeding/flare-racks.js';
import { pressOpen } from '../sortie/fly-the-sortie.js';
import { writeReport } from '../sortie/final-report.js';
import { newSortie } from '../sortie/new-sortie.js';
import { todaysForecast } from '../sorties/daily-forecast.js';
import { SEASON } from '../sorties/season.js';
import { newBot } from '../stage/bot-pilot.js';
import { photographScene } from '../stage/photo-scenes.js';
import { takeControls } from './hands-on-keys.js';
import { openStage } from './play-loop.js';

export async function openGame() {
  const canvas = document.getElementById('view'), hudRoot = document.getElementById('hud'), page = document.getElementById('page'), log = openLogbook(), sound = openSound(log.settings), stage = openStage(canvas);
  const now = { sortie: null, hud: null, mode: 'title', view: 'chase', bot: null, number: 1, spec: SEASON[0] };
  await Promise.all(['900 20px "Sofia Extra Condensed"', '700 20px "Sofia Condensed"', '400 20px "Young Serif"'].map((f) => document.fonts.load(f)));
  const fit = () => { const { k, w, h } = stageSize(); for (const r of [hudRoot, page]) Object.assign(r.style, { width: `${w}px`, height: `${h}px`, transform: `scale(${k})` }); };
  addEventListener('resize', fit); fit();
  const quality = () => (log.settings.quality === 'fine' ? 2 : 1);

  const press = (code) => {
    const s = now.sortie;
    if (code === 'Blur') { if (now.mode === 'air' && !s.over) pause(); return; }
    if (now.mode === 'paused' && (code === 'Escape' || code === 'KeyP')) return resume();
    if (now.mode !== 'air' || !s) return;
    const { craft } = s, act = {
      Space: () => lightFlare(s), KeyQ: () => { s.salt = s.salt === 'salt' ? 'silver' : 'salt'; s.news.tell('salt', { salt: s.salt }); }, KeyX: () => pressOpen(s), Enter: () => pressOpen(s),
      KeyF: () => { craft.flapsAsked = Math.min(1, craft.flapsAsked + 0.5); }, KeyV: () => { craft.flapsAsked = Math.max(0, craft.flapsAsked - 0.5); }, KeyT: () => { if (craft.bootsLeft > 0 && craft.boots <= 0) { craft.bootsLeft--; craft.boots = 4; now.hud.calls.show(['Boots', `${craft.bootsLeft} left`, 'blue']); } },
      KeyC: () => { now.view = now.view === 'chase' ? 'inside' : 'chase'; stage.cut(); }, KeyM: () => { controls.stick.on = !controls.stick.on; now.hud.calls.show([controls.stick.on ? 'Mouse flying on' : 'Mouse flying off', 'M to swap', 'pale']); }, KeyH: () => hudRoot.classList.toggle('showkeys'),
      Digit1: () => answer(s, 1), Digit2: () => answer(s, 2), KeyP: pause, Escape: pause,
    }[code];
    act?.();
  };
  const controls = takeControls(canvas, log.settings, press);

  function set(key, v) {
    if (key === 'sound') sound.louder(Number(v)); else if (key === 'fine') log.settings.quality = v ? 'fine' : 'auto'; else log.settings[key] = v;
    if (now.sortie) now.sortie.shake = log.settings.shake ? 1 : 0;
    keepLogbook(log);
  }
  const base = { back: () => title(), set, season: () => season(), hangar: () => hangar(), logbook: () => { hideAir(); now.mode = 'page'; logbookPage(page, log, base); }, help: () => { now.mode = 'page'; helpPage(page, log, base); }, craft: (id) => { log.craft = id; keepLogbook(log); } };
  const hideAir = () => { hudRoot.hidden = true; controls.sleep(true); };

  function backdrop(spec, craftId = log.craft) { // the bot flies behind the title
    const s = newSortie({ ...spec, start: { x: -420, z: 960, up: 290, heading: 40, kt: 78 } }, { craftId, refits: log.refits });
    for (const g of s.stages[0].goals) { g.done = true; g.next = 99; }
    for (const f of s.land.fields) for (let i = 0; i < 30; i++) s.thirst.rain(f.x + (s.roll() - 0.5) * 500, f.z + (s.roll() - 0.5) * 420, 480, 0.06); // the vale as it could be
    now.sortie = s; now.bot = newBot(s); now.view = 'circle'; stage.put(s, quality());
  }
  function title() {
    hideAir(); now.mode = 'title';
    if (!now.bot) backdrop(SEASON[0]);
    titlePage(page, log, { ...base, play: () => brief(Math.min(11, Object.keys(log.best).length)), daily: () => { now.spec = todaysForecast(); now.number = 1; briefing(); } });
  }
  const season = () => { hideAir(); now.mode = 'page'; seasonPage(page, log, { ...base, pick: (i) => brief(Number(i)) }); };
  const hangar = () => {
    hideAir(); now.mode = 'page'; backdrop(SEASON[0]);
    hangarPage(page, log, { ...base, craft: (id) => { log.craft = id; keepLogbook(log); hangar(); }, buy: (id) => { const r = REFITS.find((x) => x.id === id); if (!r || log.refits.includes(id) || log.credits < r.cost) return; log.credits -= r.cost; log.refits.push(id); keepLogbook(log); sound.start(); sound.chord([659, 880, 1318]); hangar(); } });
  };
  const brief = (i) => { now.number = i + 1; now.spec = SEASON[i]; briefing(); };
  const briefing = () => { hideAir(); now.mode = 'page'; if (!AIRCRAFT.find((a) => a.id === log.craft && Object.keys(log.best).length >= a.needs)) log.craft = 'wagtail'; briefingPage(page, now.spec, now.number, log, { ...base, back: season, fly: () => fly(), craft: (id) => { log.craft = id; keepLogbook(log); briefing(); } }); };

  function fly() {
    sound.start();
    const s = newSortie(now.spec, { craftId: log.craft, refits: log.refits, number: now.number });
    Object.assign(now, { sortie: s, bot: null, mode: 'air', view: 'chase', picked: [], left: 0, serviced: -1 });
    s.shake = log.settings.shake ? 1 : 0;
    stage.put(s, quality()); now.hud = raiseHud(hudRoot, s, (n) => answer(s, n)); sound.listen(s);
    hudRoot.classList.toggle('showkeys', now.number === 1 || log.flown < 2);
    page.hidden = true; controls.sleep(false);
  }
  function pause() { if (now.mode !== 'air') return; now.mode = 'paused'; controls.sleep(true); helpPage(page, log, { ...base, resume, again: fly, quit: () => { now.bot = null; title(); } }, true); }
  function resume() { now.mode = 'air'; page.hidden = true; controls.sleep(false); }

  function turnaround() {
    now.mode = 'ground'; controls.sleep(true);
    const s = now.sortie, draw = () => turnaroundPage(page, s, now.picked, {
      pick: (id) => { now.picked = now.picked.includes(id) ? now.picked.filter((x) => x !== id) : [...now.picked, id]; draw(); },
      done: () => { const secs = runServices(s, now.picked); s.t += secs; if (s.front) s.front.left -= secs; for (const c of s.sky.cells) if (c.hailIn > 0) c.hailIn = Math.max(1, c.hailIn - secs); s.goingTo = null; s.asked.bingo = false; now.serviced = s.landings.length; now.picked = []; resume(); },
    });
    const c = s.craft; now.picked = [c.fuel / c.spec.tank < 0.6 && 'fuel', Math.min(...Object.values(c.parts)) < 0.7 && 'mend', c.racks.salt + c.racks.silver < 6 && 'load'].filter(Boolean);
    draw();
  }
  function debrief() {
    const s = now.sortie, report = writeUp(log, writeReport(s));
    hideAir(); now.mode = 'page'; now.view = 'circle';
    debriefPage(page, s, report, { ...base, again: fly, next: () => brief(now.number) });
  }

  const idle = handsOff();
  if (await photographScene({ stage, hudRoot, page, log, now, fly, pages: { season, hangar, briefing, title, debrief, turnaround } })) return;
  let last = performance.now();
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000), s = now.sortie; last = t;
    const moving = now.mode === 'air' || (now.bot && ['title', 'page'].includes(now.mode));
    stage.frame(dt, { hands: now.bot ? now.bot.hands() : s?.over ? idle : now.mode === 'air' ? controls.read(dt || 0.016) : idle, view: now.view, look: controls.look, moving, quality: log.settings.quality });
    if (now.mode === 'air' || now.mode === 'paused' || now.mode === 'ground') now.hud?.draw(stage.camera, stage.t, now.view === 'inside');
    sound.follow(s, now.mode === 'air');
    if (now.bot && s.over) backdrop(SEASON[0]);
    if (now.mode === 'air') {
      if (s.over) { now.left += dt; if (now.left > (s.over.won ? 2.6 : 3.2)) debrief(); } else if (s.atRest > 1.4 && s.t > 8 && now.serviced !== s.landings.length && s.landings.length && s.reading[s.stage]?.goals.some((g) => !g.done && !g.standing)) turnaround();
    }
    requestAnimationFrame(loop);
  };
  title();
  requestAnimationFrame(loop);
  window.rainwright = { now, log, stage };
}
