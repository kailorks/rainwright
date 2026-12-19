// Sky, sun and far haze on one dome that follows the aeroplane.
import { BackSide, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from '../../vendor/three.module.min.js';

export function hangSky(light) {
  const uniforms = { top: { value: light.top }, mid: { value: light.mid }, low: { value: light.low }, sun: { value: light.sunColor }, at: { value: new Vector3(...light.at).normalize() }, dust: { value: 0 }, flash: { value: 0 } };
  const dome = new Mesh(new SphereGeometry(9000, 48, 24), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, uniforms,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, mid, low, sun, at; uniform float dust, flash;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec3 n = normalize(d); float h = max(n.y, 0.0);
        vec3 c = mix(low, mid, smoothstep(0.0, 0.16, h)); c = mix(c, top, smoothstep(0.1, 0.75, h));
        float s = max(dot(n, at), 0.0);
        c += sun * (pow(s, 9.0) * 0.28 + pow(s, 90.0) * 0.35); c = mix(c, vec3(1.0, 0.97, 0.88), smoothstep(0.9982, 0.9987, s));
        vec2 q = n.xz / (h + 0.18); float streak = noise(q * vec2(1.3, 5.0) + 7.0) * 0.6 + noise(q * vec2(3.0, 11.0)) * 0.4;
        c = mix(c, mix(vec3(1.0), sun, 0.5), smoothstep(0.56, 0.86, streak) * 0.34 * smoothstep(0.03, 0.2, h) * (1.0 - smoothstep(0.4, 0.9, h)));
        c = mix(c, vec3(0.78, 0.5, 0.32), dust * 0.85); c += flash * 0.35;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -10;
  return { dome, uniforms };
}
