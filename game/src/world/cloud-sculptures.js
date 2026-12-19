// Clouds as solid, sculpted things: flat dark bases, heaped bright tops, going indigo as they fill with rain.
import { BufferAttribute, Color, Group, IcosahedronGeometry, BufferGeometry, Mesh, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from '../../vendor/three.module.min.js';
import { dice, noise } from '../core/seeded-noise.js';

// one heap of puffs, flattened underneath, a unit across; tall ones pile up and lean
function heap(seed, tall, flat) {
  const roll = dice(seed), at = [], n = flat ? 22 : Math.round(15 + tall * 9);
  for (let i = 0; i < n; i++) {
    const up = flat ? 0.05 : Math.pow(i / n, 1.15) * tall, wide = flat ? 0.85 : (0.72 - 0.3 * (up / tall)) * (up < 0.25 ? 1.05 : 0.8), a = i * 2.39996 + roll(), d = Math.sqrt(roll()) * wide;
    at.push([Math.cos(a) * d + up * 0.1, up * 0.82, Math.sin(a) * d, (flat ? 0.3 : 0.42 - 0.12 * (up / tall)) * (0.75 + roll() * 0.5)]);
  }
  const P = [], N = [], ball = new IcosahedronGeometry(1, 4), bp = ball.attributes.position;
  for (const [x, y, z, r] of at) {
    for (let i = 0; i < bp.count; i++) {
      const nx = bp.getX(i), ny = bp.getY(i), nz = bp.getZ(i), bump = 1 + (noise(nx * 2.2 + x * 9 + 20, nz * 2.2 + ny * 2 + z * 9 + 20, seed) - 0.5) * 0.42;
      const py = y + ny * r * bump * (flat ? 0.55 : 0.92);
      P.push(x + nx * r * bump, py < 0 ? py * 0.14 : py, z + nz * r * bump);
      N.push(nx, py < 0 ? -1 : ny, nz);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
  geo.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3));
  return geo;
}

const shapes = new Map();
const shapeFor = (kind, turn) => { const key = `${kind.id}${turn}`; if (!shapes.has(key)) shapes.set(key, heap(turn * 71 + kind.tall * 100, kind.tall, kind.id === 'fog')); return shapes.get(key); };

export function makeCloudView(cloud, light) {
  const uniforms = UniformsUtils.merge([UniformsLib.fog, { lit: { value: new Color(cloud.kind.tone) }, dark: { value: new Color(cloud.kind.dark) }, warm: { value: light.sunColor.clone() }, sky: { value: light.mid.clone() }, at: { value: new Vector3(...light.at).normalize() }, full: { value: 0 }, flash: { value: 0 }, show: { value: 1 }, t: { value: 0 }, tall: { value: cloud.kind.tall }, sick: { value: cloud.kind.id === 'hail' ? 1 : 0 } }]);
  const misty = cloud.kind.id === 'fog';
  const paint = new ShaderMaterial({
    fog: true, uniforms, transparent: true, depthWrite: !misty,
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 n, p, v; uniform float t; void main(){ vec3 q = position; q += normal * sin(t * 0.35 + position.x * 6.0 + position.z * 5.0) * 0.012; p = q; n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(q, 1.0); v = normalize(cameraPosition - w.xyz); vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
      varying vec3 n, p, v; uniform vec3 lit, dark, warm, sky, at; uniform float full, flash, show, tall, sick;
      void main(){
        vec3 m = normalize(n); float high = clamp(p.y / (tall * 0.85), 0.0, 1.0), sun = dot(m, at) * 0.5 + 0.5;
        float tone = sun * 0.62 + high * 0.34 + m.y * 0.16 - full * (0.32 - high * 0.16);
        float step3 = smoothstep(0.26, 0.34, tone) * 0.34 + smoothstep(0.46, 0.54, tone) * 0.33 + smoothstep(0.68, 0.76, tone) * 0.33;
        tone = mix(tone, step3, 0.62);
        vec3 shade = mix(dark, vec3(0.2, 0.22, 0.42), full * 0.62); shade = mix(shade, sky, 0.14);
        vec3 c = mix(shade, lit, clamp(tone, 0.0, 1.0)); c = mix(c, c * warm * 1.12, 0.5 * sun);
        float rim = pow(1.0 - max(dot(m, v), 0.0), 2.6); c += warm * rim * 0.26 * smoothstep(0.35, 0.9, sun);
        if (m.y < -0.5) { float curl = sin(p.x * 13.0 + sin(p.z * 9.0) * 1.6) * sin(p.z * 11.0 + sin(p.x * 7.0) * 1.8); c = mix(c, shade * (0.84 + 0.16 * smoothstep(-0.5, 0.6, curl)), 0.82); }
        c = mix(c, c * vec3(0.82, 1.06, 0.92), sick * (1.0 - high)); c += flash * vec3(0.9, 0.85, 1.0) * (0.75 - high * 0.4);
        float soft = ${misty ? '0.62 * smoothstep(0.0, 0.35, max(dot(m, v), 0.0))' : '1.0'};
        gl_FragColor = vec4(c, show * soft);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new Mesh(shapeFor(cloud.kind, cloud.id % 4), paint), group = new Group();
  group.add(mesh);
  mesh.rotation.y = cloud.turn;
  return {
    group,
    follow(t) {
      const full = Math.min(1, cloud.sown) * (cloud.phase === 'spent' ? cloud.fade : 1), big = cloud.r * 1.22 * (cloud.late ? Math.min(1, 0.25 + cloud.age / 22) : 1);
      group.position.set(cloud.x, cloud.base, cloud.z);
      mesh.scale.set(big, big * (0.86 + full * 0.26), big);
      uniforms.full.value += ((cloud.phase === 'raining' ? 1 : full) - uniforms.full.value) * 0.05;
      uniforms.flash.value = cloud.flash; uniforms.t.value = t;
      uniforms.show.value = cloud.phase === 'gone' ? 0 : cloud.fade;
      group.visible = cloud.phase !== 'gone';
    },
    drop: () => paint.dispose(),
  };
}
