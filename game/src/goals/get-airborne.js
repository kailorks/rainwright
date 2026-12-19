export const takeoff = {
  read: (g, s) => ({ text: 'Take off and climb away', done: g.done ||= !s.craft.onGround && s.craft.above > 45, now: s.craft.onGround ? `${Math.round(s.craft.kt)} kt` : `${Math.round(s.craft.above * 3.28)} ft` }),
};
