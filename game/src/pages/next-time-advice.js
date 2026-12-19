// One honest sentence about what to do better, picked from whatever cost the most.
export function nextTimeAdvice(report) {
  const worst = report.landing?.rows.slice().sort((a, b) => a.good - b.good)[0];
  const faults = [
    { cost: 1 - report.sow, say: 'Most of the smoke missed the updraft. Settle the speed and the bank first, then light the flare.' },
    { cost: (1 - report.whole) * 1.6, say: 'She came home hurt. Stay a wingspan under tall clouds and leave the moment it turns to hail.' },
    { cost: worst ? (1 - worst.good) * 0.8 : 0, say: worst && { Sink: 'Ease the nose up a little sooner and let her run out of speed over the runway.', Centreline: 'Line up further out, so the last kilometre needs no turns.', Touchdown: 'Aim for the painted numbers and hold the slope lamps at two and two.', Speed: `Cross the fence slower: close the throttle and wait.`, Wings: 'Level the wings before the flare, even if you are a little off the line.' }[worst.name] },
    { cost: report.cleanTurns < 4 ? 0.25 : 0, say: 'Hold each turn at one bank for five seconds. Clean turns pay, and the flares burn better in them.' },
  ].sort((a, b) => b.cost - a.cost);
  return faults[0].cost > 0.12 ? faults[0].say : 'Nothing to fix. Try it in a harder aeroplane.';
}
