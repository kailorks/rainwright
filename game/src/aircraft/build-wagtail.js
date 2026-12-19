// Wagtail 2 from the wheels up: round cowl, high braced wing, big glasshouse, racks under the trailing edge.
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from '../../vendor/three.module.min.js';
import { loft, metal, skin, strut, wheel, wing } from './sheet-metal.js';
import { flareRack, hinge, propeller } from './moving-parts.js';

export const glass = () => new MeshStandardMaterial({ color: '#9fd6e6', roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.55 });

export function buildWagtail({ paint }) {
  const g = new Group(), body = new MeshStandardMaterial({ map: skin(paint.body, paint.trim, { stripe: null }), roughness: 0.4 }), plain = metal(paint.body), trim = metal(paint.trim), steel = metal('#cfd5da', { metalness: 0.5 }), pale = metal(paint.belly);
  g.add(new Mesh(loft([[-3.25, 0.5, 0.52, 0, 2], [-3.1, 0.72, 0.72, 0, 2], [-2.3, 0.78, 0.78, 0, 2.1], [-1.9, 0.74, 0.76, 0, 2.6], [-0.9, 0.72, 0.95, 0.12, 3.2], [0.6, 0.68, 0.9, 0.1, 3], [2, 0.42, 0.56, 0.12, 2.6], [3.6, 0.2, 0.3, 0.22, 2.2], [4.15, 0.06, 0.2, 0.28, 2]]), body));
  const cowl = new Mesh(loft([[-3.3, 0.56, 0.56, 0, 2], [-3.16, 0.8, 0.8, 0, 2], [-2.42, 0.85, 0.85, 0, 2], [-2.3, 0.8, 0.8, 0, 2]]), trim), dark = new Mesh(new CylinderGeometry(0.58, 0.58, 0.1, 20).rotateX(Math.PI / 2), metal('#20202a'));
  dark.position.z = -3.28; g.add(cowl, dark);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, c = new Mesh(new CylinderGeometry(0.1, 0.1, 0.26, 8).rotateZ(Math.PI / 2 + a), steel); c.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, -3.33); c.rotation.z = a; g.add(c); }
  const stripe = new Mesh(loft([[-2.3, 0.80, 0.16, -0.12, 3], [-0.9, 0.745, 0.17, -0.12, 3], [0.6, 0.70, 0.15, -0.06, 3], [2, 0.44, 0.1, 0.06, 3], [3.8, 0.17, 0.05, 0.22, 3]]), trim); g.add(stripe);
  g.add(new Mesh(loft([[-1.75, 0.5, 0.06, 0.78, 3], [-1.15, 0.64, 0.36, 1.0, 3.4], [0.35, 0.62, 0.36, 1.0, 3.4], [1.5, 0.34, 0.1, 0.78, 3]]), glass()));
  for (const x of [-0.6, 0.6]) g.add(strut([x, 0.75, -1.62], [x, 1.32, -0.98], 0.045, plain), strut([x, 0.8, -0.2], [x, 1.32, -0.2], 0.045, plain), strut([x, 0.75, 1.15], [x, 1.32, 0.4], 0.045, plain));
  const upper = new MeshStandardMaterial({ map: skin(paint.body, paint.trim, { text: '', stripe: 0.02, seams: 12 }), roughness: 0.45 });
  g.add(new Mesh(wing([[-5.7, 1.62, -0.78, 1.12, 0.9], [-5.2, 1.58, -1.0, 1.42], [0, 1.36, -1.05, 1.62, 1.15], [5.2, 1.58, -1.0, 1.42], [5.7, 1.62, -0.78, 1.12, 0.9]]), upper));
  const aileron = [-1, 1].map((k) => { const h = hinge(new Mesh(wing([[k * 5.3, 1.585, 0.32, 0.42, 0.5], [k * 3.1, 1.49, 0.42, 0.44, 0.5]].sort((a, b) => a[0] - b[0])), trim), k * 4.2, 1.54, 0.36); g.add(h.g); return h; });
  const flap = [-1, 1].map((k) => { const h = hinge(new Mesh(wing([[k * 3.0, 1.48, 0.43, 0.46, 0.5], [k * 0.75, 1.39, 0.48, 0.48, 0.5]].sort((a, b) => a[0] - b[0])), pale), k * 1.9, 1.44, 0.46); g.add(h.g); return h; });
  for (const k of [-1, 1]) g.add(strut([k * 0.62, -0.5, -0.75], [k * 3.1, 1.46, -0.72], 0.085, pale), strut([k * 0.62, -0.5, -0.25], [k * 3.1, 1.46, 0.0], 0.07, pale), strut([k * 2, 0.6, -0.72], [k * 2, 1.4, -0.4], 0.035, pale));
  const racks = [-1, 1].map((k) => { const r = flareRack(k * 3.15, 1.22, 0.62, 2.1); g.add(r.g); return r; });
  g.add(new Mesh(wing([[-2.05, 0.42, 3.25, 0.5, 0.7], [0, 0.4, 3.0, 0.75, 0.8], [2.05, 0.42, 3.25, 0.5, 0.7]]), plain));
  const elevator = hinge(new Mesh(wing([[-2.05, 0.42, 3.78, 0.42, 0.5], [0, 0.4, 3.78, 0.5, 0.5], [2.05, 0.42, 3.78, 0.42, 0.5]]), trim), 0, 0.42, 3.78); g.add(elevator.g);
  const fin = new Mesh(wing([[0, 0, 2.85, 1.0, 0.7], [1.5, 0, 3.45, 0.62, 0.7]]).rotateZ(Math.PI / 2), plain); fin.position.y = 0.35; g.add(fin);
  const tail = new Mesh(wing([[-0.1, 0, 3.86, 0.62, 0.6], [1.62, 0, 4.02, 0.5, 0.6]]).rotateZ(Math.PI / 2), trim), rudder = hinge(tail, 0, 0.35, 3.9, 'y'); tail.position.y = 0; g.add(rudder.g);
  for (const k of [-1, 1]) g.add(strut([k * 0.5, -0.65, -1.5], [k * 1.15, -1.12, -1.5], 0.08, trim), wheel(k * 1.2, -1.14, -1.5, 0.4, paint.belly));
  g.add(wheel(0, -0.35, 3.9, 0.15, paint.belly));
  const prop = propeller(0, 0, -3.5, 1.32, paint); g.add(prop.g);
  const lampL = new Mesh(new BoxGeometry(0.12, 0.1, 0.3), metal('#ff3b30', { emissive: '#ff2a20', emissiveIntensity: 1.6 })), lampR = new Mesh(new BoxGeometry(0.12, 0.1, 0.3), metal('#36e27a', { emissive: '#18d060', emissiveIntensity: 1.6 }));
  lampL.position.set(-5.74, 1.64, -0.3); lampR.position.set(5.74, 1.64, -0.3); g.add(lampL, lampR);
  return { g, prop, aileron, flap, elevator, rudder, racks, nose: [0, 0.2, -3], eye: [0, 0.98, -0.42] };
}
