// The ground: fields, hedges, terraces and rock, painted twice, parched and watered, with the thirst map choosing
// between them. The rain lane you are about to make is drawn on it too.
import { BufferAttribute, Color, DataTexture, LinearFilter, Mesh, MeshLambertMaterial, PlaneGeometry, RedFormat, UnsignedByteType, Vector4 } from '../../vendor/three.module.min.js';
import { clamp, ease } from '../core/numbers.js';
import { noise } from '../core/seeded-noise.js';
import { REACH, riverAt, stripFrame } from './lie-of-the-land.js';
import { CELLS } from './thirst-map.js';

// dirt roads: village to village, and each village to its nearest runway
function roadsOf(land) {
  const v = land.basin.villages, list = v.slice(1).map((b, i) => new Vector4(v[i].x, v[i].z, b.x, b.z));
  for (const a of v) { const s = land.strips.slice().sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; list.push(new Vector4(a.x, a.z, s.x, s.z + 60)); }
  for (const f of land.fields.slice(0, 3)) { const a = v.slice().sort((p, q) => Math.hypot(p.x - f.x, p.z - f.z) - Math.hypot(q.x - f.x, q.z - f.z))[0]; list.push(new Vector4(f.x, f.z, a.x, a.z)); }
  while (list.length < 10) list.push(new Vector4());
  return list.slice(0, 10);
}

