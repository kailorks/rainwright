// The warm air under a cloud made visible: pale threads winding up into the base, brighter the better it is fed.
import { Color, CylinderGeometry, DoubleSide, Mesh, ShaderMaterial } from '../../vendor/three.module.min.js';

export function makeUpdraft() {
  const uniforms = { t: { value: 0 }, show: { value: 0 }, tint: { value: new Color('#fff3c9') } };
  const mesh = new Mesh(new CylinderGeometry(0.62, 0.34, 1, 40, 1, true).translate(0, -0.5, 0), new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, uniforms,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 u; uniform float t, show; uniform vec3 tint; void main(){ float a = fract(u.x * 14.0 + u.y * 1.6 + t * 0.05), thread = smoothstep(0.08, 0.0, abs(a - 0.5)); float run = smoothstep(0.25, 0.95, fract(u.y * 2.2 - t * 0.55 + floor(u.x * 14.0 + u.y * 1.6 + t * 0.05) * 0.37)); float ends = smoothstep(0.0, 0.3, u.y) * smoothstep(1.0, 0.86, u.y); gl_FragColor = vec4(tint, (thread * run * 0.75 + 0.035) * ends * show); }',
  }));
  return {
    mesh,
    follow(cloud, t, craft) {
      const on = cloud && (cloud.phase === 'growing' || cloud.phase === 'ready') && cloud.kind.lift > 0;
      mesh.visible = Boolean(on);
      if (!on) return;
      mesh.position.set(cloud.x, cloud.base + 10, cloud.z); mesh.scale.set(cloud.r, Math.min(330, cloud.base - 40), cloud.r);
      uniforms.t.value = t; uniforms.show.value = 0.5 + Math.min(0.5, cloud.sown * 0.5);
    },
  };
}
