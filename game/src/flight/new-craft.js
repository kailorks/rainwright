// A fresh aeroplane with whatever the hangar has bolted to it.
import { Quaternion, Vector3 } from '../../vendor/three.module.min.js';

export function newCraft(spec, news, { x = 0, y = 0, z = 0, heading = 90, kt = 0, throttle = 0, fuel = 1 } = {}) {
  const a = (heading * Math.PI) / 180, v = kt / 1.94384;
  return {
    spec, news, age: 0,
    pos: new Vector3(x, y, z), vel: new Vector3(Math.sin(a) * v, 0, -Math.cos(a) * v),
    quat: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -a), spin: new Vector3(),
    stick: { pitch: 0, roll: 0, yaw: 0 }, throttle, rpm: 0.3 + throttle * 0.6, flaps: 0, flapsAsked: 0, heat: 120, fuel: spec.tank * fuel, perMinute: 5,
    parts: { left: 1, right: 1, engine: 1, tail: 1, wheels: 1 }, ice: 0, boots: 0, bootsLeft: 3, burning: 0,
    racks: { ...spec.racks }, onGround: kt < 5, stalled: false, buffet: 0, dead: false, wrecked: false,
    v, kt, bankDeg: 0, pitchDeg: 0, heading, slipDeg: 0, climb: 0, above: 0, g: 1, angle: 0,
    cleanFor: 0, cleanTurns: 0, discipline: 0.5, braking: false, jam: null,
  };
}
