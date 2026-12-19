export const hotEngine = {
  id: 'hot', seconds: 12,
  when: (s) => s.craft.heat > 214 && !s.craft.dead,
  write: (s) => ({
    title: 'Engine running hot', say: `${Math.round(s.craft.heat)} degrees at the cylinder heads. She will not keep this up.`,
    one: { label: 'Throttle back, let her cool', cost: 'Slower for a while', then: (t) => { t.craft.throttle = Math.min(t.craft.throttle, 0.55); } },
    two: { label: 'She can take it', cost: 'Risk the engine, +300', then: (t) => { t.wagers.push({ id: 'hotRun', worth: 300, name: 'Ran her hot' }); } },
  }),
};
