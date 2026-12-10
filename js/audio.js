// Sound effects, made live with the Web Audio API (no sound files).
(function () {
  "use strict";
  const T = window.TA;
  const VOL = 0.45;

  const S = (T.sound = {
    ctx: null, out: null, muted: false, vol: 1, // vol: 0-1, from the studio's shared Settings

    // Call from every tap or key press. iPhone needs the context made and resumed inside the tap, a silent blip to
    // wake the speaker, and can suspend again later. (Same approach as Block Lobbers.)
    unlock() {
      if (!S.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older browsers */ }
        S.ctx = new AC();
        S.out = S.ctx.createGain();
        S.out.gain.value = S.muted ? 0 : VOL * S.vol;
        S.out.connect(S.ctx.destination);
        const n = S.ctx.sampleRate * 2;
        S.noise = S.ctx.createBuffer(1, n, S.ctx.sampleRate);
        const d = S.noise.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      if (S.ctx.state !== "running") {
        S.ctx.resume().catch(() => {});
        const b = S.ctx.createBufferSource();
        b.buffer = S.ctx.createBuffer(1, 1, 22050);
        b.connect(S.ctx.destination);
        b.start(0);
      }
    },
    mute(m) {
      S.muted = m;
      if (S.out) S.out.gain.setTargetAtTime(m ? 0 : VOL * S.vol, S.ctx.currentTime, 0.01);
    },
    volume(v) { S.vol = Math.max(0, Math.min(1, v)); S.mute(S.muted); },

    tone(f0, f1, dur, vol = 0.3, type = "triangle", at = 0) {
      if (!S.ctx || S.ctx.state !== "running" || S.muted) return;
      const t = S.ctx.currentTime + at, o = S.ctx.createOscillator(), g = S.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(S.out);
      o.start(t);
      o.stop(t + dur + 0.02);
    },
    hiss(freq, q, dur, vol = 0.4, at = 0, type = "bandpass", to = freq) {
      if (!S.ctx || S.ctx.state !== "running" || S.muted) return;
      const t = S.ctx.currentTime + at, b = S.ctx.createBufferSource(), f = S.ctx.createBiquadFilter(), g = S.ctx.createGain();
      b.buffer = S.noise;
      f.type = type;
      f.frequency.setValueAtTime(freq, t);
      f.frequency.exponentialRampToValueAtTime(to, t + dur);
      f.Q.value = q;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      b.connect(f);
      f.connect(g);
      g.connect(S.out);
      b.start(t, Math.random());
      b.stop(t + dur + 0.02);
    },

    tick() { const n = performance.now(); if (n - (S.last || 0) > 45) { S.last = n; S.tone(900, 700, 0.025, 0.06, "square"); } },
    pick() { S.hiss(3200, 2, 0.06, 0.2); S.tone(520, 660, 0.07, 0.14); },
    toss() { S.hiss(700, 1.2, 0.22, 0.45, 0, "bandpass", 2600); },
    boing() { S.tone(170, 420, 0.16, 0.32, "sine"); },
    // An explosion: a crack, a deep thump, a long rumble and falling grit. size 0-3
    boom(size) {
      S.hiss(2600, 0.6, 0.05, 0.9, 0, "highpass", 900);
      S.tone(130 - size * 18, 28, 0.3 + size * 0.16, 1, "sine");
      S.hiss(900 + size * 250, 0.5, 0.5 + size * 0.35, 0.95, 0, "lowpass", 60);
      for (let i = 0; i < 4 + size * 4; i++) S.hiss(1200 + Math.random() * 2400, 4, 0.04, 0.13, 0.25 + Math.random() * (0.4 + size * 0.3));
    },
    // Hollow plastic knocking together
    clack(v = 0.3) { const f = 900 + Math.random() * 700; S.tone(f, f * 0.7, 0.045, v, "triangle"); S.hiss(f * 2, 6, 0.04, v); },
    crumble() { S.hiss(300, 0.7, 0.9, 0.7, 0, "lowpass", 80); for (let i = 0; i < 12; i++) S.hiss(500 + Math.random() * 1200, 3, 0.06, 0.25, Math.random() * 0.8); },
    // A tiny toy voice, higher for player 1
    talk(i, n) { for (let k = 0; k < Math.min(9, n / 4); k++) { const f = (i ? 250 : 330) * (0.85 + Math.random() * 0.4); S.tone(f, f * 0.9, 0.06, 0.07, "square", k * 0.075); } },
    fizz() { S.hiss(5200, 0.8, 1.1, 0.35, 0, "highpass", 2500); },
    hurt() { S.clack(0.45); S.tone(420, 190, 0.2, 0.2, "square"); },
    dig() { S.hiss(500 + Math.random() * 400, 3, 0.05, 0.3); },
    fuse() { S.tone(1250, 1250, 0.05, 0.14, "square"); },
    snap() { S.hiss(3000, 3, 0.05, 0.5); S.tone(760, 300, 0.1, 0.15); },
    ding() { S.tone(1180, 1180, 0.5, 0.2, "sine"); S.tone(1480, 1480, 0.6, 0.16, "sine", 0.14); },
    turn() { S.tone(523, 523, 0.08, 0.12); S.tone(784, 784, 0.1, 0.12, "triangle", 0.08); },
    // Toy-piano jingle; each arena has its own notes (semitones above base).
    jingle(notes, base = 392) {
      notes.forEach((n, i) => {
        const f = base * Math.pow(2, n / 12);
        S.tone(f, f, 0.24, 0.2, "triangle", i * 0.14);
        S.tone(f * 3, f * 3, 0.08, 0.04, "sine", i * 0.14);
      });
    },
    win() { S.jingle([0, 4, 7, 12, 7, 12, 16], 440); },
    lose() { S.jingle([7, 5, 3, 0], 262); },
  });
})();
