// Two pieces of water: the river that wanders through, and the lake whose level you can raise.
import { CircleGeometry, Color, Mesh, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from '../../vendor/three.module.min.js';
import { REACH, RIVER_LEVEL } from './lie-of-the-land.js';

export function layWater(land, light) {
  const look = land.basin.look, uniforms = UniformsUtils.merge([UniformsLib.fog, { t: { value: 0 }, deep: { value: new Color(look.water) }, sky: { value: light.mid.clone() }, sun: { value: light.sunColor.clone() }, at: { value: new Vector3(...light.at).normalize() } }]);
  const water = new ShaderMaterial({
    fog: true, uniforms,
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; vec4 mvPosition = viewMatrix * p; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
      varying vec3 w; uniform float t; uniform vec3 deep, sky, sun, at;
      void main(){
        vec2 p = w.xz * 0.045; vec3 n = normalize(vec3(sin(p.x * 1.7 + t) * 0.05 + sin(p.y * 2.9 - t * 1.3 + p.x) * 0.04, 1.0, cos(p.y * 1.9 + t * 0.8) * 0.05 + sin((p.x + p.y) * 3.1 + t) * 0.03));
        vec3 v = normalize(cameraPosition - w); float f = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        vec3 c = mix(deep, sky, 0.18 + f * 0.75); float g = pow(max(dot(reflect(-at, n), v), 0.0), 70.0);
        c += sun * g * 0.9; float glint = step(0.93, sin(p.x * 9.0 + t * 2.0) * sin(p.y * 11.0 - t)); c += glint * 0.12;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const river = new Mesh(new PlaneGeometry(REACH * 2, REACH * 2).rotateX(-Math.PI / 2), water), k = land.basin.lake;
  river.position.y = RIVER_LEVEL;
  const lake = new Mesh(new CircleGeometry(k.r * 1.04, 40).rotateX(-Math.PI / 2), water);
  lake.position.set(k.x, k.level - 14, k.z);
  return { river, lake, uniforms, fill: (share) => { lake.position.y = k.level - 13 + share * 12; lake.scale.setScalar(0.5 + Math.sqrt(share) * 0.5); } };
}
