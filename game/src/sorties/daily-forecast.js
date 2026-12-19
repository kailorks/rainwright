// The daily sortie: the same sky for everyone on the same date, drawn from the date alone.
import { BASINS } from '../basins/index.js';
import { dice } from '../core/seeded-noise.js';

export function todaysForecast(day = new Date().toISOString().slice(0, 10)) {
  const roll = dice([...day].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0), 7)), b = BASINS[Math.floor(roll() * 3)];
  const fields = b.fields.filter((f) => f.id !== 'terrace').sort(() => roll() - 0.5).slice(0, 2 + Math.floor(roll() * 2)), from = 240 + roll() * 60;
  const kinds = ['fair', 'fair', 'tower'];
  return {
    id: `daily-${day}`, daily: true, name: 'Daily Forecast', basin: b.id, kind: day, wind: { from, kt: 7 + roll() * 9, gust: 0.2 + roll() * 0.8 }, start: { strip: b.strips[0].id }, light: ['morning', 'noon', 'evening'][Math.floor(roll() * 3)],
    brief: `Today's sky over ${b.name}: ${fields.map((f) => f.name).join(', ')}. One go, one score, same clouds for everybody.`, who: 'Odile Marsh', says: 'The forecast is a promise somebody else made. You are here to keep it.',
    clouds: fields.map((f) => ({ kind: kinds[Math.floor(roll() * 3)], over: f.id, upwind: 620 + roll() * 300 })),
    stages: [...fields.map((f) => ({ name: f.name, goals: [{ type: 'green', field: f.id, to: 0.38 }] })), { name: 'Home', goals: [{ type: 'land' }] }],
    bonus: [{ type: 'clean', n: 3, worth: 300 }, { type: 'whole', over: 0.95, worth: 250 }],
  };
}
