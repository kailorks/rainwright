// The loop: read hands, fly, look, draw. One renderer for the whole evening.
import { PerspectiveCamera, WebGLRenderer } from '../../vendor/three.module.min.js';
import { circle } from '../camera/orbit-camera.js';
import { newChase } from '../camera/chase-camera.js';
import { rideInside } from '../camera/cockpit-camera.js';
import { buildScene } from '../world/whole-scene.js';
import { flySortie, listenForDamage } from '../sortie/fly-the-sortie.js';

export function openStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }), camera = new PerspectiveCamera(56, 1, 1, 12000), chase = newChase();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = 2;
  let set = null, sortie = null, t = 0, spin = 0.6, slow = 0, sharp = Math.min(devicePixelRatio || 1, 1.5), width = 0;
  const fit = () => { if (width === innerWidth * 1e5 + innerHeight + sharp) return; width = innerWidth * 1e5 + innerHeight + sharp; renderer.setPixelRatio(sharp); renderer.setSize(innerWidth, innerHeight, false); };
  return {
    camera, renderer,
    get t() { return t; },
    get set() { return set; },
    put(s, quality) { set?.clear(); sortie = s; listenForDamage(s); set = buildScene(s, quality); chase.cut(); return set; },
    cut: () => chase.cut(),
    frame(dt, { hands, view, look, moving, quality = 'auto' }) {
      if (!set) return;
      t += dt;
      if (moving) flySortie(sortie, hands, dt);
      if (view === 'inside') rideInside(camera, sortie, set.plane.parts.eye, look);
      else if (view === 'circle') { spin += dt * 0.12; circle(camera, sortie.craft.pos, { angle: spin, far: 20, high: 1.6, aimUp: 2.2 }); } else chase.follow(camera, sortie, look, Math.max(dt, 0.0001));
      fit(); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      set.follow(camera, t, moving ? dt : 0, view === 'inside');
      renderer.render(set.scene, camera);
      slow = slow * 0.97 + dt * 0.03;
      if (quality === 'auto' && slow > 0.03 && sharp > 0.7 && t > 4) { sharp = Math.max(0.65, sharp - 0.15); slow = 0.016; }
    },
  };
}
