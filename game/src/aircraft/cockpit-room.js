// The inside: a wooden panel with live dials, a coaming, a yoke that moves, and a sprig of wheat for luck.
import { BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace, TorusGeometry } from '../../vendor/three.module.min.js';
import { drawCockpitPanel, PANEL } from '../hud/cockpit-panel.js';
import { strut } from './sheet-metal.js';

export function buildCockpit(spec) {
  const g = new Group(), canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
  [canvas.width, canvas.height] = PANEL;
  const face = new CanvasTexture(canvas); face.colorSpace = SRGBColorSpace; face.anisotropy = 8;
  const dark = new MeshLambertMaterial({ color: '#2a2534' }), leather = new MeshLambertMaterial({ color: '#4a3040' }), frame = new MeshLambertMaterial({ color: spec.paint.trim }), brass = new MeshLambertMaterial({ color: '#d9a441' });
  const panel = new Mesh(new PlaneGeometry(1.64, 1.64 * (PANEL[1] / PANEL[0])), new MeshBasicMaterial({ map: face, fog: false }));
  panel.position.set(0, -0.475, -0.83); panel.rotation.x = -0.14;
  const lip = new Mesh(new CylinderGeometry(0.06, 0.06, 1.8, 12).rotateZ(Math.PI / 2), leather); lip.position.set(0, -0.185, -0.83); lip.scale.z = 2.1;
  const deck = new Mesh(new BoxGeometry(1.5, 0.04, 0.6), dark); deck.position.set(0, -0.22, -1.16);
  const sideL = new Mesh(new BoxGeometry(0.07, 0.5, 1.5), dark), sideR = sideL.clone(); sideL.position.set(-0.86, -0.55, -0.5); sideR.position.set(0.86, -0.55, -0.5);
  const sill = [-1, 1].map((k) => { const m = new Mesh(new BoxGeometry(0.09, 0.06, 1.5), leather); m.position.set(k * 0.86, -0.28, -0.5); return m; });
  g.add(panel, lip, deck, sideL, sideR, ...sill);
  g.add(strut([-0.8, -0.26, -1.0], [-0.6, 0.6, -0.5], 0.032, frame), strut([0.8, -0.26, -1.0], [0.6, 0.6, -0.5], 0.032, frame), strut([-0.66, 0.56, -0.55], [0.66, 0.56, -0.55], 0.05, frame));
  const yoke = new Group(), rim = new Mesh(new TorusGeometry(0.15, 0.016, 8, 24, Math.PI * 1.25).rotateZ(-Math.PI * 1.125 + Math.PI), leather), bar = new Mesh(new BoxGeometry(0.26, 0.028, 0.03), dark), post = new Mesh(new CylinderGeometry(0.014, 0.014, 0.3, 8).rotateX(Math.PI / 2), brass), cap = new Mesh(new CylinderGeometry(0.035, 0.035, 0.04, 14).rotateX(Math.PI / 2), brass);
  post.position.z = -0.15; yoke.add(rim, bar, post, cap); yoke.position.set(0, -0.66, -0.56); g.add(yoke);
  const sprig = new Group(); for (let i = 0; i < 3; i++) { const s = new Mesh(new CylinderGeometry(0.003, 0.003, 0.2, 5), brass); s.rotation.z = (i - 1) * 0.22; sprig.add(s); for (let k = 0; k < 5; k++) { const e = new Mesh(new BoxGeometry(0.012, 0.018, 0.012), brass); e.position.set(Math.sin(-(i - 1) * 0.22) * (0.06 + k * 0.014) + (k % 2 ? 0.007 : -0.007), 0.06 + k * 0.014, 0); sprig.add(e); } } sprig.position.set(-0.56, -0.05, -0.86); g.add(sprig);
  let next = 0;
  return {
    group: g,
    follow(s, t) {
      const { stick } = s.craft;
      yoke.rotation.z = -stick.roll * 0.8; yoke.position.z = -0.56 + stick.pitch * 0.06; sprig.rotation.z = Math.sin(t * 9) * 0.03 - s.craft.slipDeg * 0.02;
      if (t < next) return;
      next = t + 1 / 24;
      drawCockpitPanel(pen, s, t);
      face.needsUpdate = true;
    },
  };
}
