// Puts the whole display together and keeps it the right size for the window.
import { clock } from '../core/numbers.js';
import { actionBanner } from './action-banner.js';
import { approachCard } from './approach-card.js';
import { callouts } from './callouts.js';
import { cloudCard } from './cloud-card.js';
import { decisionCard } from './decision-card.js';
import { drawHeading, drawHeight, drawSpeed } from './heading-speed-height.js';
import { drawLabels } from './labels-in-the-world.js';
import { drawTray } from './instrument-tray.js';
import { el, write } from './ink.js';
import { jobCard } from './job-card.js';
import { radio } from './radio.js';

export function stageSize() { const k = Math.min(innerWidth / 1280, innerHeight / 800); return { k, w: innerWidth / k, h: innerHeight / k }; }
const KEYS = [['W', 'S', 'nose'], ['A', 'D', 'bank'], ['Shift', 'Z', 'throttle'], ['Space', 'flare'], ['Q', 'salt'], ['X', 'rain'], ['F', 'flaps'], ['B', 'brake'], ['C', 'view']];

export function raiseHud(root, s, answer) {
  root.innerHTML = ''; root.hidden = false;
  const canvas = el('canvas', 'glass'), g = canvas.getContext('2d');
  root.append(canvas);
  const banner = actionBanner(root), jobs = jobCard(root), cloud = cloudCard(root), final = approachCard(root), decide = decisionCard(root, answer), voice = radio(root, s), calls = callouts(root, s), score = el('div', 'purse'), wall = el('div', 'wall');
  const keys = el('p', 'keys', KEYS.map((k) => `<span>${k.slice(0, -1).map((c) => `<kbd>${c}</kbd>`).join('')}${k[k.length - 1]}</span>`).join(''));
  root.append(score, wall, keys);
  let slow = 0;
  return {
    voice, calls,
    draw(camera, t, inside) {
      const { k, w, h } = stageSize(), px = Math.min(devicePixelRatio || 1, 1.5) * k;
      if (canvas.width !== Math.round(w * px) || canvas.height !== Math.round(h * px)) { canvas.width = Math.round(w * px); canvas.height = Math.round(h * px); }
      g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, w, h);
      root.classList.toggle('inside', inside);
      drawLabels(g, w, h, s, camera, inside);
      drawHeading(g, w / 2, 14, s); drawSpeed(g, 336, h * 0.43, s); drawHeight(g, w - 428, h * 0.43, s);
      if (!inside) drawTray(g, w, h, s, t);
      calls.tick(); voice.tick();
      if (t < slow) return;
      slow = t + 0.08;
      banner(s); jobs(s); cloud(s); final(s); decide(s);
      write(score, `<b>${s.score.toLocaleString('en')}</b><span>${s.cleanSows > 1 ? `clean sowing ×${s.cleanSows}` : `${s.thirst.greened().toFixed(1)} km² green`}</span>`);
      wall.hidden = !s.front || s.front.here;
      if (s.front) { write(wall, `<small>Dust wall in</small><b>${clock(s.front.left)}</b>`); wall.classList.toggle('near', s.front.left < 75); }
    },
  };
}
