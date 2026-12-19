// Scenes for the camera: ?shot=name flies a real sortie with the bot to a chosen moment and holds it there.
import { SEASON } from '../sorties/season.js';
import { raiseHud } from '../hud/heads-up.js';
import { newSortie } from '../sortie/new-sortie.js';
import { tick } from '../sortie/fly-the-sortie.js';
import { newBot } from './bot-pilot.js';

// each scene: which sortie, in what, until what is true, seen from where
const SCENES = {
  // the second hail tower half sown, the far one already broken and raining over Long Acre, tanks nearly dry
  cover: {
    sortie: 5, craft: 'wagtail', view: 'chase', run: 2.2,
    begin(s) { s.pondering = true; },
    until: (s) => s.t > 104.5,
    before(s) {
      Object.assign(s, { asked: { greed: true }, decision: null, quiet: 0, wagers: [] });
      s.craft.fuel = 9.4;
      const far = s.sky.cells[2], long = s.land.fields.find((f) => f.id === 'long');
      Object.assign(far, { x: long.x - 190, z: long.z - 60, sown: 1.04, tamed: true, phase: 'raining', full: 45, rainLeft: 19, rained: 26 });
      for (let i = 0; i < 26; i++) s.thirst.rain(long.x - 60 + i * 3, long.z, 560, 0.038);
    },
  },
  final: { sortie: 2, craft: 'wagtail', view: 'inside', until: (s) => s.approach && s.approach.out < 420 && s.reading?.[s.stage]?.goals[0].goal.type === 'land' },
};

export async function photographScene({ stage, now, hudRoot, page, log, pages }) {
  const ask = new URLSearchParams(location.search), name = ask.get('shot');
  if (!name) return false;
  if (['season', 'hangar', 'briefing', 'title'].includes(name)) {
    if (ask.has('done')) SEASON.slice(0, Number(ask.get('done'))).forEach((s, i) => { log.best[s.id] = { score: 4100 + ((i * 677) % 1900), seal: 3 - (i % 3 === 1 ? 1 : 0) }; });
    now.number = Number(ask.get('sortie') ?? 1); now.spec = SEASON[now.number - 1]; pages[name]();
    for (let i = 0; i < 200 && now.bot; i++) stage.frame(0.05, { hands: now.bot.hands(), view: now.view, look: { x: 0, y: 0 }, moving: true, quality: 'fine' });
    document.body.dataset.ready = 'yes';
    return true;
  }
  const scene = { ...SCENES[name] }, number = Number(ask.get('sortie') ?? scene.sortie ?? 1), stop = Number(ask.get('t') ?? 0), later = Number(ask.get('at') ?? 0);
  const s = newSortie(SEASON[number - 1], { craftId: ask.get('craft') ?? scene.craft ?? 'wagtail', number }), view = ask.get('view') ?? scene.view ?? 'chase', hold = { x: Number(ask.get('lx') ?? scene.look?.[0] ?? 0), y: Number(ask.get('ly') ?? scene.look?.[1] ?? 0) };
  Object.assign(now, { sortie: s, number, spec: s.spec, view, mode: 'air', bot: newBot(s) });
  stage.put(s, 2); now.hud = raiseHud(hudRoot, s, () => {});
  page.hidden = true;
  scene.begin?.(s);
  const stepTo = (secs, test) => { for (let n = 0; n < secs * 60 && !test() && !s.over; n++) { tick(s, scene.hands?.(s, now.bot) ?? now.bot.hands(), 1 / 60); scene.each?.(s); } };
  if (stop) stepTo(1500, () => s.t >= stop - 1.6); else stepTo(1500, () => (later ? s.t > later : scene.until ? scene.until(s) : true));
  scene.before?.(s);
  for (let i = 0; i < (scene.run ?? 1.6) * 60; i++) { stage.frame(1 / 60, { hands: scene.hands?.(s, now.bot) ?? now.bot.hands(), view, look: hold, moving: true, quality: 'fine' }); scene.each?.(s); }
  scene.last?.(s, now);
  if (name === 'debrief' || ask.has('debrief')) { stepTo(1500, () => Boolean(s.over)); now.mode = 'page'; pages.debrief(); } else if (ask.has('ground')) { pages.turnaround(); }
  stage.frame(1 / 240, { hands: now.bot.hands(), view, look: hold, moving: false, quality: 'fine' });
  now.hud.draw(stage.camera, 900, view === 'inside');
  document.body.dataset.ready = 'yes'; document.body.dataset.t = s.t.toFixed(1);
  window.rainwright = { now, stage, s };
  return true;
}
