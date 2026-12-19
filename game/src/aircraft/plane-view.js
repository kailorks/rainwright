// The aeroplane you see: one of three builds, with its controls, flares, propeller and scars following the real one.
import { Group } from '../../vendor/three.module.min.js';
import { SALTS } from '../seeding/cloud-kinds.js';
import { buildBellwether } from './build-bellwether.js';
import { buildStormlark } from './build-stormlark.js';
import { buildWagtail } from './build-wagtail.js';

const BUILDS = { wagtail: buildWagtail, bellwether: buildBellwether, stormlark: buildStormlark };

export function makePlane(spec) {
  const parts = BUILDS[spec.id](spec), group = new Group();
  group.add(parts.g);
  parts.g.traverse((o) => { o.castShadow = true; if (o.material && !o.material.transparent) o.receiveShadow = true; });
  return {
    group, parts,
    flareTip: (side, out) => parts.racks[side < 0 ? 0 : 1].flame.getWorldPosition(out),
    noseAt: (out) => group.localToWorld(out.set(...parts.nose)),
    follow(craft, flares, t, dt) {
      const { stick } = craft, shake = craft.buffet * 0.02;
      group.position.copy(craft.pos); group.quaternion.copy(craft.quat);
      if (shake) group.position.y += Math.sin(t * 60) * shake;
      parts.prop.spin(craft.dead && craft.v < 5 ? 0 : craft.rpm, dt);
      parts.aileron[0].set(stick.roll * 0.35); parts.aileron[1].set(-stick.roll * 0.35);
      parts.flap.forEach((f) => f.set(craft.flaps * 0.6));
      parts.elevator.set(-stick.pitch * 0.4); parts.rudder.set(-(stick.yaw + stick.roll * 0.25) * 0.4);
      for (const [i, side] of [[0, -1], [1, 1]]) { const f = flares.find((k) => k.wing === side); parts.racks[i].burn(Boolean(f), f ? SALTS[f.salt].light : '#fff', t); }
    },
  };
}
