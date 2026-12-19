// The dust wall: a mile of brown air walking in from upwind.
import { Color, CylinderGeometry, DoubleSide, Mesh, ShaderMaterial } from '../../vendor/three.module.min.js';

export function raiseDust(s) {
  if (!s.front) return null;
  const uniforms = { t: { value: 0 }, show: { value: 1 }, a: { value: new Color('#c98a4e') }, b: { value: new Color('#7c4a35') } };
  const mesh = new Mesh(new CylinderGeometry(5200, 5200, 1500, 60, 1, true, 0, 2.3).translate(0, 600, 0), new ShaderMaterial({
    transparent: true, side: DoubleSide, depthWrite: false, uniforms,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 u; uniform float t, show; uniform vec3 a, b;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec2 p = vec2(u.x * 16.0, u.y * 3.5); float k = n(p + vec2(0.0, -t * 0.12)) * 0.55 + n(p * 2.3 + vec2(t * 0.05, -t * 0.2)) * 0.3 + n(p * 5.1) * 0.15; float top = 0.52 + k * 0.5; float al = smoothstep(top, top - 0.16, u.y) * smoothstep(0.0, 0.12, u.x) * smoothstep(1.0, 0.88, u.x); gl_FragColor = vec4(mix(b, a, smoothstep(0.25, 0.75, k + u.y * 0.3)), al * 0.96 * show);\n#include <colorspace_fragment>\n }`,
  }));
  const from = (s.front.from * Math.PI) / 180;
  return { mesh, follow(t, camera) { const far = Math.max(0.12, Math.min(1, s.front.left / s.front.of)); uniforms.t.value = t; uniforms.show.value = s.front.here ? Math.max(0, 1 - s.front.thick) : 1; mesh.scale.set(far, 0.55 + (1 - far) * 0.45, far); mesh.position.set(camera.x, 0, camera.z); mesh.rotation.y = Math.PI - from - 1.15; } };
}
