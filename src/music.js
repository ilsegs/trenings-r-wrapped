/* Original melodic dance beat, generated in the browser with Web Audio. 136 BPM, F minor (Fm–Db–Ab–Eb).
   buildMusic(ac, out, t0, sceneBeats, ohScenes) -> {stop(), length}
   Drops land on every slide change; a crowd "whooo" lands on the scenes in ohScenes.
   In an OfflineAudioContext everything is scheduled at once; live, it is scheduled one bar ahead. */
const BPM = 136, BEAT = 60 / BPM, BAR = 4 * BEAT;

function buildMusic(ac, out, t0, sceneBeats, ohScenes) {
  const sr = ac.sampleRate;
  const noise = ac.createBuffer(1, sr * 2, sr);
  { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const ir = ac.createBuffer(2, Math.floor(sr * 2.4), sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); }

  // ---------- mix ----------
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  const master = ac.createGain(); master.gain.value = 0.7; comp.connect(master); master.connect(out);
  const verb = ac.createConvolver(); verb.buffer = ir; const verbOut = ac.createGain(); verbOut.gain.value = 0.3; verb.connect(verbOut); verbOut.connect(comp);
  const delay = ac.createDelay(1); delay.delayTime.value = BEAT * 0.75; const fb = ac.createGain(); fb.gain.value = 0.35;
  const dlp = ac.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 3500;
  delay.connect(dlp); dlp.connect(fb); fb.connect(delay); const dOut = ac.createGain(); dOut.gain.value = 0.32; dlp.connect(dOut); dOut.connect(comp);
  const bus = ac.createGain(); bus.connect(comp);              // melodic bus, ducked by the kick
  const drums = ac.createGain(); drums.connect(comp);

  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const noiseSrc = (t, dur) => { const s = ac.createBufferSource(); s.buffer = noise; s.start(t, Math.random() * 1.5); s.stop(t + dur); return s; };
  const osc = (type, f, t, len, detune = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune; o.start(t); o.stop(t + len + 0.05); return o; };

  // ---------- instruments ----------
  function kick(t, big = 1) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    env(g, t, 0.002, 1.0 * big, 0.42); o.connect(g); g.connect(drums); o.start(t); o.stop(t + 0.5);
    const c = noiseSrc(t, 0.02), cg = ac.createGain(), hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
    env(cg, t, 0.001, 0.25, 0.015); c.connect(hp); hp.connect(cg); cg.connect(drums);
    bus.gain.setValueAtTime(0.2, t); bus.gain.linearRampToValueAtTime(1, t + BEAT * 0.75);
  }
  function hat(t, v = 0.16, len = 0.045, open = false) {
    const s = noiseSrc(t, len + 0.2), hp = ac.createBiquadFilter(), g = ac.createGain(); hp.type = 'highpass'; hp.frequency.value = open ? 6500 : 8000;
    env(g, t, 0.001, v, open ? 0.18 : len); s.connect(hp); hp.connect(g); g.connect(drums);
  }
  function clap(t, v = 0.5) {
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.9;
    const g = ac.createGain(); bp.connect(g); g.connect(drums); g.connect(verb);
    [0, 0.011, 0.022].forEach((o, i) => { const s = noiseSrc(t + o, 0.2), sg = ac.createGain(); env(sg, t + o, 0.001, v * (i === 2 ? 1 : 0.6), i === 2 ? 0.16 : 0.01); s.connect(sg); sg.connect(bp); });
  }
  function bass(t, f, len, v = 0.7) {
    const lp = ac.createBiquadFilter(), g = ac.createGain(), sg = ac.createGain(); sg.gain.value = 0.35;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(160, t + len); lp.Q.value = 6;
    osc('sine', f, t, len).connect(g); osc('sawtooth', f * 2, t, len).connect(sg); sg.connect(lp); lp.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.setValueAtTime(v, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(bus);
  }
  function supersaw(t, notes, len, v, cutoff) {      // wide offbeat chord stab
    const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(cutoff, t); lp.frequency.exponentialRampToValueAtTime(cutoff * 0.35, t + len);
    lp.connect(g); g.connect(bus); g.connect(verb); env(g, t, 0.006, v, len);
    notes.forEach(n => [-14, 0, 14].forEach(dt => osc('sawtooth', n, t, len, dt).connect(lp)));
  }
  function pluck(t, f, v = 0.13) {                  // arp pluck with delay
    const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.Q.value = 4;
    lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(600, t + 0.16);
    osc('sawtooth', f, t, 0.22, -6).connect(lp); osc('square', f, t, 0.22, 6).connect(lp);
    env(g, t, 0.003, v, 0.2); lp.connect(g); g.connect(bus); g.connect(delay);
  }
  function lead(t, f, len, v = 0.11) {             // bright saw lead for the hook
    const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = 2;
    [-9, 9].forEach(dt => osc('sawtooth', f, t, len, dt).connect(lp)); osc('square', f / 2, t, len).connect(lp);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.setValueAtTime(v * 0.8, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    lp.connect(g); g.connect(bus); g.connect(delay); g.connect(verb);
  }
  function pad(t, notes, len, v = 0.03, cutoff = 900, toComp = true) {
    const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(cutoff, t);
    lp.connect(g); g.connect(toComp ? comp : bus); g.connect(verb);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len * 0.3); g.gain.setValueAtTime(v, t + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    notes.forEach(n => [-10, 10].forEach(dt => osc('sawtooth', n / 2, t, len, dt).connect(lp)));
    return lp;
  }
  function riser(t, len) {
    const s = noiseSrc(t, len), bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = 2;
    bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(7000, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + len); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.02);
    s.connect(bp); bp.connect(g); g.connect(comp);
  }
  function impact(t, v = 1) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
    env(g, t, 0.003, 0.9 * v, 1.3); o.connect(g); g.connect(drums); o.start(t); o.stop(t + 1.4);
    const s = noiseSrc(t, 1.6), hp = ac.createBiquadFilter(), ng = ac.createGain(); hp.type = 'highpass'; hp.frequency.value = 3500;
    env(ng, t, 0.002, 0.26 * v, 1.4); s.connect(hp); hp.connect(ng); ng.connect(comp); ng.connect(verb);
  }
  function whoo(t, v = 0.5) {
    // crowd "whoooh": several voices, a breathy "wh", pitch swooping up then easing down, vowel moving from u to o
    const outG = ac.createGain(); outG.gain.value = 1; outG.connect(comp); outG.connect(verb); outG.connect(delay);
    const voices = [[1, 0, 1], [1.06, 0.03, 0.7], [0.94, 0.05, 0.7], [1.5, 0.02, 0.35], [0.75, 0.06, 0.45]];
    voices.forEach(([mul, off, lv]) => {
      const s = t + off, len = 1.25;
      const o = ac.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(330 * mul, s); o.frequency.exponentialRampToValueAtTime(620 * mul, s + 0.28);
      o.frequency.setValueAtTime(620 * mul, s + 0.55); o.frequency.exponentialRampToValueAtTime(470 * mul, s + len);
      const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 5 + Math.random(); vg.gain.value = 0; vg.gain.setValueAtTime(0, s + 0.3); vg.gain.linearRampToValueAtTime(12 * mul, s + 0.7);
      vib.connect(vg); vg.connect(o.frequency);
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v * lv, s + 0.12); g.gain.setValueAtTime(v * lv, s + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
      // formants: start like "u" (low F2) and open towards "o"
      [[300, 520, 10, 1], [700, 900, 12, 0.6], [2600, 2700, 14, 0.15]].forEach(([fa, fb2, q, a]) => {
        const bp = ac.createBiquadFilter(), ag = ac.createGain(); bp.type = 'bandpass'; bp.Q.value = q;
        bp.frequency.setValueAtTime(fa, s); bp.frequency.linearRampToValueAtTime(fb2, s + 0.5); ag.gain.value = a * 6;
        o.connect(bp); bp.connect(ag); ag.connect(g);
      });
      g.connect(outG); o.start(s); o.stop(s + len + 0.05); vib.start(s); vib.stop(s + len + 0.05);
      // breath for the "wh"
      const n = noiseSrc(s, 0.35), nbp = ac.createBiquadFilter(), ng = ac.createGain(); nbp.type = 'bandpass'; nbp.frequency.value = 1100; nbp.Q.value = 1.2;
      env(ng, s, 0.02, 0.08 * lv, 0.3); n.connect(nbp); nbp.connect(ng); ng.connect(outG);
    });
  }

  // ---------- arrangement ----------
  const PROG = [[43.65, [349.23, 415.30, 523.25]], [34.65, [277.18, 349.23, 415.30]], [51.91, [311.13, 415.30, 523.25]], [38.89, [311.13, 392.00, 466.16]]]; // Fm Db Ab Eb
  // hook, two eighth-notes per beat, 0 = rest; one line per chord
  const HOOK = [[523.25, 0, 523.25, 622.25, 698.46, 0, 622.25, 523.25], [415.30, 0, 415.30, 523.25, 554.37, 0, 523.25, 415.30],
                [622.25, 0, 622.25, 698.46, 783.99, 0, 698.46, 622.25], [466.16, 0, 466.16, 523.25, 622.25, 0, 523.25, 392.00]];
  const ARP = [0, 1, 2, 1, 2, 0, 1, 2];
  const starts = []; let acc = 0; sceneBeats.forEach(b => { starts.push(acc); acc += b; });
  const total = acc, introBeats = sceneBeats[0], outroStart = starts[starts.length - 1];
  const sceneOf = (i) => { let k = 0; while (k + 1 < starts.length && starts[k + 1] <= i) k++; return k; };
  const hookScenes = new Set(ohScenes); starts.forEach((s, k) => { if (k > 0 && k % 2 === 0) hookScenes.add(k); });

  function scheduleBeat(i) {
    const t = t0 + i * BEAT, inBar = i % 4, bar = Math.floor(i / 4), [root, chord] = PROG[bar % 4], hook = HOOK[bar % 4];
    const nextBoundary = starts.find(s => s > i);
    const beforeDrop = nextBoundary !== undefined && nextBoundary - i <= 1 && i >= introBeats;
    if (i < introBeats) {                                   // intro: filtered arp + pad build-up
      const open = 0.2 + 0.8 * (i / introBeats);
      if (inBar === 0) pad(t, chord, BAR, 0.03, 500 + 1500 * open);
      [0, 0.5].forEach((o, k) => pluck(t + o * BEAT, chord[ARP[(inBar * 2 + k) % 8]] , 0.05 + 0.07 * open));
      hat(t + BEAT / 2, 0.06 + 0.08 * open);
      if (i === introBeats - 4) riser(t, BEAT * 4);
      return;
    }
    if (i >= outroStart) {                                  // outro: big hit, melody rings out
      if (i === outroStart) { impact(t, 1.2); kick(t, 1.2); pad(t, PROG[0][1], BAR * 2.5, 0.05, 1600); lead(t, 698.46, BAR * 1.5, 0.08); }
      if (i > outroStart && i < outroStart + 4) { pluck(t, PROG[0][1][ARP[i % 8]] * 2, 0.06); hat(t + BEAT / 2, 0.05); }
      return;
    }
    const k = sceneOf(i);
    if (starts.includes(i)) impact(t, 0.8);
    if (!beforeDrop) kick(t);
    if (inBar === 1 || inBar === 3) clap(t, beforeDrop ? 0.7 : 0.5);
    hat(t + BEAT / 2, 0.15, 0.04, inBar === 3); if (!beforeDrop) hat(t, 0.05, 0.02);
    if (!beforeDrop) { bass(t + BEAT / 2, root, BEAT * 0.45); if (inBar === 3) bass(t + BEAT * 0.75, root * 1.5, BEAT * 0.22, 0.45); }
    supersaw(t + BEAT / 2, chord, BEAT * 0.4, 0.05, 3000);
    if (inBar === 0) pad(t, chord, BAR, 0.018, 1100);
    // 16th arp: a moving line over the chord, one octave up
    for (let s16 = 0; s16 < 4; s16++) pluck(t + s16 * BEAT / 4, chord[ARP[(inBar * 4 + s16) % 8]] * 2, beforeDrop ? 0.05 : 0.08);
    if (hookScenes.has(k) && !beforeDrop) [0, 1].forEach(e => { const f = hook[(inBar * 2 + e) % 8]; if (f) lead(t + e * BEAT / 2, f, BEAT * 0.48); });
    if (nextBoundary !== undefined && nextBoundary - i === 2) riser(t, BEAT * 2);
  }
  const ohTimes = ohScenes.filter(si => si < starts.length).map(si => t0 + starts[si] * BEAT + BEAT * 0.25);

  let stopped = false, next = 0, timer = null;
  const live = !(typeof OfflineAudioContext !== 'undefined' && ac instanceof OfflineAudioContext);
  const pump = () => {
    if (stopped) return;
    while (next < total && t0 + next * BEAT < ac.currentTime + 1.2) scheduleBeat(next++);
    ohTimes.forEach((ot, j) => { if (ot !== null && ot < ac.currentTime + 1.2) { whoo(Math.max(ot, ac.currentTime), 0.5); ohTimes[j] = null; } });
    if (next >= total && ohTimes.every(x => x === null)) { clearInterval(timer); timer = null; }
  };
  if (live) { pump(); timer = setInterval(pump, 120); }
  else { for (let i = 0; i < total; i++) scheduleBeat(i); ohTimes.forEach(ot => whoo(ot, 0.5)); }
  return { length: total * BEAT + 2.5, stop() { stopped = true; if (timer) clearInterval(timer); } };
}
