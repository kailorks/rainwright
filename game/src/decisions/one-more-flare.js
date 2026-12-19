export const oneMoreFlare = {
  id: 'greed', seconds: 12,
  when: (s) => s.working?.phase === 'ready' && s.working.kind.id !== 'fog' && s.number > 1,
  write: (s) => ({
    title: 'The cloud is full', say: `${Math.round(s.working.sown * 100)}% sown. It turns to hail past ${Math.round(s.working.kind.hailAt * 100)}%.`,
    one: { label: 'Leave it, wait for the lane', cost: 'Press X when the rain lane crosses' },
    two: { label: 'One more flare', cost: 'Longer rain, or stones', then: (t) => { t.wagers.push({ id: 'nerve', worth: 350, name: 'Held your nerve' }); } },
  }),
};
