// Every soft thing that drifts: flare smoke, engine smoke, wildfire, dust and spray, in one pool of puffs.
import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial } from '../../vendor/three.module.min.js';

export function openSmoke(many = 3400) {
  const geo = new BufferGeometry(), at = new Float32Array(many * 3), go = new Float32Array(many * 3), tint = new Float32Array(many * 3), life = new Float32Array(many * 4);
  life.fill(-99);
  geo.setAttribute('position', new BufferAttribute(at, 3)); geo.setAttribute('go', new BufferAttribute(go, 3)); geo.setAttribute('tint', new BufferAttribute(tint, 3)); geo.setAttribute('life', new BufferAttribute(life, 4));
  const uniforms = { t: { value: 0 }, tall: { value: 800 }, haze: { value: new Color('#fff') } };
  const points = new Points(geo, new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: 'attribute vec3 go, tint; attribute vec4 life; varying vec4 c; varying float glow, turn; uniform float t, tall; void main(){ float a = (t - life.x) / life.y; vec3 p = position + go * (t - life.x); vec4 m = modelViewMatrix * vec4(p, 1.0); glow = step(1.5, life.w); turn = fract(life.x * 7.3) * 6.28; float al = life.w - glow * 2.0; c = vec4(tint, a < 0.0 || a > 1.0 ? 0.0 : al * smoothstep(0.0, 0.01, a) * pow(1.0 - a, 1.2)); gl_PointSize = c.a <= 0.0 ? 0.0 : min(260.0, life.z * (0.35 + a * 1.5) * tall / -m.z); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec4 c; varying float glow, turn; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p), w = atan(p.y, p.x) + turn; float edge = 0.4 + 0.06 * sin(w * 3.0) + 0.03 * sin(w * 7.0); float a = smoothstep(edge, edge * 0.45, d); vec3 k = mix(c.rgb, c.rgb * (0.78 + 0.5 * (0.5 - p.y)), 1.0 - glow); gl_FragColor = vec4(k, c.a * a); \n#include <colorspace_fragment>\n }',
  }));
  points.frustumCulled = false;
  points.renderOrder = 5;
  let n = 0;
  const paint = new Color();
  return {
    points, uniforms,
    puff(x, y, z, { vx = 0, vy = 0, vz = 0, color = '#fff', lasts = 4, size = 6, thick = 0.6, glow = false }) {
      at.set([x, y, z], n * 3); go.set([vx, vy, vz], n * 3); paint.set(color).toArray(tint, n * 3); life.set([uniforms.t.value, lasts, size, thick + (glow ? 2 : 0)], n * 4);
      n = (n + 1) % many;
      for (const k in geo.attributes) geo.attributes[k].needsUpdate = true;
    },
  };
}
