// Procedural Web Audio API engine for RienvaStudy
// Zero external audio files required — 100% original, royalty-free, offline-ready.

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ambientNodes = new Map();
    this.musicTimer = null;
    this.musicGain = null;
    this.isMusicPlaying = false;
    this.currentTrack = null;
    this.chordIndex = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  createNoiseBuffer(seconds = 4, type = 'white') {
    const ctx = this.ensureContext();
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'white') {
        data[i] = white * 0.25;
      } else if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      } else {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 1.8;
      }
    }
    return buffer;
  }

  startAmbient(id, volume = 0.5) {
    this.stopAmbient(id);
    const ctx = this.ensureContext();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * 0.7), ctx.currentTime + 0.35);
    gain.connect(ctx.destination);

    const nodes = [];
    let intervalId = null;

    const addFilteredNoise = (type, filterType, freq, q = 0.8, lfoFreq = 0, lfoGainVal = 0) => {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(4, type);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;
      if (lfoFreq > 0) {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = lfoFreq;
        lfoGain.gain.value = lfoGainVal;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        nodes.push(lfo, lfoGain);
      }
      src.connect(filter);
      filter.connect(gain);
      src.start();
      nodes.push(src, filter);
    };

    switch (id) {
      case 'rain':
        addFilteredNoise('pink', 'bandpass', 1100, 0.6);
        break;
      case 'heavyrain':
        addFilteredNoise('white', 'bandpass', 950, 0.5);
        addFilteredNoise('brown', 'lowpass', 380, 0.7);
        break;
      case 'thunder':
        addFilteredNoise('brown', 'lowpass', 140, 0.8, 0.08, 60);
        break;
      case 'ocean':
        addFilteredNoise('pink', 'lowpass', 480, 0.7, 0.12, 300);
        break;
      case 'river':
        addFilteredNoise('pink', 'bandpass', 720, 0.9, 0.25, 160);
        break;
      case 'waterfall':
        addFilteredNoise('white', 'lowpass', 1800, 0.5);
        break;
      case 'fireplace':
        addFilteredNoise('brown', 'lowpass', 420, 0.7);
        intervalId = setInterval(() => {
          if (Math.random() > 0.45) {
            const pop = ctx.createOscillator();
            const pg = ctx.createGain();
            pop.type = 'triangle';
            pop.frequency.setValueAtTime(180 + Math.random() * 520, ctx.currentTime);
            pg.gain.setValueAtTime(0.06, ctx.currentTime);
            pg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
            pop.connect(pg);
            pg.connect(gain);
            pop.start();
            pop.stop(ctx.currentTime + 0.07);
          }
        }, 260);
        break;
      case 'wind':
        addFilteredNoise('pink', 'bandpass', 340, 2.2, 0.18, 180);
        break;
      case 'birds':
        addFilteredNoise('pink', 'lowpass', 320, 0.7);
        intervalId = setInterval(() => {
          if (Math.random() > 0.35) {
            const osc = ctx.createOscillator();
            const cg = ctx.createGain();
            const base = 2200 + Math.random() * 1400;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(base, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(base * 1.25, ctx.currentTime + 0.09);
            cg.gain.setValueAtTime(0.001, ctx.currentTime);
            cg.gain.linearRampToValueAtTime(0.075, ctx.currentTime + 0.03);
            cg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.19);
            osc.connect(cg);
            cg.connect(gain);
            osc.start();
            osc.stop(ctx.currentTime + 0.21);
          }
        }, 1150);
        break;
      case 'crickets':
        intervalId = setInterval(() => {
          const osc = ctx.createOscillator();
          const cg = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(3800 + Math.random() * 350, ctx.currentTime);
          cg.gain.setValueAtTime(0.001, ctx.currentTime);
          cg.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.02);
          cg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
          osc.connect(cg);
          cg.connect(gain);
          osc.start();
          osc.stop(ctx.currentTime + 0.09);
        }, 180);
        break;
      case 'keyboard':
        intervalId = setInterval(() => {
          if (Math.random() > 0.25) {
            const osc = ctx.createOscillator();
            const kg = ctx.createGain();
            const filter = ctx.createBiquadFilter();
            osc.type = 'square';
            osc.frequency.setValueAtTime(140 + Math.random() * 180, ctx.currentTime);
            filter.type = 'bandpass';
            filter.frequency.value = 1800 + Math.random() * 1000;
            filter.Q.value = 2;
            kg.gain.setValueAtTime(0.055, ctx.currentTime);
            kg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.045);
            osc.connect(filter);
            filter.connect(kg);
            kg.connect(gain);
            osc.start();
            osc.stop(ctx.currentTime + 0.05);
          }
        }, 150);
        break;
      case 'cafe':
        addFilteredNoise('pink', 'bandpass', 650, 0.9, 0.2, 120);
        break;
      case 'library':
        addFilteredNoise('brown', 'lowpass', 220, 0.6);
        break;
      case 'train':
        addFilteredNoise('brown', 'lowpass', 260, 0.8, 0.45, 70);
        break;
      case 'airplane':
        addFilteredNoise('brown', 'lowpass', 300, 0.7);
        break;
      case 'pinknoise':
        addFilteredNoise('pink', 'lowpass', 3500, 0.7);
        break;
      case 'brownnoise':
        addFilteredNoise('brown', 'lowpass', 500, 0.7);
        break;
      case 'fan':
        addFilteredNoise('brown', 'bandpass', 280, 1.2, 0.5, 45);
        break;
      case 'clock':
        intervalId = setInterval(() => {
          const osc = ctx.createOscillator();
          const tg = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(920, ctx.currentTime);
          tg.gain.setValueAtTime(0.07, ctx.currentTime);
          tg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
          osc.connect(tg);
          tg.connect(gain);
          osc.start();
          osc.stop(ctx.currentTime + 0.04);
        }, 1000);
        break;
      default:
        addFilteredNoise('white', 'lowpass', 4000, 0.7);
        break;
    }

    this.ambientNodes.set(id, { gain, nodes, intervalId });
  }

  setAmbientVolume(id, volume) {
    const entry = this.ambientNodes.get(id);
    if (entry && this.ctx) {
      entry.gain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.7), this.ctx.currentTime, 0.08);
    }
  }

  stopAmbient(id) {
    const entry = this.ambientNodes.get(id);
    if (!entry) return;
    if (entry.intervalId) clearInterval(entry.intervalId);
    entry.nodes.forEach((n) => {
      try {
        if (typeof n.stop === 'function') n.stop();
        n.disconnect();
      } catch {}
    });
    try {
      entry.gain.disconnect();
    } catch {}
    this.ambientNodes.delete(id);
  }

  startMusic(track, volume = 0.45) {
    this.stopMusic();
    const ctx = this.ensureContext();
    this.currentTrack = track;
    this.isMusicPlaying = true;
    this.chordIndex = 0;

    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = volume * 0.35;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    this.musicGain.connect(filter);
    filter.connect(ctx.destination);

    const playChord = () => {
      if (!this.isMusicPlaying || !this.currentTrack) return;
      const chord = this.currentTrack.chords[this.chordIndex % this.currentTrack.chords.length];
      this.chordIndex += 1;
      const now = ctx.currentTime;
      const stepMs = (60 / this.currentTrack.bpm) * 1000 * 4;

      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);

        noteGain.gain.setValueAtTime(0.0001, now + idx * 0.04);
        noteGain.gain.linearRampToValueAtTime(0.16 / chord.length, now + idx * 0.04 + 0.18);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + stepMs / 1000 - 0.1);

        osc.connect(noteGain);
        noteGain.connect(this.musicGain);
        osc.start(now + idx * 0.04);
        osc.stop(now + stepMs / 1000);
      });
    };

    playChord();
    const intervalMs = (60 / track.bpm) * 1000 * 4;
    this.musicTimer = setInterval(playChord, intervalMs);
  }

  setMusicVolume(volume) {
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(volume * 0.35, this.ctx.currentTime, 0.08);
    }
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.musicGain) {
      try {
        this.musicGain.disconnect();
      } catch {}
      this.musicGain = null;
    }
  }

  playAlarm(type = 'chime') {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const notes =
      type === 'bell'
        ? [880, 1174.66, 1318.51]
        : type === 'gong'
        ? [196, 293.66, 392]
        : type === 'marimba'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [587.33, 739.99, 880];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'gong' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.18);
      gain.gain.setValueAtTime(0.001, now + i * 0.18);
      gain.gain.linearRampToValueAtTime(0.18, now + i * 0.18 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.18);
      osc.stop(now + i * 0.18 + 1.5);
    });
  }
}

export const audioEngine = new AudioEngine();
