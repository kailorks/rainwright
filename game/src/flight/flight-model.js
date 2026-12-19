// One step of flight: forces on the wing, hands on the stick, air that moves, ground that does not.
import { Quaternion, Vector3 } from '../../vendor/three.module.min.js';
import { clamp, DEG, ease, KT, toward } from '../core/numbers.js';
import { AIR, dragAt, liftAt, trimmedAngle } from './lift-and-drag.js';
import { feelStall } from './stall-and-buffet.js';
import { runEngine } from './engine-heat-and-power.js';
import { burnFuel } from './fuel-burn-and-range.js';
import { liftUnderIce } from './wing-ice.js';
import { watchDiscipline } from './turn-and-slip-discipline.js';

const ahead = new Vector3(), up = new Vector3(), right = new Vector3(), through = new Vector3(), lift = new Vector3(), push = new Vector3(), turn = new Quaternion(), old = new Vector3();

export function axes(craft) {
  ahead.set(0, 0, -1).applyQuaternion(craft.quat);
  up.set(0, 1, 0).applyQuaternion(craft.quat);
  right.set(1, 0, 0).applyQuaternion(craft.quat);
  return { ahead, up, right };
}

export function readAttitude(craft) {
  axes(craft);
  craft.pitchDeg = Math.asin(clamp(ahead.y, -1, 1)) * DEG;
  craft.bankDeg = Math.atan2(-right.y, up.y) * DEG;
  craft.heading = (Math.atan2(ahead.x, -ahead.z) * DEG + 360) % 360;
}

export function flyStep(craft, air, dt) {
  const { spec, parts, stick } = craft;
  craft.age += dt;
  axes(craft);
  through.copy(craft.vel).sub(air);
  const v = Math.max(1, through.length()), along = through.dot(ahead), rise = through.dot(up), side = through.dot(right);
  const angle = along > 1 ? Math.atan2(-rise, along) : 0, slip = Math.asin(clamp(side / v, -1, 1));
  craft.v = v; craft.kt = v * KT; craft.angle = angle; craft.slipDeg = slip * DEG;
  craft.flaps = toward(craft.flaps, craft.jam?.part === 'flaps' ? craft.jam.at : craft.flapsAsked, dt * 0.3);

  const whole = (parts.left + parts.right) / 2, weight = spec.mass * 9.81, press = 0.5 * AIR * v * v * spec.wing;
  const share = liftUnderIce(craft.ice) * (0.62 + 0.38 * whole);
  const drop = feelStall(craft, angle, craft.kt);
  const thrust = runEngine(craft, dt);
  burnFuel(craft, dt);

  const cl = liftAt(angle, craft.flaps);
  lift.crossVectors(right, through).normalize().multiplyScalar(cl * press * share);
  push.copy(ahead).multiplyScalar(thrust).add(lift).addScaledVector(through, -(dragAt(cl, craft.flaps, craft) + slip * slip * 1.2) * press / v).addScaledVector(right, -slip * press * 0.9);
  push.y -= weight;
  craft.g = lift.length() / weight;

  // hands: pitch asks the wing for an angle, roll and rudder ask for a rate, speed gives them their bite
  const bite = clamp(v / 38, 0.12, 1.2), bank = Math.atan2(-right.y, up.y);
  const settle = Math.abs(stick.pitch) < 0.06 && !craft.onGround ? -clamp(craft.vel.y / v, -0.5, 0.5) * 0.16 : 0; // hands off, she finds level by herself
  const trim = trimmedAngle(weight, press, craft.flaps, bank, share) + settle;
  craft.hauling = clamp((craft.hauling ?? 0) + (stick.pitch > 0.9 && !craft.onGround ? dt * 0.6 : -dt * 2)); // a quick pull stops short of the stall, a long one does not
  const give = stick.pitch > 0 ? Math.min(0.17 * spec.pitch, Math.max(0.03, 0.235 - trim) + craft.hauling * 0.12) : 0.17 * spec.pitch;
  const wantAngle = clamp(trim + stick.pitch * give, -0.2, 0.34);
  const pull = (wantAngle - angle) * 5.2 * Math.min(1, bite) * (0.45 + 0.55 * parts.tail) + ((craft.g - Math.cos(bank) * up.y) * 9.81) / v * 0.9 + drop.pitch;
  const steep = Math.max(0, Math.abs(bank) - 1), level = (Math.abs(stick.roll) < 0.05 && Math.abs(bank) < 0.14 ? -bank * 0.9 : 0) - Math.sign(bank) * steep * 3.2;
  const lean = (parts.right - parts.left) * -0.55 + (craft.jam?.part === 'flaps' ? craft.flaps * 0.35 * craft.jam.lean : 0);
  const swing = (stick.roll * spec.roll * (0.55 + 0.45 * Math.min(parts.left, parts.right)) + lean) * bite + level + drop.roll;
  const yawAsk = slip * 2.6 * bite + stick.yaw * 0.38 * bite * parts.tail;
  const k = 1 - Math.exp(-dt * 7);
  craft.spin.x += (pull - craft.spin.x) * k;
  craft.spin.z += (-swing - craft.spin.z) * k;
  craft.spin.y += (-yawAsk - craft.spin.y) * k;

  if (craft.onGround) { craft.spin.z = 0; craft.spin.y = -(stick.yaw + stick.roll) * 0.55 * ease(0, 6, v) * (1 - ease(20, 45, v) * 0.75); if (stick.pitch <= 0 || v < 18) craft.spin.x = 0; }
  turn.set(craft.spin.x * dt * 0.5, craft.spin.y * dt * 0.5, craft.spin.z * dt * 0.5, 1).normalize();
  craft.quat.multiply(turn).normalize();

  old.copy(craft.vel);
  craft.vel.addScaledVector(push, dt / spec.mass);
  craft.pos.addScaledVector(old.add(craft.vel), dt * 0.5);
  craft.climb = craft.vel.y;
  craft.rolling = Math.hypot(craft.vel.x, craft.vel.z);
  readAttitude(craft);
  watchDiscipline(craft, dt);
}
