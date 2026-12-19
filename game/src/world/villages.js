// Villages: gabled houses round a square, a bell tower, a silo, a windmill that turns with the sortie's own wind.
import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from '../../vendor/three.module.min.js';
import { dice } from '../core/seeded-noise.js';

const WALLS = ['#f6ead2', '#efdcc0', '#f9f2e4', '#e6cfb4'], ROOFS = ['#c5532f', '#a9432e', '#d4703a', '#8c4a45', '#3f6f7c'];

export function buildVillages(land) {
  const group = new Group(), roll = dice(land.basin.seed * 7), homes = [], mills = [];
  for (const v of land.basin.villages) {
    for (let i = 0; i < v.homes; i++) {
      const ring = 1 + Math.floor(Math.sqrt(i) * 0.9), a = i * 2.4 + roll() * 0.4, x = v.x + Math.cos(a) * ring * 21, z = v.z + Math.sin(a) * ring * 19, y = land.height(x, z);
      homes.push({ x, y, z, a: Math.round(a * 2) * 0.4, w: 7 + roll() * 5, d: 9 + roll() * 6, h: 5 + roll() * 4 });
    }
    group.add(bellTower(v.x, land.height(v.x, v.z), v.z));
    const mx = v.x + 95, mz = v.z - 60, mill = windmill(mx, land.height(mx, mz), mz);
    group.add(mill.body); mills.push(mill.sails);
    const silo = new Mesh(new CylinderGeometry(4, 4, 15, 12), new MeshLambertMaterial({ color: '#c9d3d6' }));
    silo.position.set(v.x - 88, land.height(v.x - 88, v.z + 34) + 7, v.z + 34); silo.castShadow = true;
    const cap = new Mesh(new ConeGeometry(4.6, 3.4, 12), new MeshLambertMaterial({ color: '#b5482e' })); cap.position.y = 9.1; silo.add(cap);
    group.add(silo);
  }
  for (let i = 0, n = 0; i < 900 && n < 64; i++) {
    const x = (roll() * 2 - 1) * 3900, z = (roll() * 2 - 1) * 1500, y = land.height(x, z);
    if (y < 22 || y > 110 || land.stripUnder(x, z, 190) || Math.abs(land.height(x + 20, z) - y) > 3) continue;
    n++;
    const a = roll() * 3;
    homes.push({ x, y, z, a, w: 10 + roll() * 5, d: 19 + roll() * 9, h: 6 + roll() * 3 }, { x: x + 26, y: land.height(x + 26, z + 8), z: z + 8, a: a + 1.57, w: 8, d: 11, h: 5 });
  }
  const gable = new CylinderGeometry(0.001, 0.74, 1, 4, 1).rotateY(Math.PI / 4), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0);
  const walls = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial(), homes.length), roofs = new InstancedMesh(gable, new MeshLambertMaterial({ flatShading: true }), homes.length);
  homes.forEach((h, i) => {
    q.setFromAxisAngle(up, h.a);
    walls.setMatrixAt(i, m.compose(new Vector3(h.x, h.y + h.h / 2 - 0.8, h.z), q, new Vector3(h.w, h.h + 1.6, h.d)));
    walls.setColorAt(i, new Color(WALLS[i % 4]));
    roofs.setMatrixAt(i, m.compose(new Vector3(h.x, h.y + h.h + 2, h.z), q, new Vector3(h.w * 1.12, 4.2, h.d * 1.12)));
    roofs.setColorAt(i, new Color(ROOFS[(i * 7) % 5]));
  });
  walls.castShadow = roofs.castShadow = walls.receiveShadow = true;
  group.add(walls, roofs);
  return { group, turn: (t, kt) => mills.forEach((s) => { s.rotation.z = t * (0.25 + kt * 0.07); }) };
}

function bellTower(x, y, z) {
  const g = new Group(), stone = new MeshLambertMaterial({ color: '#efe3cb' }), red = new MeshLambertMaterial({ color: '#b5482e', flatShading: true });
  const shaft = new Mesh(new BoxGeometry(7, 26, 7), stone), belfry = new Mesh(new BoxGeometry(8.4, 5, 8.4), new MeshLambertMaterial({ color: '#d9c6a2' })), spire = new Mesh(new ConeGeometry(6.4, 12, 4).rotateY(Math.PI / 4), red), hall = new Mesh(new BoxGeometry(11, 11, 22), stone), roof = new Mesh(new CylinderGeometry(0.01, 10.2, 8, 4).rotateY(Math.PI / 4).scale(0.82, 1, 1.6), red);
  shaft.position.y = 12; belfry.position.y = 27; spire.position.y = 35; hall.position.set(0, 4.5, 13); roof.position.set(0, 14, 13);
  g.add(shaft, belfry, spire, hall, roof);
  g.traverse((o) => { o.castShadow = true; });
  g.position.set(x, y, z);
  return g;
}

function windmill(x, y, z) {
  const body = new Group(), tower = new Mesh(new CylinderGeometry(3.4, 5.6, 20, 8), new MeshLambertMaterial({ color: '#f3e7cf', flatShading: true })), cap = new Mesh(new ConeGeometry(4.4, 5, 8), new MeshLambertMaterial({ color: '#8c4a45', flatShading: true })), sails = new Group();
  tower.position.y = 9.5; cap.position.y = 22;
  for (let i = 0; i < 4; i++) { const s = new Mesh(new BoxGeometry(2.6, 13, 0.3).translate(0.8, 7.5, 0), new MeshLambertMaterial({ color: '#fffaf0' })); s.rotation.z = (i * Math.PI) / 2; s.castShadow = true; sails.add(s); }
  sails.position.set(0, 20, 5);
  body.add(tower, cap, sails);
  body.traverse((o) => { o.castShadow = true; });
  body.position.set(x, y, z);
  body.rotation.y = -0.9;
  return { body, sails };
}
