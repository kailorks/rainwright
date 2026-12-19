// Propellers, hinges and flare racks: the pieces that answer when you do something.
import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial } from '../../vendor/three.module.min.js';
import { metal } from './sheet-metal.js';

export function propeller(x, y, z, r, paint, way = -1) {
  const g = new Group(), blades = new Group(), disc = new Mesh(new CircleGeometry(r, 36), new MeshBasicMaterial({ color: '#fff3df', transparent: true, opacity: 0.16, side: 2, depthWrite: false }));
  for (let i = 0; i < 3; i++) { const b = new Mesh(new BoxGeometry(0.17, r, 0.05).translate(0, r / 2, 0), metal('#2c2c36')), tip = new Mesh(new BoxGeometry(0.175, r * 0.13, 0.055).translate(0, r * 0.93, 0), metal('#ffd23e')); const arm = new Group(); arm.add(b, tip); arm.rotation.z = (i * Math.PI * 2) / 3; blades.add(arm); }
  const nose = new Mesh(new ConeGeometry(0.26, 0.55, 14).rotateX(way * Math.PI / 2), metal(paint.trim)); nose.position.z = way * 0.25;
  g.add(blades, disc, nose); g.position.set(x, y, z);
  return { g, spin(rpm, dt) { blades.rotation.z += rpm * dt * 42; blades.visible = true; disc.material.opacity = 0.05 + rpm * 0.16; } };
}

export function hinge(mesh, x, y, z, axis = 'x') {
  const g = new Group(); g.position.set(x, y, z); mesh.position.set(-x, -y, -z); g.add(mesh);
  return { g, set: (a) => { g.rotation[axis] = a; } };
}

// a comb of flare tubes hung behind the trailing edge
export function flareRack(x, y, z, wide, many = 6) {
  const g = new Group(), rail = new Mesh(new BoxGeometry(wide, 0.09, 0.12), metal('#33364a')), tubes = [];
  g.add(rail);
  for (let i = 0; i < many; i++) {
    const t = new Mesh(new CylinderGeometry(0.065, 0.065, 0.85, 8).rotateX(Math.PI / 2), metal(i % 2 ? '#e8483c' : '#ffc928')), tip = new Mesh(new CylinderGeometry(0.07, 0.07, 0.1, 8).rotateX(Math.PI / 2), metal('#f8f3e6'));
    t.position.set((i / (many - 1) - 0.5) * wide * 0.92, -0.16, 0.22); tip.position.z = 0.45; t.add(tip); g.add(t); tubes.push(t);
  }
  const flame = new Mesh(new ConeGeometry(0.34, 2.3, 10).rotateX(Math.PI / 2).translate(0, 0, 1.2), new MeshBasicMaterial({ color: '#fff1a8', transparent: true, opacity: 0.95, fog: false })), halo = new Mesh(new ConeGeometry(0.72, 3.6, 12).rotateX(Math.PI / 2).translate(0, 0, 1.7), new MeshBasicMaterial({ color: '#ff6a3a', transparent: true, opacity: 0.45, depthWrite: false, fog: false }));
  flame.position.set(0, -0.16, 0.6); halo.position.copy(flame.position); flame.visible = halo.visible = false;
  g.add(flame, halo); g.position.set(x, y, z);
  return { g, flame, burn(on, color, t) { flame.visible = halo.visible = on; if (on) { halo.material.color.set(color); const k = 0.85 + Math.sin(t * 60) * 0.18; flame.scale.set(k, k, 0.8 + Math.sin(t * 43) * 0.25); halo.scale.set(k, k, 0.9 + Math.cos(t * 51) * 0.2); } } };
}
