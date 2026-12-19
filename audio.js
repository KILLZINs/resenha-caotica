// Resenha Caótica — Web Audio API Synthesizer & Haptic Feedback Engine
// 100% offline, zero external MP3 assets.

(function (global) {
  'use strict';

  const AudioCtx = global.AudioContext || global.webkitAudioContext;
  let ctx = null;
  let soundEnabled = true;
  let hapticsEnabled = true;

  function ensureContext() {
    if (!soundEnabled || !AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function vibrate(pattern) {
    if (!hapticsEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
    }
  }

  function createNoiseBuffer(audioCtx, duration) {
    const sampleRate = audioCtx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function playTone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    duration = 0.12,
    gain = 0.18,
    delay = 0
  }) {
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const SoundFX = {
    init() {
      const unlock = () => {
        ensureContext();
        global.removeEventListener('pointerdown', unlock);
        global.removeEventListener('touchstart', unlock);
      };
      global.addEventListener('pointerdown', unlock, { passive: true });
      global.addEventListener('touchstart', unlock, { passive: true });
    },

    setSoundEnabled(enabled) {
      soundEnabled = Boolean(enabled);
    },

    setHapticsEnabled(enabled) {
      hapticsEnabled = Boolean(enabled);
    },

    isSoundEnabled() {
      return soundEnabled;
    },

    isHapticsEnabled() {
      return hapticsEnabled;
    },

    vibrate,

    tap() {
      vibrate(12);
      playTone({ freq: 520, endFreq: 760, type: 'triangle', duration: 0.06, gain: 0.12 });
    },

    select() {
      vibrate(18);
      playTone({ freq: 620, endFreq: 930, type: 'sine', duration: 0.08, gain: 0.14 });
    },

    flip() {
      vibrate([15, 25, 25]);
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;

      // Swoosh noise burst
      const src = audioCtx.createBufferSource();
      src.buffer = createNoiseBuffer(audioCtx, 0.18);
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(400, now);
      filter.frequency.exponentialRampToValueAtTime(2800, now + 0.16);
      filter.Q.value = 2.2;

      const amp = audioCtx.createGain();
      amp.gain.setValueAtTime(0.001, now);
      amp.gain.linearRampToValueAtTime(0.14, now + 0.04);
      amp.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      src.connect(filter);
      filter.connect(amp);
      amp.connect(audioCtx.destination);
      src.start(now);
      src.stop(now + 0.19);

      // Neon shimmer ping
      playTone({ freq: 587.33, endFreq: 880, type: 'sine', duration: 0.16, gain: 0.12, delay: 0.06 });
    },

    success() {
      vibrate([20, 35, 45]);
      playTone({ freq: 523.25, type: 'triangle', duration: 0.12, gain: 0.16, delay: 0 });
      playTone({ freq: 659.25, type: 'triangle', duration: 0.12, gain: 0.16, delay: 0.08 });
      playTone({ freq: 783.99, type: 'triangle', duration: 0.16, gain: 0.18, delay: 0.16 });
      playTone({ freq: 1046.5, type: 'sine', duration: 0.28, gain: 0.16, delay: 0.24 });
    },

    penalty() {
      vibrate([80, 40, 120]);
      playTone({ freq: 240, endFreq: 170, type: 'sawtooth', duration: 0.22, gain: 0.14, delay: 0 });
      playTone({ freq: 180, endFreq: 95, type: 'sawtooth', duration: 0.34, gain: 0.16, delay: 0.18 });
    },

    rouletteTick(intensity = 0.5) {
      vibrate(8);
      const freq = 680 + intensity * 420;
      playTone({ freq, endFreq: freq * 0.6, type: 'square', duration: 0.032, gain: 0.08 });
    },

    rouletteWin() {
      vibrate([30, 30, 30, 30, 90]);
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((n, idx) => {
        playTone({ freq: n, type: 'triangle', duration: 0.22, gain: 0.15, delay: idx * 0.07 });
      });
    },

    countdownBeep(isFinal = false) {
      if (isFinal) {
        vibrate([60, 30, 100]);
        playTone({ freq: 987.77, endFreq: 1174.66, type: 'square', duration: 0.32, gain: 0.15 });
      } else {
        vibrate(30);
        playTone({ freq: 523.25, type: 'sine', duration: 0.14, gain: 0.18 });
      }
    },

    bombTick(progress = 0) {
      // progress: 0 (calm) -> 1 (imminent explosion)
      const vib = Math.round(12 + progress * 38);
      vibrate(vib);
      const baseFreq = 520 + progress * 680;
      playTone({
        freq: baseFreq,
        endFreq: baseFreq * 0.82,
        type: progress > 0.65 ? 'sawtooth' : 'triangle',
        duration: 0.055,
        gain: 0.12 + progress * 0.1
      });
    },

    bombBoom() {
      vibrate([220, 60, 260, 60, 350]);
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;

      // Sub-bass impact drop
      const sub = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(160, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.75);
      subGain.gain.setValueAtTime(0.45, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      sub.connect(subGain);
      subGain.connect(audioCtx.destination);
      sub.start(now);
      sub.stop(now + 0.88);

      // Filtered white-noise explosion roar
      const noise = audioCtx.createBufferSource();
      noise.buffer = createNoiseBuffer(audioCtx, 0.95);
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.9);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.38, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.95);
    },

    chaosRoll() {
      vibrate(14);
      const freq = 320 + Math.random() * 680;
      playTone({ freq, type: 'square', duration: 0.045, gain: 0.09 });
    }
  };

  global.ResenhaAudio = SoundFX;
})(window);
