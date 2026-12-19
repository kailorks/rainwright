// Small arithmetic every part of the game shares.
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (lo, hi, v) => { const t = clamp((v - lo) / (hi - lo)); return t * t * (3 - 2 * t); };
export const toward = (v, goal, step) => (v < goal ? Math.min(goal, v + step) : Math.max(goal, v - step));
export const KT = 1.94384, FT = 3.28084, NM = 1852, DEG = 180 / Math.PI;
export const turnBetween = (from, to) => ((to - from + 540) % 360) - 180;
export const clock = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
export const three = (deg) => String(((Math.round(deg) % 360) + 360) % 360 || 360).padStart(3, '0');
