// Builds the basin for one sortie and keeps every visible thing in step with the simulation.
import { AmbientLight, Color, DirectionalLight, Fog, HemisphereLight, Scene, Vector3 } from '../../vendor/three.module.min.js';
import { buildCockpit } from '../aircraft/cockpit-room.js';
import { makePlane } from '../aircraft/plane-view.js';
import { whereTo } from '../goals/goal-book.js';
import { buildRunways } from './runways-and-lamps.js';
import { buildVillages } from './villages.js';
import { emitSmoke } from './what-smokes.js';
import { kindleFire } from './flames-and-scorch.js';
import { hangRings } from './rings-in-the-air.js';
import { hangSky } from './sky-dome.js';
import { layWater } from './river-and-lake.js';
import { lightFor } from './light-of-the-day.js';
import { makeCloudView } from './cloud-sculptures.js';
import { makeRain } from './rain-curtains.js';
import { makeRainbow } from './rainbow.js';
import { makeUpdraft } from './updraft-column.js';
import { openSmoke } from './smoke-and-embers.js';
import { paintGround } from './painted-ground.js';
import { pitchWedding } from './wedding-on-the-lawn.js';
import { plantTrees } from './trees-and-hedgerows.js';
import { raiseDust } from './dust-wall-view.js';

export function buildScene(s, quality = 1) {
  const scene = new Scene(), light = lightFor(s.land.basin, s.spec.light), sky = hangSky(light), ground = paintGround(s.land, s.spec.winter), water = layWater(s.land, light), runways = buildRunways(s.land), villages = buildVillages(s.land);
  scene.fog = new Fog(light.haze, light.dark ? 1500 : 2200, light.dark ? 8200 : 9800);
  const sun = new DirectionalLight(light.sunColor, light.sun), at = new Vector3(...light.at).normalize();
  sun.castShadow = quality > 0; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.2;
  Object.assign(sun.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 10, far: 2600 });
  scene.add(sun, sun.target, new HemisphereLight(light.mid, new Color(s.land.basin.look.dry[0]), light.sky), new AmbientLight(light.shade, 0.35));
  const rings = hangRings(), updraft = makeUpdraft(), bow = makeRainbow(light), smoke = openSmoke(), plane = makePlane(s.craft.spec), cockpit = buildCockpit(s.craft.spec), dust = raiseDust(s), party = pitchWedding(s), fire = kindleFire(s);
  scene.add(sky.dome, ground.mesh, water.river, water.lake, runways.group, villages.group, ...plantTrees(s.land, ground, s.spec.winter, quality > 1 ? 6200 : 4200), rings.group, updraft.mesh, bow.mesh, smoke.points, plane.group, cockpit.group);
  if (dust) scene.add(dust.mesh);
  if (party) scene.add(party);
  if (fire) scene.add(fire.group);
  const clouds = new Map(), seen = {}, hazeFar = scene.fog.far, hazeNear = scene.fog.near, hazeColor = light.haze.clone(), brown = new Color('#b87a48');
  let wet = 0;
  return {
    scene, plane, cockpit, light, smoke,
    follow(camera, t, dt, inside) {
      for (const c of s.sky.cells) {
        if (!clouds.has(c.id)) { const v = { view: makeCloudView(c, light), rain: c.kind.rainR ? makeRain(c, light) : null }; clouds.set(c.id, v); scene.add(v.view.group); if (v.rain) scene.add(v.rain.group); }
        const v = clouds.get(c.id); v.view.follow(t); v.rain?.follow(s, t, dt);
      }
      const { craft } = s;
      ground.soak(s.thirst);
      const u = ground.uniforms, f = s.forecast, show = f && s.working && ['growing', 'ready'].includes(s.working.phase) && Math.hypot(s.working.x - craft.pos.x, s.working.z - craft.pos.z) < 2200;
      u.t.value = t; u.laneR.value = show ? f.r : 0; if (show) { u.lane.value.set(f.from.x, f.from.z, f.to.x, f.to.z); u.laneFill.value = s.working.phase === 'ready' ? 1 : 0.2; }
      const goal = s.reading?.[s.stage]?.goals.find((g) => (!g.done || g.standing) && ['green', 'snow', 'keepDry', 'douse'].includes(g.goal.type)), spot = goal && whereTo(goal.goal, s);
      u.aim.value.set(spot?.x ?? 0, spot?.z ?? 0, spot?.r ?? 0, spot ? 1 : 0); u.aimDry.value = spot?.dry ? 1 : 0;
      water.uniforms.t.value = t; water.fill(s.lakeFull); runways.show(s); villages.turn(t, s.spec.wind.kt); fire?.follow(t); rings.follow(s, t); updraft.follow(s.working, t, craft);
      wet += ((s.sky.cells.some((c) => c.phase === 'raining' && c.rained > 18) || s.sky.cells.some((c) => c.phase === 'spent' && c.tamed) ? 1 : 0) - wet) * dt * 0.2;
      bow.follow(camera.position, wet * 0.85, dt);
      smoke.uniforms.t.value = t; smoke.uniforms.tall.value = innerHeight * 0.9;
      plane.follow(craft, s.flares, t, dt);
      if (dt > 0) emitSmoke(s, smoke, plane, dt, seen);
      plane.group.visible = true; plane.parts.g.visible = !inside; cockpit.group.visible = inside;
      if (inside) { cockpit.group.position.copy(new Vector3(...plane.parts.eye).applyQuaternion(craft.quat)).add(craft.pos); cockpit.group.quaternion.copy(craft.quat); cockpit.follow(s, t); }
      const thick = s.front?.thick ?? 0, murk = Math.max(thick, craft.inCloud ? 0.93 : 0);
      scene.fog.near = hazeNear * (1 - murk) + 10 * murk; scene.fog.far = hazeFar * (1 - murk) + (craft.inCloud ? 260 : 1300) * murk; scene.fog.color.copy(hazeColor).lerp(craft.inCloud ? new Color('#dfe3ee') : brown, murk);
      sky.uniforms.dust.value = thick; sky.uniforms.flash.value = Math.max(0, ...s.sky.cells.map((c) => c.flash)) * 0.6; sky.dome.position.copy(camera.position); dust?.follow(t, camera.position);
      sun.target.position.copy(craft.pos).addScaledVector(craft.vel, 2.5); sun.target.position.y = s.sky.groundHere; sun.position.copy(sun.target.position).addScaledVector(at, 1300);
    },
    clear() { scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((k) => { k.map?.dispose?.(); k.dispose?.(); }); }); },
  };
}
