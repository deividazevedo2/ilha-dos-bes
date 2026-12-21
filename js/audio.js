/* Sons e música suave gerados por código (WebAudio). Sem arquivos de áudio. */
window.AUDIO = (function () {
  'use strict';
  let ctx = null, master = null, musicGain = null, enabled = true, musicTimer = null, nextT = 0, beat = 0, mood = 'dia';

  function init() {
    if (ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.5; musicGain.connect(master);
    } catch (e) { ctx = null; }
  }
  function resume() { init(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); }

  function tone(freq, t0, dur, type, vol, dest) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);

  function sfx(name) {
    if (!enabled) return; resume(); if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    switch (name) {
      case 'heart': tone(N(84), t, 0.09, 'square', 0.07); tone(N(91), t + 0.07, 0.16, 'square', 0.07); break;
      case 'item': tone(N(79), t, 0.08, 'triangle', 0.12); tone(N(86), t + 0.08, 0.14, 'triangle', 0.12); break;
      case 'talk': tone(N(72 + ((Math.random() * 5) | 0)), t, 0.04, 'square', 0.035); break;
      case 'blip': tone(N(76), t, 0.06, 'square', 0.05); break;
      case 'memo': [72, 76, 79, 84, 88].forEach((n, i) => tone(N(n), t + i * 0.1, 0.4, 'triangle', 0.1)); break;
      case 'quest': [74, 78, 81, 86].forEach((n, i) => tone(N(n), t + i * 0.09, 0.25, 'square', 0.06)); break;
      case 'light': [60, 67, 72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * 0.15, 0.8, 'sine', 0.1)); break;
      case 'hug': [60, 64, 67, 72, 76].forEach((n, i) => tone(N(n), t + i * 0.12, 1.4, 'triangle', 0.09)); break;
      case 'meow': tone(740, t, 0.12, 'triangle', 0.09); tone(560, t + 0.1, 0.18, 'triangle', 0.08); break;
      case 'open': tone(N(67), t, 0.1, 'square', 0.05); tone(N(74), t + 0.08, 0.12, 'square', 0.05); break;
    }
  }

  /* música: progressão C – Am – F – G em arpejos suaves */
  const CH = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]];
  const MEL = [[76, 79, 84, 79], [76, 81, 79, 72], [77, 81, 84, 81], [79, 83, 86, 83]];
  function schedule() {
    if (!ctx || !enabled) return;
    const spb = mood === 'noite' ? 0.62 : mood === 'tarde' ? 0.5 : 0.42;
    while (nextT < ctx.currentTime + 1.2) {
      const bar = Math.floor(beat / 8) % 4, i = beat % 8, ch = CH[bar];
      if (i === 0) tone(N(ch[0] - 12), nextT, spb * 7, 'sine', 0.05, musicGain);
      tone(N(ch[(i % 3) + 1] + (i % 2 ? 12 : 0)), nextT, spb * 1.2, 'triangle', 0.028, musicGain);
      if (i % 2 === 0 && ((beat >> 3) % 2 === 1 || i >= 4)) tone(N(MEL[bar][(i / 2) | 0]), nextT, spb * 1.8, 'sine', 0.03, musicGain);
      nextT += spb; beat++;
    }
  }
  function startMusic() {
    resume(); if (!ctx || musicTimer || !enabled) return;
    nextT = ctx.currentTime + 0.1;
    musicTimer = setInterval(schedule, 250); schedule();
  }
  function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
  function setEnabled(v) {
    enabled = !!v;
    if (enabled) startMusic(); else stopMusic();
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {}); else if (enabled) ctx.resume().catch(() => {});
  });
  function setMood(m) { mood = m; if (musicGain) musicGain.gain.value = m === 'noite' ? 0.4 : 0.5; }
  return { init, resume, sfx, setMood, startMusic, stopMusic, setEnabled, isEnabled: () => enabled };
})();