export function paintGround(land, winter) {
  const b = land.basin, look = b.look, n = 330, size = REACH * 2, geo = new PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2), pos = geo.attributes.position, count = pos.count;
  const dry = new Float32Array(count * 3), wet = new Float32Array(count * 3), farm = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) pos.setY(i, land.height(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  const normal = geo.attributes.normal, D = new Color(), W = new Color(), rock = new Color(look.rock), snow = new Color(look.snow), hillD = new Color(look.hillDry), hillW = new Color(look.hillWet), flatD = new Color(look.dry[0]), flatW = new Color(look.wet[0]), sand = new Color(look.dry[2]), deep = new Color(look.rock).lerp(new Color('#3a2a3a'), 0.35);
  for (let i = 0; i < count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), steep = 1 - normal.getY(i), grain = noise(x / 60, z / 60, b.seed + 80);
    const climb = ease(90, 260, y);
    D.copy(flatD).lerp(hillD, climb).offsetHSL(0, 0, (grain - 0.5) * 0.07);
    W.copy(flatW).lerp(hillW, climb).offsetHSL((grain - 0.5) * 0.03, 0, (grain - 0.5) * 0.08);
    const stepped = ((z < 0 ? b.north.step : b.south.step) ?? 99) < 60 ? ease(64, 100, y) * (1 - ease(520, 640, y)) : 0, bare = ease(b.north.step > 60 ? 0.2 : 0.13, 0.36, steep) * (1 - stepped * 0.85);
    D.lerp(grain > 0.5 ? rock : deep, bare); W.lerp(rock, bare * 0.72);
    const white = ease(b.snowline - 60, b.snowline + 110, y + grain * 90) * (1 - ease(0.34, 0.6, steep));
    D.lerp(snow, white); W.lerp(snow, white);
    if (winter) { D.lerp(new Color('#b9a98c'), 0.35).lerp(snow, ease(170, 420, y + grain * 120) * 0.5); W.copy(snow).offsetHSL(0, 0, (grain - 0.5) * 0.04).lerp(rock, bare * 0.5); }
    const bank = Math.abs(z - riverAt(b, x)), shore = (1 - ease(b.river.width * 0.8, b.river.width * 1.5, bank)) * (1 - climb);
    D.lerp(sand, shore * 0.7); W.lerp(sand, shore * 0.35);
    D.toArray(dry, i * 3); W.toArray(wet, i * 3);
    let onStrip = 0;
    for (const s of land.strips) { const [a, c] = stripFrame(s, x, z); if (Math.abs(a) < s.length / 2 + 90 && Math.abs(c) < 75) onStrip = 1; }
    const flat = (1 - ease(0.015, 0.06, steep)) * (1 - ease(110, 150, y)) * (1 - shore) * (1 - onStrip);
    farm[i * 2] = flat * (noise(x / 900, z / 900, b.seed + 60) > 0.28 || land.fields.some((f) => Math.hypot(x - f.x, z - f.z) < f.r * 1.2) ? 1 : 0.25);
    farm[i * 2 + 1] = stepped * (1 - white) * ease(0.004, 0.02, steep);
  }
  geo.setAttribute('color', new BufferAttribute(dry, 3));
  geo.setAttribute('wetColor', new BufferAttribute(wet, 3));
  geo.setAttribute('farm', new BufferAttribute(farm, 2));

  const pixels = new Uint8Array(CELLS * CELLS), map = new DataTexture(pixels, CELLS, CELLS, RedFormat, UnsignedByteType);
  map.magFilter = map.minFilter = LinearFilter;
  const roads = roadsOf(land);
  const tall = (b.south.step ?? 99) < 60 ? b.south.step : b.north.step ?? 30;
  const uniforms = {
    thirst: { value: map }, span: { value: size }, t: { value: 0 }, lane: { value: new Vector4(0, 0, 0, 0) }, laneR: { value: 0 }, laneFill: { value: 0 }, aim: { value: new Vector4(0, 0, 0, 0) }, aimDry: { value: 0 }, tall: { value: tall }, winter: { value: winter ? 1 : 0 },
    dryTints: { value: look.dry.map((c) => new Color(c)) }, wetTints: { value: look.wet.map((c) => new Color(c)) }, roads: { value: roads },
  };
  const paint = new MeshLambertMaterial({ vertexColors: true, flatShading: true });
  paint.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 wetColor; attribute vec2 farm; varying vec3 vWet, vAt; varying vec2 vFarm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWet = wetColor; vAt = position; vFarm = farm;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWet, vAt; varying vec2 vFarm; uniform sampler2D thirst; uniform float span, t, laneR, laneFill, tall, winter, aimDry; uniform vec4 lane, aim; uniform vec3 dryTints[5], wetTints[5]; uniform vec4 roads[10];
      float lane2(vec2 p, vec4 r){ vec2 a = p - r.xy, d = r.zw - r.xy; float k = clamp(dot(a, d) / max(dot(d, d), 1.0), 0.0, 1.0); vec2 bow = normalize(vec2(-d.y, d.x) + 0.001) * sin(k * 9.4) * 34.0 * step(1.0, dot(d, d)); return length(a - d * k - bow) + (1.0 - step(1.0, dot(d, d))) * 1e5; }
      float dice(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float capsule(vec2 p){ vec2 a = p - lane.xy, d = lane.zw - lane.xy; return length(a - d * clamp(dot(a, d) / max(dot(d, d), 1.0), 0.0, 1.0)); }`)
      .replace('#include <color_fragment>', `
      vec2 at = vAt.xz; float drunk = texture2D(thirst, at / span + 0.5).r, damp = smoothstep(0.07, 0.42, drunk + (dice(floor(at / 24.0)) - 0.5) * 0.12);
      vec3 parched = vColor, watered = vWet; float far = length(vViewPosition);
      vec2 p = mat2(0.92, -0.39, 0.39, 0.92) * at; float row = floor(p.y / 118.0); p.x += dice(vec2(row, 3.0)) * 160.0; vec2 plot = vec2(floor(p.x / 176.0), row), in2 = vec2(mod(p.x, 176.0), mod(p.y, 118.0));
      float pick = dice(plot), which = pick * 4.99, edge = min(min(in2.x, 176.0 - in2.x), min(in2.y, 118.0 - in2.y));
      int k = int(which); vec3 dt = k == 0 ? dryTints[0] : k == 1 ? dryTints[1] : k == 2 ? dryTints[2] : k == 3 ? dryTints[3] : dryTints[4]; vec3 wt = k == 0 ? wetTints[0] : k == 1 ? wetTints[1] : k == 2 ? wetTints[2] : k == 3 ? wetTints[3] : wetTints[4];
      float across = dice(plot + 9.0) > 0.5 ? in2.x : in2.y, rows = smoothstep(0.35, 0.65, abs(fract(across / 9.0) - 0.5) * 2.0), near = 1.0 - smoothstep(500.0, 1500.0, far);
      dt *= 1.0 - rows * 0.16 * near; wt *= 1.0 - rows * 0.24 * near; float hedge = 1.0 - smoothstep(2.5, 5.5 + far * 0.0016, edge);
      dt = mix(dt, dt * vec3(0.55, 0.5, 0.45), hedge * 0.75); wt = mix(wt, vec3(0.1, 0.3, 0.17), hedge * 0.8);
      if (winter > 0.5) { dt = mix(dt, vColor, 0.55); wt = vWet; }
      parched = mix(parched, dt, vFarm.x); watered = mix(watered, wt, vFarm.x);
      float tier = (vAt.y + sin(at.x / 90.0) * 2.2 + sin(at.y / 70.0) * 2.2) / (tall * 0.42), lip = fract(tier), soft = clamp(fwidth(tier) * 1.5, 0.02, 0.5), band = smoothstep(0.66 - soft, 0.66 + soft, lip) * (1.0 - smoothstep(1.0 - soft, 1.0, lip)) * vFarm.y * (1.0 - smoothstep(0.35, 0.9, fwidth(tier)));
      float paddy = dice(vec2(floor(tier), floor(at.x / 130.0 + floor(tier) * 0.4))); parched *= 1.0 + (paddy - 0.5) * 0.2 * vFarm.y; watered *= 1.0 + (paddy - 0.5) * 0.36 * vFarm.y; watered = mix(watered, vec3(0.55, 0.8, 0.82), step(0.78, paddy) * vFarm.y * 0.5 * (1.0 - band));
      parched = mix(parched, parched * 0.5, band); watered = mix(watered, watered * 0.38, band);
      diffuseColor.rgb = mix(parched, watered, damp); diffuseColor.rgb *= 1.0 - 0.1 * smoothstep(0.0, 0.1, drunk) * (1.0 - damp);
      float way = 1e5; // the dirt roads
      for (int i = 0; i < 10; i++) way = min(way, lane2(at, roads[i])); float wide = 4.2 + far * 0.0011; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.8, 0.58), (1.0 - smoothstep(wide, wide + 2.0 + far * 0.0008, way)) * 0.85 * step(vAt.y, 150.0) * step(13.0, vAt.y));
      if (laneR > 0.0) { float d = capsule(at), ang = (at.x + at.y) / 46.0 - t * 0.9, w = 5.0 + far * 0.0045; float rim = (1.0 - smoothstep(w, w + 3.0 + far * 0.001, abs(d - laneR))) * step(0.42, fract(ang)); float in3 = 1.0 - smoothstep(laneR - 8.0, laneR, d);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.42, 0.95), in3 * (0.16 + 0.1 * laneFill) + 0.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.95, 1.0), rim * 0.95); }
      if (aim.w > 0.0) { float d = length(at - aim.xy), w = 5.0 + far * 0.004; float rim = 1.0 - smoothstep(w, w + 3.0 + far * 0.001, abs(d - aim.z)); vec3 c = aimDry > 0.5 ? vec3(1.0, 0.35, 0.5) : vec3(1.0, 0.86, 0.25); diffuseColor.rgb = mix(diffuseColor.rgb, c, rim * 0.9 * (0.75 + 0.25 * sin(t * 3.0))); }`);
  };
  const mesh = new Mesh(geo, paint);
  mesh.receiveShadow = true;
  return {
    mesh, uniforms,
    soak(thirst) {
      if (!thirst.changed) return;
      thirst.changed = false;
      for (let i = 0; i < pixels.length; i++) pixels[i] = clamp(thirst.wet[i]) * 255;
      map.needsUpdate = true;
    },
  };
}
