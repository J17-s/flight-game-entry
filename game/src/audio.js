export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.06) {
    const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  }
  return {
    ring() { tone(880, 0.18, 'sine', 0.08); setTimeout(() => tone(1320, 0.22, 'sine', 0.07), 70); },
    win() { tone(523, 0.2); setTimeout(() => tone(784, 0.3), 140); },
    crash() { tone(110, 0.5, 'sawtooth', 0.1); },
    click() { tone(660, 0.08, 'square', 0.04); },
  };
}
