// Rolling, braking and the moment of touching: decides whether the ground was a runway, a field or a mistake.
import { Quaternion, Vector3 } from '../../vendor/three.module.min.js';
import { RIVER_LEVEL } from '../world/lie-of-the-land.js';
import { ease, FT } from '../core/numbers.js';
import { readAttitude } from './flight-model.js';

export const LEGS = 1.55;
const flat = new Quaternion(), pole = new Vector3(0, 1, 0);

export function meetGround(craft, land, dt) {
  const ground = Math.max(land.height(craft.pos.x, craft.pos.z), RIVER_LEVEL - 1), water = ground < RIVER_LEVEL || land.lakeHere?.(craft.pos.x, craft.pos.z, craft.pos.y);
  craft.above = craft.pos.y - LEGS - ground;
  if (craft.above > 0.02) {
    if (craft.onGround && craft.above > 0.5) { craft.onGround = false; craft.news.tell('airborne'); }
    return null;
  }
  const strip = land.stripUnder(craft.pos.x, craft.pos.z, 6), sink = -craft.vel.y;
  craft.pos.y = ground + LEGS;
  let touch = null;
  if (!craft.onGround) {
    touch = { sinkFpm: sink * FT * 60, kt: craft.kt, bank: craft.bankDeg, pitch: craft.pitchDeg, strip, water, x: craft.pos.x, z: craft.pos.z, slip: craft.slipDeg, rising: land.height(craft.pos.x + craft.vel.x, craft.pos.z + craft.vel.z) - ground };
    craft.onGround = true;
  }
  if (craft.vel.y < 0) craft.vel.y = 0;
  const heading = Math.atan2(craft.vel.x, -craft.vel.z), speed = Math.hypot(craft.vel.x, craft.vel.z);
  const drag = (strip ? 0.35 : 2.4) + (craft.braking ? 4.2 * craft.parts.wheels : 0) + (1 - craft.parts.wheels) * 1.2;
  const slower = craft.throttle > 0.15 && strip && !craft.braking ? 0.05 : drag;
  const kept = Math.max(0, speed - slower * dt) / Math.max(speed, 0.01);
  const nose = (craft.heading * Math.PI) / 180, grip = 1 - Math.exp(-dt * 5);
  const to = heading + Math.atan2(Math.sin(nose - heading), Math.cos(nose - heading)) * grip;
  if (speed > 0.3) { craft.vel.x = Math.sin(to) * speed * kept; craft.vel.z = -Math.cos(to) * speed * kept; } else if (craft.throttle < 0.2) craft.vel.set(0, 0, 0);
  flat.setFromAxisAngle(pole, -nose);
  const tip = Math.max(0, craft.pitchDeg) * (craft.stick.pitch > 0.05 ? 1 : 1 - ease(0, 0.25, dt));
  flat.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (Math.min(tip, 11) * Math.PI) / 180));
  craft.quat.slerp(flat, 1 - Math.exp(-dt * 9));
  readAttitude(craft);
  return touch;
}
