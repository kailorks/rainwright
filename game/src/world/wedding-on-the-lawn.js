// Two marquees, a long table, bunting and eleven dozen guests who are dressed for sunshine.
import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial } from '../../vendor/three.module.min.js';
import { dice } from '../core/seeded-noise.js';

export function pitchWedding(s) {
  const p = s.spec.dryPlace;
  if (!p) return null;
  const g = new Group(), roll = dice(5), y = (x, z) => s.land.height(p.x + x, p.z + z);
  for (const [x, z, c] of [[-38, -20, '#fffaf0'], [34, 14, '#ffd9e0']]) {
    const roof = new Mesh(new ConeGeometry(19, 9, 8), new MeshLambertMaterial({ color: c, flatShading: true })), wall = new Mesh(new CylinderGeometry(18, 18, 5, 8, 1, true), new MeshLambertMaterial({ color: '#fff', side: 2 }));
    roof.position.set(x, y(x, z) + 10, z); wall.position.set(x, y(x, z) + 3.5, z); g.add(roof, wall);
  }
  const table = new Mesh(new BoxGeometry(44, 1.4, 4), new MeshLambertMaterial({ color: '#fff' })); table.position.set(0, y(0, -2) + 1.6, 38); g.add(table);
  const guests = new InstancedMesh(new CylinderGeometry(0.5, 0.9, 2.6, 6), new MeshLambertMaterial(), 130), m = new Matrix4(), colours = ['#ff6f7d', '#3a7bd5', '#ffd23e', '#7bc67e', '#c38bdc', '#ffffff'];
  for (let i = 0; i < 130; i++) { const a = roll() * 6.28, d = Math.sqrt(roll()) * 62, x = Math.cos(a) * d, z = Math.sin(a) * d; guests.setMatrixAt(i, m.makeTranslation(x, y(x, z) + 1.3, z)); guests.setColorAt(i, new Color(colours[i % 6])); }
  g.add(guests);
  g.position.set(p.x, 0, p.z);
  g.traverse((o) => { o.castShadow = true; });
  return g;
}
