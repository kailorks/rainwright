// The bureau's inks and lettering, shared by every dial, card and chart.
export const INK = { night: '#1b2047', deep: '#12163a', cream: '#fff4dc', paper: '#f7e8c8', gold: '#ffc928', rain: '#4c8dff', sky: '#bfe0ff', leaf: '#4fc06a', red: '#ff5240', dim: '#8f94bd' };
export const FACE = '"Sofia Extra Condensed", "Arial Narrow", sans-serif';
export const word = (g, text, x, y, size, color = INK.cream, { align = 'center', weight = 800, base = 'middle' } = {}) => { g.font = `${weight} ${size}px ${FACE}`; g.textAlign = align; g.textBaseline = base; g.fillStyle = color; g.fillText(text, x, y); };
export function pill(g, x, y, w, h, r, color) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = color; g.fill(); }
export const el = (tag, cls, html = '') => { const n = document.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };
export const write = (node, html) => { if (node.was !== html) { node.was = html; node.innerHTML = html; } };
