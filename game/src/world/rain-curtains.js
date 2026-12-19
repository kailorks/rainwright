// Rain you can see from across the basin: leaning curtains, white and hard-edged when it is hail.
import { Color, CylinderGeometry, DoubleSide, Group, Mesh, ShaderMaterial, Vector2 } from '../../vendor/three.module.min.js';
import { driftOf } from '../seeding/rain-drift-forecast.js';

const VERT = 'varying vec2 u; varying float far; uniform vec2 lean; void main(){ u = uv; vec3 p = position; p.xz += lean * (1.0 - uv.y); vec4 m = modelViewMatrix * vec4(p, 1.0); far = -m.z; gl_Position = projectionMatrix * m; }';
const FRAG = `varying vec2 u; varying float far; uniform float t, show, reach, hail, shell; uniform vec3 tint;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5); }
  void main(){
    float cols = 90.0 + shell * 34.0, c = floor(u.x * cols), s = h(vec2(c, shell)), run = fract(u.y * (2.0 + s * 2.0) + t * (1.5 + s * 0.9) + s * 9.0);
    float line = smoothstep(0.5, 0.1, abs(fract(u.x * cols) - 0.5)) * smoothstep(0.2, 0.9, run) * step(0.3, s);
    float big = 0.5 + 0.5 * sin(u.x * 31.0 + shell * 2.0) * sin(u.x * 13.0 + t * 0.2);
    float ends = smoothstep(1.0, 0.88, u.y) * smoothstep(1.0 - reach, 1.0 - reach + 0.16, u.y);
    float a = (0.16 + 0.17 * big + line * (0.3 + hail * 0.4)) * ends * show * smoothstep(20.0, 160.0, far);
    gl_FragColor = vec4(mix(tint, vec3(1.0), line * 0.4 + hail * 0.4), a);
    #include <colorspace_fragment>
  }`;

export function makeRain(cloud, light) {
  const group = new Group(), tint = new Color('#6f86c4').lerp(light.mid, 0.28), shells = [0.94, 0.68, 0.4].map((r, i) => {
    const uniforms = { t: { value: 0 }, show: { value: 0 }, reach: { value: 0 }, hail: { value: 0 }, shell: { value: i }, tint: { value: tint }, lean: { value: new Vector2() } };
    const m = new Mesh(new CylinderGeometry(r * 0.92, r, 1, 56, 8, true).translate(0, -0.5, 0), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, side: DoubleSide }));
    m.renderOrder = 3 - i;
    group.add(m);
    return uniforms;
  });
  let show = 0;
  return {
    group,
    follow(sortie, t, dt) {
      const on = cloud.phase === 'raining';
      show += ((on ? 1 : 0) - show) * Math.min(1, dt * 0.9);
      group.visible = show > 0.01;
      if (!group.visible) return;
      const [dx, dz, wait] = driftOf(cloud, sortie.sky), r = cloud.kind.rainR * 0.86 * Math.sqrt(cloud.water), deep = cloud.base + 30;
      group.position.set(cloud.x, cloud.base + 14, cloud.z); group.scale.set(r, deep, r);
      for (const u of shells) { u.t.value = t; u.show.value = show; u.reach.value = Math.min(1.2, cloud.rained / (wait * 0.35) + 0.05); u.hail.value = cloud.overdone ? 1 : 0; u.lean.value.set(dx / r, dz / r); }
    },
  };
}
