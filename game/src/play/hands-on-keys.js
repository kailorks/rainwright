// Keys, mouse and wheel turned into what the pilot wants. Ctrl is left alone: Ctrl+W would close the window.
import { handsOff } from '../flight/pilot-controls.js';

const HELD = { KeyW: 'down', ArrowUp: 'down', KeyS: 'up', ArrowDown: 'up', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Comma: 'yawL', Period: 'yawR', ShiftLeft: 'more', ShiftRight: 'more', KeyE: 'more', KeyZ: 'less', KeyB: 'brake' };
export function takeControls(canvas, settings, press) {
  const held = {}, out = handsOff(), look = { x: 0, y: 0 }, stick = { on: false, x: 0, y: 0 };
  let wheel = 0, dragging = false, asleep = true;
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
    if (HELD[e.code]) held[HELD[e.code]] = true;
    if (!e.repeat) press(e.code);
  });
  addEventListener('keyup', (e) => { if (HELD[e.code]) held[HELD[e.code]] = false; });
  addEventListener('blur', () => { for (const k in held) held[k] = false; press('Blur'); });
  canvas.addEventListener('wheel', (e) => { wheel -= Math.sign(e.deltaY) * 0.1; }, { passive: true });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => { if (asleep) return; if (e.button === 0) press('Space'); else dragging = true; });
  addEventListener('mouseup', () => { dragging = false; });
  addEventListener('mousemove', (e) => {
    if (dragging) { look.x = Math.max(-3.1, Math.min(3.1, look.x + e.movementX * 0.006)); look.y = Math.max(-0.4, Math.min(1.2, look.y + e.movementY * 0.004)); }
    stick.x = (e.clientX / innerWidth) * 2 - 1; stick.y = (e.clientY / innerHeight) * 2 - 1;
  });
  return {
    look, stick,
    sleep: (v) => { asleep = v; },
    read(dt) {
      const flip = settings.invert ? -1 : 1, soft = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.06) ** 1.4 * 1.5;
      out.pitch = ((held.up ? 1 : 0) - (held.down ? 1 : 0)) * flip; out.roll = (held.right ? 1 : 0) - (held.left ? 1 : 0); out.yaw = (held.yawR ? 1 : 0) - (held.yawL ? 1 : 0);
      if (stick.on && !dragging) { if (!out.roll) out.roll = Math.max(-1, Math.min(1, soft(stick.x))); if (!out.pitch) out.pitch = Math.max(-1, Math.min(1, soft(stick.y) * flip)); }
      out.throttle = (held.more ? 1 : 0) - (held.less ? 1 : 0); out.brake = Boolean(held.brake);
      if (wheel) { const s = Math.sign(wheel) * Math.min(Math.abs(wheel), dt * 1.2); out.throttle += s / dt / 0.55; wheel -= s; }
      if (!dragging) { look.x *= Math.exp(-dt * 3); look.y *= Math.exp(-dt * 3); }
      return out;
    },
  };
}
