// Bellwether: two wings, a forest of struts, a barrel of an engine and an open back seat full of flares.
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from '../../vendor/three.module.min.js';
import { loft, metal, skin, strut, wheel, wing } from './sheet-metal.js';
import { flareRack, hinge, propeller } from './moving-parts.js';
import { glass } from './build-wagtail.js';

export function buildBellwether({ paint }) {
  const g = new Group(), plain = metal(paint.body), trim = metal(paint.trim), steel = metal('#cfd5da', { metalness: 0.5 }), fabric = new MeshStandardMaterial({ map: skin(paint.trim, paint.body, { stripe: 0.02, seams: 14 }), roughness: 0.6 });
  g.add(new Mesh(loft([[-3.5, 0.6, 0.62, 0, 2], [-3.3, 0.95, 0.95, 0, 2], [-2.3, 1.0, 1.0, 0, 2.1], [-1.2, 0.86, 1.02, 0, 2.8], [0.8, 0.8, 1.0, 0, 2.8], [2.6, 0.46, 0.6, 0.12, 2.5], [4.5, 0.12, 0.28, 0.3, 2]]), plain));
  g.add(new Mesh(loft([[-2.2, 1.015, 0.2, -0.1, 3], [-1.2, 0.885, 0.2, -0.1, 3], [0.8, 0.82, 0.18, -0.06, 3], [2.6, 0.48, 0.1, 0.08, 3]]), trim));
  const ring = new Mesh(loft([[-3.62, 0.72, 0.72, 0, 2], [-3.4, 1.02, 1.02, 0, 2], [-2.75, 1.06, 1.06, 0, 2], [-2.6, 0.98, 0.98, 0, 2]]), trim), dark = new Mesh(new CylinderGeometry(0.72, 0.72, 0.1, 20).rotateX(Math.PI / 2), metal('#20202a')); dark.position.z = -3.56; g.add(ring, dark);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, c = new Mesh(new CylinderGeometry(0.12, 0.12, 0.34, 8), steel); c.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, -3.62); c.rotation.z = a - Math.PI / 2; g.add(c); }
  g.add(new Mesh(loft([[-0.75, 0.46, 0.06, 1.0, 3], [-0.35, 0.56, 0.34, 1.22, 3], [0.9, 0.52, 0.3, 1.18, 3], [1.7, 0.3, 0.08, 0.98, 3]]), glass()));
  const top = 2.35, low = -0.62, at = -1.75;
  for (const [y, span] of [[top, 6.3], [low, 5.7]]) g.add(new Mesh(wing([[-span, y + 0.18, at + 0.25, 1.2, 0.9], [-span + 0.5, y + 0.16, at, 1.65], [0, y, at, 1.75], [span - 0.5, y + 0.16, at, 1.65], [span, y + 0.18, at + 0.25, 1.2, 0.9]]), fabric));
  for (const k of [-1, 1]) for (const x of [2.2, 4.7]) g.add(strut([k * x, low + 0.12, at + 0.35], [k * x, top + 0.08, at + 0.35], 0.06, plain), strut([k * x, low + 0.12, at + 1.25], [k * x, top + 0.08, at + 1.25], 0.06, plain), strut([k * x, low + 0.12, at + 0.35], [k * (x - 2), top, at + 0.35], 0.018, steel));
  for (const k of [-1, 1]) g.add(strut([k * 0.6, 0.8, at + 0.3], [k * 0.8, top, at + 0.3], 0.05, plain), strut([k * 0.6, 0.8, at + 1.4], [k * 0.8, top, at + 1.3], 0.05, plain));
  const aileron = [-1, 1].map((k) => { const h = hinge(new Mesh(wing([[k * 5.6, top + 0.17, at + 1.6, 0.42, 0.5], [k * 3.2, top + 0.1, at + 1.66, 0.44, 0.5]].sort((a, b) => a[0] - b[0])), plain), k * 4.4, top + 0.13, at + 1.62); g.add(h.g); return h; });
  const flap = [-1, 1].map((k) => { const h = hinge(new Mesh(wing([[k * 3.1, low + 0.1, at + 1.68, 0.46, 0.5], [k * 0.95, low + 0.03, at + 1.72, 0.46, 0.5]].sort((a, b) => a[0] - b[0])), plain), k * 2, low + 0.06, at + 1.7); g.add(h.g); return h; });
  const racks = [-1, 1].map((k) => { const r = flareRack(k * 3.5, low - 0.12, at + 1.9, 2.8, 8); g.add(r.g); return r; });
  g.add(new Mesh(wing([[-2.4, 0.5, 3.6, 0.6, 0.7], [0, 0.46, 3.3, 0.85, 0.8], [2.4, 0.5, 3.6, 0.6, 0.7]]), fabric));
  const elevator = hinge(new Mesh(wing([[-2.4, 0.5, 4.22, 0.5, 0.5], [0, 0.46, 4.2, 0.55, 0.5], [2.4, 0.5, 4.22, 0.5, 0.5]]), plain), 0, 0.5, 4.2); g.add(elevator.g);
  const fin = new Mesh(wing([[0, 0, 3.2, 1.1, 0.7], [1.7, 0, 3.9, 0.7, 0.7]]).rotateZ(Math.PI / 2), plain); fin.position.y = 0.4; g.add(fin);
  const rudder = hinge(new Mesh(wing([[0.2, 0, 4.3, 0.75, 0.6], [2.1, 0, 4.5, 0.6, 0.6]]).rotateZ(Math.PI / 2), trim), 0, 0.2, 4.34, 'y'); g.add(rudder.g);
  for (const k of [-1, 1]) g.add(strut([k * 0.6, -0.9, -1.7], [k * 1.2, -1.1, -1.7], 0.09, plain), wheel(k * 1.25, -1.08, -1.7, 0.46, paint.trim));
  g.add(wheel(0, -0.2, 4.3, 0.17, paint.trim));
  const prop = propeller(0, 0, -3.85, 1.55, paint); g.add(prop.g);
  const lamps = [[-6.35, '#ff2a20'], [6.35, '#18d060']].map(([x, c]) => { const m = new Mesh(new BoxGeometry(0.12, 0.12, 0.3), metal(c, { emissive: c, emissiveIntensity: 1.6 })); m.position.set(x, top + 0.2, at + 0.8); return m; }); g.add(...lamps);
  return { g, prop, aileron, flap, elevator, rudder, racks, nose: [0, 0.2, -3.2], eye: [0, 1.22, 0.25] };
}
