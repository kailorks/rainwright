// Stormlark: a glass egg, a pusher propeller between two booms, and a wing that curls up at the ends.
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from '../../vendor/three.module.min.js';
import { loft, metal, skin, strut, wheel, wing } from './sheet-metal.js';
import { flareRack, hinge, propeller } from './moving-parts.js';
import { glass } from './build-wagtail.js';

export function buildStormlark({ paint }) {
  const g = new Group(), plain = metal(paint.body), trim = metal(paint.trim), top = new MeshStandardMaterial({ map: skin(paint.body, paint.trim, { stripe: 0.02, seams: 12 }), roughness: 0.38 });
  g.add(new Mesh(loft([[-3.9, 0.04, 0.04, -0.1, 2], [-3.5, 0.36, 0.34, -0.08, 2], [-2.6, 0.66, 0.66, 0, 2.2], [-1.4, 0.78, 0.82, 0.06, 2.4], [0.2, 0.78, 0.84, 0.1, 2.4], [1.2, 0.6, 0.62, 0.15, 2.2], [1.7, 0.36, 0.36, 0.18, 2]]), plain));
  g.add(new Mesh(loft([[-3.0, 0.3, 0.05, 0.42, 2.2], [-2.3, 0.56, 0.42, 0.58, 2.4], [-1.2, 0.62, 0.52, 0.72, 2.4], [-0.1, 0.5, 0.26, 0.82, 2.4]]), glass()));
  g.add(new Mesh(loft([[-2.9, 0.62, 0.1, -0.22, 3], [-1.4, 0.8, 0.12, -0.2, 3], [0.2, 0.8, 0.12, -0.16, 3], [1.2, 0.62, 0.08, -0.06, 3]]), trim));
  g.add(new Mesh(wing([[-6.1, 1.22, 0.1, 0.55, 0.7], [-5.5, 0.82, -0.35, 1.0], [-1.6, 0.58, -0.95, 1.6, 1.1], [0, 0.55, -1.05, 1.8, 1.2], [1.6, 0.58, -0.95, 1.6, 1.1], [5.5, 0.82, -0.35, 1.0], [6.1, 1.22, 0.1, 0.55, 0.7]]), top));
  const aileron = [-1, 1].map((k) => { const h = hinge(new Mesh(wing([[k * 5.4, 0.81, 0.6, 0.34, 0.5], [k * 3.4, 0.69, 0.5, 0.4, 0.5]].sort((a, b) => a[0] - b[0])), trim), k * 4.4, 0.76, 0.56); g.add(h.g); return h; });
  const flap = [-1, 1].map((k) => { const h = hinge(new Mesh(wing([[k * 3.3, 0.68, 0.52, 0.42, 0.5], [k * 1.9, 0.6, 0.58, 0.44, 0.5]].sort((a, b) => a[0] - b[0])), trim), k * 2.6, 0.64, 0.56); g.add(h.g); return h; });
  for (const k of [-1, 1]) {
    g.add(new Mesh(loft([[-1.5, 0.05, 0.05, 0.42, 2], [-1.1, 0.24, 0.26, 0.44, 2.2], [0.6, 0.22, 0.24, 0.5, 2.2], [3.4, 0.11, 0.15, 0.62, 2], [4.2, 0.05, 0.1, 0.66, 2]]).translate(k * 1.6, 0, 0), plain));
    const fin = new Mesh(wing([[-0.35, 0, 3.1, 0.9, 0.7], [1.35, 0, 3.5, 0.6, 0.7]]).rotateZ(Math.PI / 2), plain); fin.position.set(k * 1.6, 0.6, 0); g.add(fin);
    g.add(strut([k * 0.6, -0.5, -0.5], [k * 1.3, -1.12, -0.4], 0.08, trim), wheel(k * 1.35, -1.14, -0.4, 0.4, paint.belly));
  }
  const rudders = [-1, 1].map((k) => { const m = new Mesh(wing([[-0.25, 0, 3.98, 0.42, 0.6], [1.4, 0, 4.1, 0.36, 0.6]]).rotateZ(Math.PI / 2), trim), h = hinge(m, 0, 0, 4, 'y'); h.g.position.set(k * 1.6, 0.6, 4); m.position.set(0, 0, -4); g.add(h.g); return h; });
  g.add(new Mesh(wing([[-1.75, 1.75, 3.5, 0.55, 0.7], [1.75, 1.75, 3.5, 0.55, 0.7]]), plain));
  const elevator = hinge(new Mesh(wing([[-1.7, 1.75, 4.04, 0.4, 0.5], [1.7, 1.75, 4.04, 0.4, 0.5]]), trim), 0, 1.75, 4.04); g.add(elevator.g);
  const racks = [-1, 1].map((k) => { const r = flareRack(k * 4.1, 0.5, 0.72, 2.3, 7); g.add(r.g); return r; });
  g.add(strut([0, -0.5, -2.7], [0, -1.14, -2.8], 0.07, trim), wheel(0, -1.2, -2.8, 0.34, paint.belly));
  const pipe = [-1, 1].map((k) => { const m = new Mesh(new CylinderGeometry(0.09, 0.11, 0.7, 8).rotateX(Math.PI / 2), metal('#8d8791', { metalness: 0.6 })); m.position.set(k * 0.5, -0.3, 1.3); return m; }); g.add(...pipe);
  const prop = propeller(0, 0.18, 1.95, 1.3, paint, 1); g.add(prop.g);
  const lamps = [[-6.12, '#ff2a20'], [6.12, '#18d060']].map(([x, c]) => { const m = new Mesh(new BoxGeometry(0.1, 0.12, 0.3), metal(c, { emissive: c, emissiveIntensity: 1.6 })); m.position.set(x, 1.22, 0.35); return m; }); g.add(...lamps);
  return { g, prop, aileron, flap, elevator, rudder: { set: (a) => rudders.forEach((r) => r.set(a)) }, racks, nose: [0, 0.2, 1.4], eye: [0, 0.86, -1.75] };
}
