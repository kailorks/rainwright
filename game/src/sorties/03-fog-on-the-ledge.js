export const fogOnTheLedge = {
  id: 'fog', name: 'Fog on the Ledge', basin: 'high', kind: 'Runway clearing', wind: { from: 300, kt: 3, gust: 0.1 }, start: { x: -2300, z: 150, up: 260, heading: 85, kt: 82 }, light: 'dawn',
  brief: 'A hospital flight is circling above Bell Ledge with a patient aboard and eight minutes of fuel. Salt the fog off the runway, then land first to prove it.',
  who: 'Dr. Ines Vale', says: 'I can see the mountains and I can see you. I cannot see the ground.',
  clouds: [{ kind: 'fog', x: -560, z: 560, still: true }, { kind: 'fog', x: 40, z: 420, still: true }, { kind: 'fog', x: 620, z: 480, still: true }],
  stages: [
    { name: 'Salt', goals: [{ type: 'liftFog' }] },
    { name: 'Prove it', goals: [{ type: 'land', strip: 'bell' }] },
  ],
  bonus: [{ type: 'time', under: 420, worth: 400 }, { type: 'whole', over: 0.95, worth: 200 }],
};
