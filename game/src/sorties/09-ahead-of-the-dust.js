export const aheadOfTheDust = {
  id: 'dust', name: 'Ahead of the Dust', basin: 'tables', kind: 'Race', wind: { from: 250, kt: 14, gust: 1 }, start: { strip: 'anvil' }, light: 'evening', front: { left: 330, from: 250 },
  brief: 'A dust wall a mile high is coming up the wash. Corn and Wells can still drink before it lands, if you are quick and you are already going home.',
  who: 'Bram Ocotillo', says: 'You will want to look at it. Do not look at it.',
  clouds: [{ kind: 'fair', over: 'corn', upwind: 760 }, { kind: 'fair', over: 'wells', upwind: 900 }, { kind: 'fair', over: 'melon', upwind: 900 }],
  plea: { field: 'melon', stage: 1, say: 'Melon Flats. We can see the wall from the porch. Is there time for us?' },
  stages: [
    { name: 'Blue Corn', goals: [{ type: 'green', field: 'corn', to: 0.38 }] },
    { name: 'Seven Wells', goals: [{ type: 'green', field: 'wells', to: 0.38 }] },
    { name: 'Down before it', goals: [{ type: 'land' }] },
  ],
  bonus: [{ type: 'time', under: 330, worth: 800 }, { type: 'whole', over: 0.85, worth: 250 }],
};
