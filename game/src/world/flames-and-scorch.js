// A grass fire you can see from across the basin: leaning low-poly flames on a black, spreading scar.
import { CircleGeometry, Color, ConeGeometry, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3, Euler } from '../../vendor/three.module.min.js';

const MOST = 72, EACH = 4;
export function kindleFire(s) {
  if (!s.fires.length) return null;
  const group = new Group(), cone = new ConeGeometry(0.5, 1, 5).translate(0, 0.5, 0);
  const outer = new InstancedMesh(cone, new MeshBasicMaterial({ color: '#ff6a1c', fog: false }), MOST * EACH), inner = new InstancedMesh(cone, new MeshBasicMaterial({ color: '#ffd84a', fog: false }), MOST * EACH), scar = new InstancedMesh(new CircleGeometry(1, 9).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: new Color('#33222a'), transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), MOST);
  for (const m of [outer, inner, scar]) { m.frustumCulled = false; group.add(m); }
  const m = new Matrix4(), q = new Quaternion(), at = new Vector3(), size = new Vector3(), lean = new Euler();
  return {
    group,
    follow(t) {
      const { wind } = s.sky, n = Math.min(MOST, s.fires.length);
      for (let i = 0; i < n; i++) {
        const f = s.fires[i], y = s.land.height(f.x, f.z);
        scar.setMatrixAt(i, m.compose(at.set(f.x, y + 1.6, f.z), q.identity(), size.setScalar(34)));
        for (let k = 0; k < EACH; k++) {
          const a = i * 2.1 + k * 1.57, d = k ? 15 : 0, x = f.x + Math.cos(a) * d, z = f.z + Math.sin(a) * d, flick = 0.75 + 0.25 * Math.sin(t * (7 + k) + i * 3.1 + k), tall = f.heat * (k ? 30 : 44) * flick;
          q.setFromEuler(lean.set(wind.z * 0.06, 0, -wind.x * 0.06)); at.set(x, s.land.height(x, z) - 1, z);
          outer.setMatrixAt(i * EACH + k, m.compose(at, q, size.set(17 * f.heat, tall, 17 * f.heat))); inner.setMatrixAt(i * EACH + k, m.compose(at, q, size.set(9 * f.heat, tall * 0.62, 18.5 * f.heat)));
        }
      }
      outer.count = inner.count = n * EACH; scar.count = n;
      for (const g of [outer, inner, scar]) g.instanceMatrix.needsUpdate = true;
    },
  };
}
