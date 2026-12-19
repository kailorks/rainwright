// What the pilot asks for, whoever the pilot is: hands on keys, a mouse, or the bureau's autopilot.
export const handsOff = () => ({ pitch: 0, roll: 0, yaw: 0, throttle: 0, brake: false, flare: false });

export function easeHands(craft, asked, dt) {
  const s = craft.stick, quick = 1 - Math.exp(-dt * 7);
  s.pitch += (asked.pitch - s.pitch) * quick;
  s.roll += (asked.roll - s.roll) * quick;
  s.yaw += (asked.yaw - s.yaw) * quick;
  craft.throttle = Math.min(1, Math.max(0, craft.throttle + asked.throttle * dt * 0.55));
  craft.braking = asked.brake;
}
