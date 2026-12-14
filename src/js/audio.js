// The Neptune Line — Procedural Web Audio Engine (Cozy Space-Jazz + Tactile Train SFX)
window.NL = window.NL || {};

NL.Audio = (function () {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let muted = false;
  let volume = 0.55;
  let musicTimer = null;
  let beatStep = 0;
  let isPlayingMusic = false;
  let currentAct = 1;
  let currentSpeedRatio = 0;

  // Cozy Space-Jazz progressions (Cowboy Bebop / lo-fi Rhodes vibes)
  const CHORDS = {
    1: [ // Warm Venus-Mars Dorian / Maj7 chill
      [146.83, 220.00, 261.63, 329.63, 392.00], // Dm9
      [196.00, 246.94, 293.66, 349.23, 440.00], // G13
      [130.81, 196.00, 246.94, 293.66, 329.63], // Cmaj9
      [110.00, 164.81, 196.00, 246.94, 293.66]  // Am9
    ],
    2: [ // Moody Noir Gas-Giant Jazz (Titan rain)
      [174.61, 220.00, 261.63, 329.63, 392.00], // Fmaj9
      [164.81, 196.00, 246.94, 293.66, 349.23], // Em7b9
      [146.83, 220.00, 261.63, 329.63, 349.23], // Dm9
      [130.81, 196.00, 233.08, 293.66, 329.63]  // C9
    ],
    3: [ // Ethereal Deep-Cobalt Ice Giant Nocturne
      [130.81, 196.00, 246.94, 329.63, 392.00], // Cmaj7
      [116.54, 174.61, 220.00, 293.66, 349.23], // Bbmaj7
      [110.00, 164.81, 196.00, 261.63, 329.63], // Am7
      [146.83, 220.00, 261.63, 329.63, 440.00]  // Dm11
    ]
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : volume;
      masterGain.connect(ctx.destination);

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.34;
      musicGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.72;
      sfxGain.connect(masterGain);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return true;
  }

  function playRhodesChord(freqs, dur) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      // Slight warm detune
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, now);

      const amp = idx === 0 ? 0.14 : 0.065;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.04 + idx * 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(g);
      g.connect(musicGain);
      osc.start(now + idx * 0.02);
      osc.stop(now + dur + 0.05);
    });
  }

  function playBassNote(freq, dur) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.5, now);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(280, now);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.20, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filt);
    filt.connect(g);
    g.connect(musicGain);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function playRailPulse() {
    if (!ctx || muted || currentSpeedRatio < 0.08) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(72 + currentSpeedRatio * 26, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.07);
    const vol = Math.min(0.11, 0.03 + currentSpeedRatio * 0.07);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  function tickMusic() {
    if (!isPlayingMusic || !ctx) return;
    const prog = CHORDS[currentAct] || CHORDS[1];
    const bar = Math.floor(beatStep / 4) % prog.length;
    const beat = beatStep % 4;
    const chord = prog[bar];

    if (beat === 0) {
      playRhodesChord(chord, 2.3);
      playBassNote(chord[0], 0.75);
    } else if (beat === 2) {
      playBassNote(chord[1] * 0.75, 0.6);
      // Soft melody sparkle occasionally
      if (Math.random() < 0.55) {
        const note = chord[2 + Math.floor(Math.random() * (chord.length - 2))] * 2;
        playRhodesChord([note], 1.1);
      }
    } else if (beat === 3 && Math.random() < 0.45) {
      playBassNote(chord[0] * 1.12, 0.45);
    }

    // Gentle rhythmic mag-rail hum
    if (beat === 0 || beat === 2 || (currentSpeedRatio > 0.65 && beat === 1)) {
      playRailPulse();
    }

    beatStep++;
    const tempoMs = Math.max(460, 680 - currentSpeedRatio * 140);
    musicTimer = setTimeout(tickMusic, tempoMs);
  }

  function noiseBurst(dur, highpassFreq, gainVal) {
    if (!ensureCtx() || muted) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(highpassFreq, now);
    filt.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filt);
    filt.connect(g);
    g.connect(sfxGain);
    src.start(now);
  }

  return {
    init(meta) {
      if (meta) {
        muted = !!meta.muted;
        volume = typeof meta.volume === 'number' ? meta.volume : 0.55;
      }
    },
    unlock() {
      if (ensureCtx() && !isPlayingMusic) {
        isPlayingMusic = true;
        tickMusic();
      }
    },
    setAct(act) { currentAct = act || 1; },
    setSpeedRatio(r) { currentSpeedRatio = Math.max(0, Math.min(1.3, r)); },
    setMuted(m) {
      muted = !!m;
      if (masterGain && ctx) masterGain.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.03);
    },
    isMuted() { return muted; },

    playWhistle(notes) {
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      const chord = notes && notes.length ? notes : [220, 277.18, 329.63];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const filt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = chord.length >= 4 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq * 0.985, now);
        osc.frequency.exponentialRampToValueAtTime(freq, now + 0.14);
        osc.frequency.setValueAtTime(freq, now + 0.72);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 1.05);

        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(1100 + i * 250, now);

        const amp = 0.11 / Math.sqrt(chord.length);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(amp, now + 0.08);
        g.gain.setValueAtTime(amp * 0.85, now + 0.65);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

        osc.connect(filt);
        filt.connect(g);
        g.connect(sfxGain);
        osc.start(now);
        osc.stop(now + 1.2);
      });
    },

    playCoolantVent() {
      noiseBurst(0.65, 1600, 0.24);
      noiseBurst(0.50, 750, 0.14);
    },

    playShieldPulse() {
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.35);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.38);
    },

    playDeflect() {
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      [660, 990].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.05);
        g.gain.setValueAtTime(0.16, now + i * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25 + i * 0.05);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + i * 0.05);
        osc.stop(now + 0.32);
      });
    },

    playHit() {
      noiseBurst(0.32, 240, 0.32);
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.32);
    },

    playStationChime() {
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      // Classic cozy Japanese express station arrival chime
      const seq = [523.25, 659.25, 783.99, 1046.50];
      seq.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.14);
        g.gain.setValueAtTime(0.001, now + i * 0.14);
        g.gain.linearRampToValueAtTime(0.14, now + i * 0.14 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.55);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.6);
      });
    },

    playCoin() {
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      [880, 1174.66].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        g.gain.setValueAtTime(0.11, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2 + i * 0.06);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + i * 0.06);
        osc.stop(now + 0.28);
      });
    },

    playClick() {
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.04);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(sfxGain);
      osc.start(now);
      osc.stop(now + 0.06);
    },

    playJumpWarp() {
      if (!ensureCtx() || muted) return;
      const now = ctx.currentTime;
      [180, 270, 360, 540].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 2.4, now + 1.1);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.09, now + 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(now + idx * 0.04);
        osc.stop(now + 1.3);
      });
    }
  };
})();
