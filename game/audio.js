// Synthesized paper-theatre sounds. No external audio files.
(() => {
  let ctx = null;
  let enabled = true;
  let rainSource = null;
  let rainGain = null;
  let noise = null;

  function createNoise() {
    if (!ctx) return null;
    if (noise) return noise;
    const length = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.82 + white * 0.18;
      data[i] = last;
    }
    noise = buffer;
    return noise;
  }

  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      createNoise();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function gain(value) {
    const g = ctx.createGain();
    g.gain.value = value;
    return g;
  }

  function noiseBurst({ duration = 0.08, frequency = 1400, q = 0.8, volume = 0.18, type = 'bandpass' } = {}) {
    if (!ctx) return;
    const source = ctx.createBufferSource();
    source.buffer = createNoise();
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const amp = gain(0);
    const now = ctx.currentTime;
    amp.gain.setValueAtTime(0, now);
    amp.gain.linearRampToValueAtTime(volume, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter).connect(amp).connect(ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.02);
  }

  function tone({ frequency = 440, duration = 0.14, volume = 0.08, type = 'sine', when = 0, slide = 0 } = {}) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = gain(0);
    const now = ctx.currentTime + when;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + slide), now + duration);
    amp.gain.setValueAtTime(0, now);
    amp.gain.linearRampToValueAtTime(volume, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function play(name) {
    if (!enabled || !init()) return;
    const variant = Math.random();
    if (name === 'paper') {
      noiseBurst({ duration: 0.09 + variant * 0.04, frequency: 2400 + variant * 500, q: 0.7, volume: 0.11 });
    } else if (name === 'wood') {
      tone({ frequency: 590 + variant * 70, duration: 0.07, volume: 0.09, type: 'triangle', slide: -180 });
      noiseBurst({ duration: 0.035, frequency: 1600 + variant * 250, volume: 0.05 });
    } else if (name === 'place') {
      tone({ frequency: 400 + variant * 55, duration: 0.08, volume: 0.1, type: 'triangle', slide: -90 });
      noiseBurst({ duration: 0.05, frequency: 2000 + variant * 300, volume: 0.08 });
      if (variant > 0.66) tone({ frequency: 760, duration: 0.06, volume: 0.035, when: 0.03 });
    } else if (name === 'step') {
      noiseBurst({ duration: 0.035, frequency: 900 + variant * 180, q: 0.55, volume: 0.035, type: 'lowpass' });
    } else if (name === 'bell') {
      tone({ frequency: 1180, duration: 0.7, volume: 0.045 });
      tone({ frequency: 1760, duration: 0.6, volume: 0.03, when: 0.03 });
    } else if (name === 'stamp') {
      tone({ frequency: 150, duration: 0.22, volume: 0.16, type: 'sine', slide: -70 });
      noiseBurst({ duration: 0.08, frequency: 700, volume: 0.12, type: 'lowpass' });
    } else if (name === 'chime') {
      tone({ frequency: 660, duration: 0.5, volume: 0.07 });
      tone({ frequency: 880, duration: 0.55, volume: 0.06, when: 0.08 });
      tone({ frequency: 1320, duration: 0.5, volume: 0.04, when: 0.17 });
    } else if (name === 'success') {
      tone({ frequency: 523.25, duration: 0.3, volume: 0.07 });
      tone({ frequency: 659.25, duration: 0.3, volume: 0.07, when: 0.1 });
      tone({ frequency: 783.99, duration: 0.5, volume: 0.06, when: 0.2 });
    } else if (name === 'wrong') {
      tone({ frequency: 330, duration: 0.25, volume: 0.08, type: 'triangle' });
      tone({ frequency: 247, duration: 0.35, volume: 0.07, type: 'triangle', when: 0.14 });
    } else if (name === 'page') noiseBurst({ duration: 0.16, frequency: 3200, q: 1.4, volume: 0.08 });
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    if (!enabled) rain(false);
  }

  function rain(on) {
    if (!enabled || !init()) return;
    if (on) {
      if (rainSource) return;
      const source = ctx.createBufferSource();
      source.buffer = createNoise();
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const amp = gain(0.035);
      source.connect(filter).connect(amp).connect(ctx.destination);
      source.start();
      rainSource = source;
      rainGain = amp;
    } else if (rainSource) {
      try { rainSource.stop(); } catch { /* already stopped */ }
      rainSource = null;
      rainGain = null;
    }
  }

  function setRainVolume(value) {
    if (rainGain) rainGain.gain.value = Math.max(0, Math.min(0.08, value));
  }

  window.SDAudio = {
    init,
    play,
    rain,
    setEnabled,
    setRainVolume,
    get enabled() { return enabled; }
  };
})();
