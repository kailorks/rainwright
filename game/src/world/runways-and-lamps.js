// Runways with painted numbers, edge lamps, four slope lamps, a windsock that tells the truth, and a hangar.
import { BoxGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace } from '../../vendor/three.module.min.js';
import { dice } from '../core/seeded-noise.js';

function face(strip, tint) {
  const c = document.createElement('canvas'), w = (c.width = 256), h = (c.height = 2048), g = c.getContext('2d'), roll = dice(strip.num * 9 + 1);
  g.fillStyle = tint; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${roll() > 0.5 ? '255,240,220' : '20,15,30'},${roll() * 0.07})`; g.fillRect(roll() * w, roll() * h, 4 + roll() * 50, 2 + roll() * 30); }
  g.fillStyle = '#fbf6ea';
  g.fillRect(8, 0, 7, h); g.fillRect(w - 15, 0, 7, h);
  for (let y = 330; y < h - 330; y += 120) g.fillRect(w / 2 - 5, y, 10, 64);
  const end = (n) => { for (let i = 0; i < 8; i++) if (i !== 3.5) g.fillRect(26 + i * 26.5, 22, 15, 96); g.font = '900 104px "Sofia Condensed", sans-serif'; g.textAlign = 'center'; g.fillText(String(n).padStart(2, '0'), w / 2, 224); g.fillRect(48, 262, 46, 52); g.fillRect(w - 94, 262, 46, 52); };
  g.save(); g.translate(w, h); g.rotate(Math.PI); end(strip.num); g.restore();
  end(((strip.num + 17) % 36) + 1);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function buildRunways(land) {
  const group = new Group(), socks = [], slopes = [];
  for (const s of land.strips) {
    const g = new Group(), top = new Mesh(new PlaneGeometry(s.width, s.length).rotateX(-Math.PI / 2), new MeshLambertMaterial({ map: face(s, land.basin.look.strip), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    top.position.y = 0.35; top.receiveShadow = true;
    g.add(top);
    const lamps = [];
    for (let z = -s.length / 2; z <= s.length / 2; z += 40) for (const side of [-1, 1]) lamps.push([side * (s.width / 2 + 2), z, Math.abs(z) > s.length / 2 - 5 ? '#6dff9a' : '#ffe9a8']);
    const bulbs = new InstancedMesh(new SphereGeometry(0.85, 6, 4), new MeshBasicMaterial({ fog: false }), lamps.length), m = new Matrix4();
    lamps.forEach(([x, z, c], i) => { bulbs.setMatrixAt(i, m.makeTranslation(x, 1.1, z)); bulbs.setColorAt(i, new Color(c)); });
    g.add(bulbs);
    for (const way of [1, -1]) {
      const row = [0, 1, 2, 3].map((i) => { const b = new Mesh(new SphereGeometry(1.5, 8, 6), new MeshBasicMaterial({ color: '#fff', fog: false })); b.position.set(way * -(s.width / 2 + 9 + i * 6.5), 1.6, way * (s.length / 2 - 75)); g.add(b); return b; });
      slopes.push({ strip: s, way, row });
    }
    const pole = new Mesh(new CylinderGeometry(0.25, 0.35, 11, 6), new MeshLambertMaterial({ color: '#fff' })), sock = new Mesh(new ConeGeometry(1.5, 8, 8, 1, true).rotateZ(-Math.PI / 2).translate(4, 0, 0), new MeshLambertMaterial({ color: '#ff7a2e', side: 2 })), arm = new Group();
    pole.position.set(s.width / 2 + 24, 5.5, s.length / 2 - 120); arm.position.set(0, 5.2, 0); arm.add(sock); pole.add(arm); g.add(pole);
    socks.push({ arm, turn: (s.num * Math.PI) / 18 });
    g.add(hangar(s));
    g.position.set(s.x, s.up, s.z);
    g.rotation.y = (-s.num * Math.PI) / 18;
    group.add(g);
  }
  return {
    group,
    show(sortie) {
      const { wind } = sortie.sky, a = Math.atan2(-wind.z, wind.x);
      for (const k of socks) { k.arm.rotation.y = a + k.turn; k.arm.rotation.z = -0.5 + Math.min(0.5, Math.hypot(wind.x, wind.z) * 0.06) + Math.sin(sortie.t * 5) * 0.05; }
      const p = sortie.approach;
      for (const k of slopes) { const whites = p && p.strip.id === k.strip.id && p.way === k.way ? p.whites : 2; k.row.forEach((b, i) => b.material.color.set(i < whites ? '#ffffff' : '#ff2c22')); }
    },
  };
}

function hangar(s) {
  const g = new Group(), tin = new MeshLambertMaterial({ color: '#d8dfe0', flatShading: true }), dark = new MeshLambertMaterial({ color: '#3d4658' }), shed = new Mesh(new CylinderGeometry(13, 13, 34, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), tin);
  shed.position.y = 0; shed.scale.y = 0.85;
  const door = new Mesh(new PlaneGeometry(19, 9.5), dark); door.position.set(0, 4.6, 17.2);
  const hut = new Mesh(new BoxGeometry(9, 8, 9), new MeshLambertMaterial({ color: '#f6ead2' })), cab = new Mesh(new BoxGeometry(10.5, 4.4, 10.5), new MeshLambertMaterial({ color: '#6fb4c2' })), lid = new Mesh(new BoxGeometry(12, 1, 12), new MeshLambertMaterial({ color: '#c5532f' }));
  hut.position.set(24, 4, 6); cab.position.set(24, 10.2, 6); lid.position.set(24, 12.8, 6);
  g.add(shed, door, hut, cab, lid);
  g.traverse((o) => { o.castShadow = true; });
  g.position.set(s.width / 2 + 52, 0, s.length / 2 - 190);
  g.rotation.y = -Math.PI / 2;
  return g;
}
