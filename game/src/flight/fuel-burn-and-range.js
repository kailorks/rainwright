// Litres, minutes and metres: what is left in the tanks and how far it will carry you.
export function burnFuel(craft, dt) {
  if (craft.dead || craft.sealed) return;
  const leak = craft.parts.engine < 0.5 ? 1.4 : 1;
  craft.perMinute = (1.8 + craft.throttle ** 1.6 * 9.5) * craft.spec.thirst * leak;
  craft.fuel = Math.max(0, craft.fuel - (craft.perMinute * dt) / 60);
}
export const minutesLeft = (craft) => craft.fuel / Math.max(1, craft.perMinute || 5);
export const metresLeft = (craft) => minutesLeft(craft) * 60 * Math.max(25, craft.v) * 0.85;
