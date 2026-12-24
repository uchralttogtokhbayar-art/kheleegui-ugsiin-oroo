/* All sound is synthesised here. Nothing is sampled. */
const Sound = (() => {
  let ac, master, tone, verb, piano, L = {}, vol = .7, muted = false, held = false, timers = [], motifOn = 0, breathOn = 0, motifStep = 0, tNext = 0, bNext = 0;

  const buffer = (sec, fn) => {
    const b = ac.createBuffer(2, sec * ac.sampleRate, ac.sampleRate);
    for (let c = 0; c < 2; c++) fn(b.getChannelData(c), ac.sampleRate, c);
    return b;
  };
  const loopable = (d, sr) => { // crossfade the ends so that a loop has no seam
    const n = Math.floor(sr * .5), N = d.length;
    for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[N - n + i] * (1 - k); }
  };
  const white = (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
  const brown = (d) => { let y = 0; for (let i = 0; i < d.length; i++) { y = (y + (Math.random() * 2 - 1) * .02) / 1.02; d[i] = y * 3.5; } };
  const filt = (type, f, q = .7) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  const layer = (name, buf, chain) => {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = buf; s.loop = true; s.loopEnd = buf.duration - .5; g.gain.value = 0;
    [s, ...chain, g].reduce((a, b) => (a.connect(b), b)); g.connect(tone); s.start(); L[name] = g;
  };

  function start() {
    if (ac) return ac.resume();
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    tone = filt('lowpass', 16000); tone.connect(comp); comp.connect(master); master.connect(ac.destination);

    verb = ac.createConvolver();
    verb.buffer = buffer(3.4, (d) => { for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); });
    const vg = ac.createGain(); vg.gain.value = .32; verb.connect(vg); vg.connect(tone);
    piano = ac.createGain(); piano.gain.value = .5; piano.connect(tone); piano.connect(verb);

    // rain: a soft bed, and separate taps on the glass
    layer('rain', buffer(9, (d, sr) => { white(d); loopable(d, sr); }), [filt('highpass', 700), filt('lowpass', 5200)]);
    layer('glass', buffer(11, (d, sr) => {
      for (let k = 0; k < 520; k++) {
        const p = Math.floor(Math.random() * (d.length - sr * .1)), f = 900 + Math.random() * 2600, a = Math.pow(Math.random(), 3) * .5, n = sr * .03;
        for (let i = 0; i < n; i++) d[p + i] += a * Math.sin(6.283 * f * i / sr * (1 - i / n * .2)) * Math.exp(-i / (sr * .005));
      }
    }), [filt('lowpass', 4200)]);
    layer('city', buffer(13, (d, sr) => { brown(d); for (let i = 0; i < d.length; i++) d[i] *= .6 + .4 * Math.sin(i / sr * .97) * Math.sin(i / sr * .41 + 1); loopable(d, sr); }), [filt('lowpass', 210)]);
    layer('room', buffer(7, (d, sr) => { brown(d); loopable(d, sr); }), [filt('bandpass', 130, .5)]);
    layer('vinyl', buffer(8, (d, sr) => {
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * .006;
      for (let k = 0; k < 90; k++) { const p = Math.floor(Math.random() * (d.length - 300)), a = Math.random() * .3; for (let i = 0; i < 60; i++) d[p + i] += a * (Math.random() * 2 - 1) * Math.exp(-i / 9); }
    }), [filt('bandpass', 2400, .4)]);
    level(); tNext = ac.currentTime + 4; bNext = ac.currentTime + 1;
    setInterval(tick, 250);
  }
  const ramp = (p, v, s) => { const t = ac.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + s); };
  const level = (s = 1.2) => ac && ramp(master.gain, muted || held ? 0 : vol * vol * 1.5, s);

  // a felt-damped piano note
  function note(m, t, v = .5, len = 4.5) {
    const f = 440 * Math.pow(2, (m - 69) / 12), g = ac.createGain(), lp = filt('lowpass', 700 + v * 1700);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .30, t + .012); g.gain.exponentialRampToValueAtTime(v * .10, t + .7); g.gain.exponentialRampToValueAtTime(.0004, t + len);
    lp.connect(g); g.connect(piano);
    [[1, 1], [2.001, .42], [3.004, .16], [4.01, .07], [1.0015, .5]].forEach(([r, a]) => {
      const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = f * r; og.gain.value = a; o.connect(og); og.connect(lp); o.start(t); o.stop(t + len + .1);
    });
    noise(t, .035, 900, .02 * v, 1);
  }
  function noise(t, len, f, a, q = .8, type = 'bandpass', slide = 1) {
    const s = ac.createBufferSource(), g = ac.createGain(), b = filt(type, f, q); s.buffer = noise.b || (noise.b = buffer(3, white));
    b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(f * slide, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + len * .38); g.gain.linearRampToValueAtTime(0, t + len);
    s.connect(b); b.connect(g); g.connect(tone); s.start(t, Math.random()); s.stop(t + len + .05);
  }
  // four slow phrases, in D minor
  const M = [[[50, 0], [69, .1], [65, 1.7], [64, 3.3]], [[46, 0], [65, .1], [62, 1.9], [60, 3.1]], [[43, 0], [62, .1], [67, 1.6], [65, 3.4]], [[45, 0], [64, .1], [61, 2.3]]];
  function tick() {
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime;
    if (motifOn > 0 && t > tNext - .4) {
      const p = M[motifStep++ % 4], at = Math.max(t + .05, tNext);
      p.forEach(([m, d]) => { if (motifOn > .4 || m > 50 || Math.random() < .5) note(m + 0, at + d + Math.random() * .05, motifOn * (m < 52 ? .5 : .72)); });
      tNext = at + 7.4 + Math.random() * 1.6;
    }
    if (breathOn > 0 && t > bNext - .4) {
      const at = Math.max(t + .05, bNext);
      noise(at, 1.5, 900, .05 * breathOn, .7, 'bandpass', 1.5); noise(at + 1.9, 2.0, 1000, .042 * breathOn, .6, 'bandpass', .55);
      bNext = at + 5.1;
    }
  }
  // rain, glass, city, room, vinyl, piano, breath, tone
  function mix(m, s = 3.5) {
    if (!ac) return;
    const g = { rain: .085, glass: .22, city: .5, room: .5, vinyl: .5 };
    for (const k in g) ramp(L[k].gain, g[k] * (m[k] ?? 0), s);
    motifOn = m.piano ?? 0; breathOn = m.breath ?? 0;
    if (motifOn && tNext < ac.currentTime) tNext = ac.currentTime + 1.6;
    if (breathOn && bNext < ac.currentTime) bNext = ac.currentTime + .8;
    ramp(tone.frequency, m.tone ?? 15000, s);
  }
  const steps = (n, near = 1) => { if (!ac) return; const t = ac.currentTime + .1; for (let i = 0; i < n; i++) { const a = .12 * near * (1 - i / n * .6); noise(t + i * .78 + Math.random() * .05, .12, 120, a * 2.4, 1, 'lowpass'); noise(t + i * .78 + .09, .07, 420, a * .35); } };
  const cloth = () => { if (!ac) return; const t = ac.currentTime; noise(t, .7, 2600, .022, .6, 'bandpass', .6); noise(t + .35, .5, 1900, .016, .6, 'bandpass', 1.3); };
  const shutter = () => { if (!ac) return; const t = ac.currentTime; noise(t, .03, 3200, .16, 1); noise(t + .09, .04, 2100, .12, 1); };
  const clockTick = (hi) => { if (ac) noise(ac.currentTime, .022, hi ? 3300 : 2500, .07, 5); };
  // the morning ending: a few far birds, and the motif come to rest in major
  function birds(n) { if (!ac) return; const t0 = ac.currentTime + .3; for (let i = 0; i < n; i++) { const t = t0 + i * 1.9 + Math.random() * 1.2, f = 2500 + Math.random() * 900; for (let j = 0; j < 2 + Math.random() * 3; j++) { const o = ac.createOscillator(), g = ac.createGain(), a = t + j * .13; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(f * (j % 2 ? 1.22 : .84), a + .08); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.010, a + .02); g.gain.linearRampToValueAtTime(0, a + .10); o.connect(g); g.connect(verb); g.connect(tone); o.start(a); o.stop(a + .12); } } }
  function resolve() { if (!ac) return; const t = ac.currentTime + .1; [[50, 0], [69, .1], [66, 1.9], [62, 4.2], [45, 4.2], [57, 4.3]].forEach(([m, d]) => note(m, t + d, .62, 7)); }
  const hold = (b, s) => { held = b; level(s); };
  return {
    start, mix, steps, cloth, shutter, clockTick, birds, resolve, hold,
    set volume(v) { vol = v; if (v > 0) muted = false; level(.15); }, get muted() { return muted; },
    toggle() { muted = !muted; level(.6); return muted; },
    sleep(b) { if (ac) b ? ac.suspend() : ac.resume(); }
  };
})();
