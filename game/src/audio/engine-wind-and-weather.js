// All sound is made here, live: engine, slipstream, rain, flare hiss, bells and thunder. No recordings.
export function openSound(settings) {
  let ac = null, out, engine, engine2, prop, filter, engineGain, wind, windGain, rain, rainGain, hiss, hissGain, buzz, buzzGain, pad;
  const start = () => {
    if (ac) return ac.resume();
    ac = new AudioContext(); out = ac.createGain(); out.gain.value = settings.sound; out.connect(ac.destination);
    const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const air = (type, freq, q) => { const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; n.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; n.connect(f).connect(g).connect(out); n.start(); return [f, g]; };
    const tone = (type, g) => { const o = ac.createOscillator(); o.type = type; o.connect(g); o.start(); return o; };
    filter = ac.createBiquadFilter(); filter.type = 'lowpass'; engineGain = ac.createGain(); engineGain.gain.value = 0; filter.connect(engineGain).connect(out);
    engine = tone('sawtooth', filter); engine2 = tone('square', filter); prop = tone('triangle', filter);
    [wind, windGain] = air('bandpass', 500, 0.5); [rain, rainGain] = air('highpass', 2600, 0.3); [hiss, hissGain] = air('bandpass', 3800, 1.2);
    buzzGain = ac.createGain(); buzzGain.gain.value = 0; buzzGain.connect(out); buzz = tone('square', buzzGain); buzz.frequency.value = 440;
    pad = ac.createGain(); pad.gain.value = 0.5; pad.connect(out);
  };
  const bell = (freq, when = 0, loud = 0.16, long = 0.9, type = 'sine') => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + long); o.connect(g).connect(out); o.start(t); o.stop(t + long); };
  const boom = (far) => { if (!ac) return; const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + far; n.buffer = rain && ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = n.buffer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / ac.sampleRate) * (0.6 + 0.4 * Math.sin(i / 2100)); f.type = 'lowpass'; f.frequency.value = 190; g.gain.value = 1.3; n.connect(f).connect(g).connect(out); n.start(t); };
  const chord = (notes, gap = 0.07) => notes.forEach((n, i) => bell(n, i * gap));
  const NEWS = {
    flareLit: () => bell(180, 0, 0.12, 0.25, 'triangle'), gate: () => chord([880, 1174], 0.05), ring: (a) => chord(a.near ? [784, 988, 1318] : [784, 988]), flareOut: (a) => (a.mark > 0.72 ? chord([659, 784, 988].map((f) => f * (1 + Math.min(a.run, 6) * 0.06))) : bell(196, 0, 0.12, 0.5)),
    cloudReady: () => chord([523, 659, 784, 1046], 0.09), rainStarts: () => { boom(0.1); chord([392, 494, 587, 784], 0.16); }, bolt: (a) => boom(a.hits ? 0 : 0.5), overseeded: () => chord([330, 262, 196], 0.12), goal: () => chord([523, 659, 784, 1046, 1318], 0.08), bonus: () => chord([988, 1318]), cleanTurn: () => chord([740, 880]),
    touchdown: (a) => { bell(90, 0, 0.3, 0.3, 'triangle'); if (a.grade.points > 75) chord([587, 740, 880], 0.1); }, hurt: () => { bell(70, 0, 0.35, 0.35, 'square'); }, crash: () => boom(0), decision: () => chord([880, 880, 1174], 0.12), stage: () => chord([494, 587, 740], 0.1), engineQuits: () => chord([330, 247, 165], 0.22),
  };
  return {
    start, chord,
    louder: (v) => { settings.sound = v; if (out) out.gain.value = v; },
    listen: (s) => s.news.read((what, about) => NEWS[what]?.(about)),
    follow(s, on) {
      if (!ac) return;
      const c = s?.craft, t = ac.currentTime, to = (p, v) => p.setTargetAtTime(v, t, 0.09);
      if (!on || !c) { [engineGain, windGain, rainGain, hissGain, buzzGain].forEach((g) => to(g.gain, 0)); return; }
      const f = 30 + c.rpm * 62; to(engine.frequency, f * 2); to(engine2.frequency, f * 1.005); to(prop.frequency, f * 3.01); to(filter.frequency, 240 + c.rpm * 780 + c.throttle * 420); to(engineGain.gain, c.dead ? 0 : 0.05 + c.rpm * 0.09);
      to(wind.frequency, 320 + c.v * 12); to(windGain.gain, Math.min(0.26, (c.v / 70) ** 2 * 0.17 + c.buffet * 0.12)); to(rainGain.gain, c.inHail ? 0.3 : c.inRain ? 0.15 : 0); to(hissGain.gain, s.flares.length ? 0.07 : 0); to(buzzGain.gain, c.buffet > 0.45 && !c.onGround ? 0.035 : 0);
    },
  };
}
