// Five things that should be true by the last kilometre, checked out loud.
export function checkStable(craft, a) {
  const ref = craft.spec.refKt + craft.ice * 12;
  return [
    { name: 'On the slope', ok: a.whites >= 1 && a.whites <= 3 },
    { name: 'On the line', ok: Math.abs(a.across) < 14 + a.out * 0.04 },
    { name: `${ref - 6}-${Math.round(ref + 14)} kt`, ok: craft.kt > ref - 6 && craft.kt < ref + 14 },
    { name: 'Flaps down', ok: craft.flaps > 0.45 },
    { name: 'Sink under 800', ok: craft.climb > -4.1 },
  ];
}
