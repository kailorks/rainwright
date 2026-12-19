// Things that stick: an unlucky knock can jam the flaps part way, and then she rolls when you ask for them.
export function maybeJam(craft, roll, by) {
  if (craft.jam || by === 'landing' || roll() > 0.16 || craft.flaps < 0.1) return;
  craft.jam = { part: 'flaps', at: Math.max(0.25, craft.flaps), lean: roll() < 0.5 ? -1 : 1 };
  craft.news.tell('jam', { part: 'flaps' });
}
