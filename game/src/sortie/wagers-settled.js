// Bets made in the air are paid on the ground.
const WON = {
  fumes: (s) => s.craft.fuel / s.craft.spec.tank < 0.12,
  beatFront: (s) => s.front && !s.front.here,
  crooked: (s) => Boolean(s.craft.jam),
  hotRun: (s) => s.craft.parts.engine > 0.5,
  nerve: (s) => !s.sky.cells.some((c) => c.overdone && !c.burst) && s.sky.cells.some((c) => c.tamed && c.sown > 1.08),
};
export const settleWagers = (s) => s.wagers.map((w) => ({ ...w, won: Boolean(WON[w.id]?.(s)) }));
