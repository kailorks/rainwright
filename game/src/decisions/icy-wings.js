export const icyWings = {
  id: 'ice', seconds: 12,
  when: (s) => s.craft.ice > 0.4,
  write: (s) => ({
    title: 'Ice on the wings', say: `${Math.round(s.craft.ice * 42)}% of your lift is gone and the stall has come up to meet you.`,
    one: { label: `Blow the boots (${s.craft.bootsLeft} left)`, cost: 'Clears most of it now', then: (t) => { if (t.craft.bootsLeft > 0) { t.craft.bootsLeft--; t.craft.boots = 4; } } },
    two: { label: 'Dive for warm air', cost: 'Save the boots, lose the cloud' },
  }),
};
