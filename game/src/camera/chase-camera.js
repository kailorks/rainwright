// Follows behind and above, leans a little into turns, backs off with speed and never gets in front of the pilot.
import { Vector3 } from '../../vendor/three.module.min.js';
import { clamp, ease } from '../core/numbers.js';

const want = new Vector3(), aim = new Vector3(), flatAhead = new Vector3();
export function newChase() {
  const at = new Vector3(), eye = new Vector3();
  let fresh = true, roll = 0;
  return {
    cut: () => { fresh = true; },
    follow(camera, s, look, dt) {
      const { craft } = s, size = craft.spec.span / 11.4, speed = clamp(craft.kt / 110);
      flatAhead.copy(craft.vel); if (flatAhead.lengthSq() < 25) flatAhead.set(0, 0, -1).applyQuaternion(craft.quat);
      flatAhead.normalize(); flatAhead.y *= 0.7; flatAhead.normalize();
      const a = look.x, c = Math.cos(a), n = Math.sin(a), x = flatAhead.x * c - flatAhead.z * n, z = flatAhead.x * n + flatAhead.z * c;
      const back = (17 + speed * 4) * size;
      want.set(craft.pos.x - x * back, craft.pos.y - flatAhead.y * back * 0.8 + (5.2 + look.y * 12) * size, craft.pos.z - z * back);
      aim.copy(craft.pos).addScaledVector(flatAhead, look.x ? 0 : 16); aim.y += 2.4;
      if (fresh) { eye.copy(want); at.copy(aim); fresh = false; }
      eye.addScaledVector(craft.vel, dt); at.addScaledVector(craft.vel, dt);
      eye.lerp(want, 1 - Math.exp(-dt * 5)); at.lerp(aim, 1 - Math.exp(-dt * 8));
      const floor = s.land.height(eye.x, eye.z) + 2.2; if (eye.y < floor) eye.y = floor;
      camera.position.copy(eye);
      const jolt = (craft.buffet * 0.25 + (craft.inHail ? 0.22 : 0)) * (s.shake ?? 1);
      if (jolt) camera.position.y += Math.sin(s.t * 47) * jolt;
      camera.up.set(0, 1, 0); camera.lookAt(at);
      roll += (clamp(craft.bankDeg, -60, 60) * 0.0055 - roll) * (1 - Math.exp(-dt * 4));
      camera.rotateZ(-roll);
      camera.fov = 56 + ease(70, 130, craft.kt) * 9; camera.near = 1;
    },
  };
}
