// The pilot's eye: fixed to the airframe, glancing into the turn.
import { Euler, Quaternion, Vector3 } from '../../vendor/three.module.min.js';
import { clamp } from '../core/numbers.js';

const eye = new Vector3(), tilt = new Quaternion(), bend = new Euler(0, 0, 0, 'YXZ');
export function rideInside(camera, s, seat, look) {
  const { craft } = s;
  camera.quaternion.copy(craft.quat);
  camera.position.copy(eye.set(...seat).applyQuaternion(craft.quat)).add(craft.pos);
  const jolt = (craft.buffet * 0.02 + (craft.inHail ? 0.015 : 0.0015)) * (s.shake ?? 1);
  camera.position.y += Math.sin(s.t * 53) * jolt;
  bend.set(-0.15 + look.y * 0.7, -look.x - clamp(craft.bankDeg / 60, -1, 1) * 0.08, 0);
  camera.quaternion.multiply(tilt.setFromEuler(bend));
  camera.fov = 70; camera.near = 0.12;
}
