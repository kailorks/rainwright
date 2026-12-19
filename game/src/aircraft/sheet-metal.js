// The workshop: lofted bodies, airfoil wings, struts, wheels and painted skins that the aeroplanes are built from.
import { BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Quaternion, SRGBColorSpace, TorusGeometry, Vector3 } from '../../vendor/three.module.min.js';

export const metal = (color, more = {}) => new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.08, ...more });

// stations: [z, half width, half height, centre y, squareness]
export function loft(stations, around = 20) {
  const P = [], U = [], I = [], n = stations.length;
  stations.forEach(([z, w, h, y, sq = 2.4], i) => {
    for (let k = 0; k <= around; k++) {
      const a = (k / around) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 2 / sq;
      P.push(Math.sign(c) * Math.abs(c) ** p * w, y + Math.sign(s) * Math.abs(s) ** p * h, z); U.push(k / around, i / (n - 1));
    }
  });
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < around; k++) { const a = i * (around + 1) + k, b = a + around + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  return finish(P, U, I);
}

// a wing from root to tip; sections: [x, y, z of leading edge, chord, thickness]
export function wing(sections) {
  const foil = [[1, 0], [0.7, 0.055], [0.35, 0.1], [0.12, 0.085], [0.02, 0.035], [0, 0], [0.03, -0.028], [0.2, -0.045], [0.6, -0.025], [1, 0]], P = [], U = [], I = [], m = foil.length;
  for (const [x, y, z, chord, thick = 1] of sections) foil.forEach(([u, v]) => { P.push(x, y + v * chord * thick, z + u * chord); U.push(Math.abs(x) / 7, u); });
  for (let i = 0; i < sections.length - 1; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = a + m; I.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const i of [0, sections.length - 1]) for (let k = 1; k < m - 2; k++) I.push(i * m, i * m + k, i * m + k + 1);
  const g = finish(P, U, I);
  return g;
}
function finish(P, U, I) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeVertexNormals();
  return g;
}

export function strut(from, to, r, paint) {
  const a = new Vector3(...from), b = new Vector3(...to), m = new Mesh(new CylinderGeometry(r, r, a.distanceTo(b), 6), paint);
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.sub(a).normalize()));
  m.scale.z = 0.55;
  return m;
}
export function wheel(x, y, z, r, trim) {
  const g = new Group(), tyre = new Mesh(new TorusGeometry(r * 0.72, r * 0.3, 8, 18).rotateY(Math.PI / 2), metal('#25252d', { roughness: 0.9 })), hub = new Mesh(new CylinderGeometry(r * 0.5, r * 0.5, r * 0.4, 12).rotateZ(Math.PI / 2), metal(trim));
  g.add(tyre, hub); g.position.set(x, y, z);
  return g;
}

// skin with panel seams, rivets, a stripe and a registration
export function skin(base, trim, { text = '', stripe = 0.5, wide = 1024, high = 512, big = 150, at = [0.5, 0.5], turn = 0, seams = 9 } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = wide; c.height = high;
  g.fillStyle = base; g.fillRect(0, 0, wide, high);
  if (stripe !== null) { g.fillStyle = trim; g.fillRect(0, high * stripe, wide, high * 0.13); g.globalAlpha = 0.9; g.fillRect(0, high * (stripe + 0.16), wide, high * 0.025); g.globalAlpha = 1; }
  g.strokeStyle = 'rgba(40,20,30,0.28)'; g.lineWidth = 2; g.fillStyle = 'rgba(40,20,30,0.25)';
  for (let i = 1; i < seams; i++) { const x = (i / seams) * wide; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, high); g.stroke(); for (let y = 8; y < high; y += 18) g.fillRect(x + 5, y, 2.4, 2.4); }
  g.beginPath(); g.moveTo(0, high * 0.32); g.lineTo(wide, high * 0.32); g.stroke();
  if (text) { g.save(); g.translate(wide * at[0], high * at[1]); g.rotate(turn); g.font = `900 ${big}px "Sofia Condensed", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = trim; g.fillText(text, 0, 0); g.restore(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}
