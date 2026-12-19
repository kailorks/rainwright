// Trees, thousands of them, brown where the land is brown and green the moment it is not.
import { Color, ConeGeometry, IcosahedronGeometry, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from '../../vendor/three.module.min.js';
import { dice, noise } from '../core/seeded-noise.js';
import { REACH, RIVER_LEVEL, stripFrame } from './lie-of-the-land.js';

export function plantTrees(land, ground, winter, many = 5200) {
  const b = land.basin, roll = dice(b.seed * 13), spots = [[], []];
  for (let i = 0; i < many * 6 && spots[0].length + spots[1].length < many; i++) {
    const near = roll() < 0.55, x = (roll() * 2 - 1) * REACH * (near ? 0.62 : 0.97), z = (roll() * 2 - 1) * REACH * (near ? 0.5 : 0.8), y = land.height(x, z);
    if (y < RIVER_LEVEL + 4 || y > b.snowline + 40 || noise(x / 330, z / 330, b.seed + 90) < (near ? 0.5 : 0.42)) continue;
    if (land.strips.some((s) => { const [a, c] = stripFrame(s, x, z); return Math.abs(a) < s.length / 2 + 420 && Math.abs(c) < 70; }) || b.villages.some((v) => Math.hypot(v.x - x, v.z - z) < 90) || Math.hypot(x - b.lake.x, z - b.lake.z) < b.lake.r) continue;
    if (Math.abs(land.height(x + 14, z) - y) > 13 || Math.abs(land.height(x, z + 14) - y) > 13) continue;
    spots[y > 190 || roll() < 0.22 ? 1 : 0].push([x, y, z, 0.75 + roll() * 0.8, roll()]);
  }
  const shapes = [new IcosahedronGeometry(5.2, 1).scale(1, 0.92, 1).translate(0, 6, 0), new ConeGeometry(3.9, 13, 6).translate(0, 7, 0)];
  return shapes.map((geo, k) => {
    const paint = new MeshLambertMaterial({ flatShading: true });
    paint.onBeforeCompile = (sh) => {
      sh.uniforms.thirst = ground.uniforms.thirst; sh.uniforms.span = ground.uniforms.span; sh.uniforms.lush = { value: new Color(winter ? '#e9eef2' : k ? b.look.wet[3] : b.look.wet[1]) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D thirst; uniform float span; varying float vDamp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDamp = smoothstep(0.1, 0.45, texture2D(thirst, vec2(instanceMatrix[3].x, instanceMatrix[3].z) / span + 0.5).r);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 lush; varying float vDamp;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, lush, vDamp);');
    };
    const list = spots[k], mesh = new InstancedMesh(geo, paint, list.length), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), tint = new Color(), old = new Color(b.look.dry[3]).lerp(new Color(k ? '#4d5b3c' : '#7c7a35'), k ? 0.75 : 0.72);
    list.forEach(([x, y, z, s, r], i) => {
      mesh.setMatrixAt(i, m.compose(new Vector3(x, y - 0.6, z), q.setFromAxisAngle(up, r * 6.28), new Vector3(s, s * (0.85 + r * 0.4), s)));
      mesh.setColorAt(i, tint.copy(old).offsetHSL((r - 0.5) * 0.04, 0, (r - 0.5) * 0.1));
    });
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  });
}
