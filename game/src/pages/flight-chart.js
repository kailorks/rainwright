// The flight recorder's chart: height over the real ground, speed inside its sowing band, and what happened when.
import { clock, FT } from '../core/numbers.js';

const TROUBLE = ['stall', 'overseeded', 'bolt', 'jam', 'engineQuits'], LEFT = 46, FLOOR = 30, HEADROOM = 96;

export function drawFlightChart(canvas, s) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height, { rows, marks } = s.recorder;
  const end = Math.max(30, s.t), top = Math.max(...rows.map((r) => r.alt), 200) * 1.16;
  const across = (t) => LEFT + (t / end) * (w - LEFT - 16), up = (metres) => h - FLOOR - (metres / top) * (h - HEADROOM), upKt = (kt) => h - FLOOR - (kt / 190) * (h - HEADROOM);
  const say = (text, x, y, color, align = 'left', size = 18) => { g.font = `800 ${size}px "Sofia Extra Condensed"`; g.textAlign = align; g.fillStyle = color; g.fillText(text, x, y); };
  const trace = (pick, color, wide) => { g.beginPath(); rows.forEach((r) => g.lineTo(across(r.t), pick(r))); g.strokeStyle = color; g.lineWidth = wide; g.lineJoin = 'round'; g.stroke(); };

  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#24306e'); sky.addColorStop(1, '#4a6db8');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let feet = 0; feet / FT < top; feet += 500) {
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(LEFT, up(feet / FT), w - LEFT - 16, 1);
    say(feet, LEFT - 6, up(feet / FT) + 6, '#cfdcff', 'right');
  }

  g.beginPath(); g.moveTo(LEFT, h - FLOOR);
  rows.forEach((r) => g.lineTo(across(r.t), up(r.ground)));
  g.lineTo(across(rows[rows.length - 1]?.t ?? 0), h - FLOOR); g.fillStyle = '#c98b3f'; g.fill();

  const [slow, fast] = s.craft.spec.sow;
  g.fillStyle = 'rgba(255,201,40,.2)'; g.fillRect(LEFT, upKt(fast), w - LEFT - 16, upKt(slow) - upKt(fast));
  trace((r) => upKt(r.kt), '#ffc928', 2.5);
  trace((r) => up(r.alt), '#ffffff', 5);

  const taken = [150, -99, -99]; // where each row of labels is free again; the first starts after the legend
  for (const m of marks) {
    const r = rows[Math.min(rows.length - 1, Math.round(m.t))];
    if (!r) continue;
    const x = across(m.t), bad = TROUBLE.includes(m.kind), row = taken.findIndex((until) => until < x - 4);
    g.font = '800 18px "Sofia Extra Condensed"';
    const long = g.measureText(m.text).width + 10, left = Math.min(w - long, x + 4);
    if (row >= 0 && !(m.kind === 'flareOut' && row > 0)) {
      taken[row] = left + long;
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x, 14 + row * 19, 1.5, Math.max(0, up(r.alt) - 14 - row * 19));
      say(m.text, left, 26 + row * 19, bad ? '#ff9a88' : m.kind === 'rainStarts' ? '#a9ccff' : '#fff');
    }
    g.beginPath(); g.arc(x, up(r.alt), 6, 0, 7);
    g.fillStyle = bad ? '#ff5240' : m.kind === 'flareOut' ? '#ffc928' : '#8ff0a0'; g.fill();
    g.strokeStyle = '#1b2047'; g.lineWidth = 2; g.stroke();
  }
  for (let t = 0; t <= end; t += end > 400 ? 120 : 60) say(clock(t), across(t), h - 9, '#1b2047', 'center');
  say('Height, feet', LEFT + 10, 26, '#fff', 'left', 20);
  say('Speed, in its band', LEFT + 10, 47, '#ffc928', 'left', 20);
}
