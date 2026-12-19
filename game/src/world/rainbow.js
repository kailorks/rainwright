// A rainbow, opposite the sun, once rain has reached the ground.
import { AdditiveBlending, Mesh, RingGeometry, ShaderMaterial, Vector3 } from '../../vendor/three.module.min.js';

export function makeRainbow(light) {
  const uniforms = { show: { value: 0 } }, away = new Vector3(-light.at[0], 0, -light.at[2]).normalize();
  const mesh = new Mesh(new RingGeometry(2350, 2650, 90, 1, 0, Math.PI), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2, uniforms,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 p; uniform float show; void main(){ float k = (length(p.xy) - 2350.0) / 300.0; vec3 c = clamp(abs(mod((1.0 - k) * 4.6 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); gl_FragColor = vec4(c * 0.42, smoothstep(0.0, 0.2, k) * smoothstep(1.0, 0.8, k) * show * smoothstep(0.0, 500.0, p.y)); }',
  }));
  return { mesh, uniforms, follow(at, want, dt) { uniforms.show.value += (want - uniforms.show.value) * dt * 0.3; mesh.visible = uniforms.show.value > 0.01; mesh.position.set(at.x + away.x * 3600, -700, at.z + away.z * 3600); mesh.lookAt(at.x, -700, at.z); } };
}
