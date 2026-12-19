// Rings to fly through: the route rings of a climb-out, and the eight sowing gates that circle a working cloud.
import { Group, Mesh, MeshBasicMaterial, TorusGeometry, Vector3 } from '../../vendor/three.module.min.js';
import { GATES, gateAt } from '../seeding/sowing-gates.js';

const look = new Vector3();
export function hangRings() {
  const group = new Group(), fat = new TorusGeometry(30, 2.3, 10, 48), thin = new TorusGeometry(36, 0.7, 8, 48);
  const make = (color) => { const g = new Group(), a = new Mesh(fat, new MeshBasicMaterial({ color, fog: false })), b = new Mesh(thin, new MeshBasicMaterial({ color: '#fffbe8', transparent: true, opacity: 0.85, fog: false })); g.add(a, b); g.visible = false; group.add(g); return { g, a, b }; };
  const route = [make('#ffc21f'), make('#ff9a1f')], gates = Array.from({ length: GATES }, () => make('#ffc21f'));
  return {
    group,
    follow(s, t) {
      const goal = s.reading?.[s.stage]?.goals.find((g) => g.goal.type === 'rings' && !g.done)?.goal;
      route.forEach((r, i) => {
        const at = goal?.at[(goal.next ?? 0) + i];
        r.g.visible = Boolean(at);
        if (!at) return;
        r.g.position.set(...at);
        const from = goal.at[(goal.next ?? 0) + i - 1] ?? [s.craft.pos.x, at[1], s.craft.pos.z];
        r.g.lookAt(look.set(from[0], at[1], from[2])); r.g.scale.setScalar(i ? 0.95 : 1.12 + Math.sin(t * 4) * 0.04);
      });
      const c = s.working, on = c && ['growing', 'ready'].includes(c.phase) && c.kind.rainR && Math.hypot(c.x - s.craft.pos.x, c.z - s.craft.pos.z) < 1500;
      gates.forEach((r, i) => {
        const steps = on ? (i - c.gateNext + GATES) % GATES : 9;
        r.g.visible = on && steps < 3;
        if (!r.g.visible) return;
        const [x, y, z, a] = gateAt(c, i);
        r.g.position.set(x, y, z); r.g.rotation.set(0, -a, 0);
        r.g.scale.setScalar(steps ? 0.94 : 1.08 + Math.sin(t * 4) * 0.04);
        r.a.material.color.set(steps ? '#ff9a1f' : s.sowing?.right < 1 ? '#ff5a4a' : '#ffd02e'); r.b.material.opacity = steps ? 0.4 : 0.9;
      });
    },
  };
}
