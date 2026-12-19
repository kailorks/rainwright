export const firstRain = {
  id: 'first-rain', name: 'First Rain', basin: 'vale', kind: 'Training', wind: { from: 262, kt: 8, gust: 0.2 }, start: { strip: 'copper' }, light: 'morning',
  brief: 'Hollis has not seen rain since spring. One small cloud is sitting upwind of the wheat. Circle it, salt it, and open it when the lane crosses the field.',
  who: 'Odile Marsh', says: 'Seventy to ninety knots, a steady bank, and do not fall in love with the throttle.',
  clouds: [{ kind: 'fair', over: 'hollis', upwind: 620 }],
  stages: [
    { name: 'Up', goals: [{ type: 'takeoff' }, { type: 'rings', text: 'Climb through the rings', at: [[300, -470, 90], [950, -260, 150], [1250, 250, 200]] }] },
    { name: 'Rain', goals: [{ type: 'green', field: 'hollis', to: 0.4 }] },
    { name: 'Home', goals: [{ type: 'land', strip: 'copper' }] },
  ],
  bonus: [{ type: 'clean', n: 2, worth: 250 }, { type: 'whole', over: 0.95, worth: 200 }],
};
