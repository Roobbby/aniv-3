// Web Audio API procedural synthesizer + MP3 BGM player.

import { CONFIG } from '../config/content.js';

export class AudioManager {
  constructor() {
    this._ctx = null;
    this._bgmPlaying = false;
    this._bgmTimer = null;
    this._bgmAudio = null;
    this._step = 0;
  }

  _init() {
    if (!this._ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this._ctx = new AudioCtx();
    }
    if (this._ctx && this._ctx.state === 'suspended') {
      this._ctx.resume();
    }
  }

  // Typewriter text chirp
  playBlip() {
    this._init();
    if (!this._ctx) return;
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440 + Math.random() * 80, this._ctx.currentTime);

    gain.gain.setValueAtTime(0.04, this._ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this._ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this._ctx.destination);

    osc.start();
    osc.stop(this._ctx.currentTime + 0.04);
  }

  // UI button click
  playClick() {
    this._init();
    if (!this._ctx) return;
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(520, this._ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(260, this._ctx.currentTime + 0.05);

    gain.gain.setValueAtTime(0.05, this._ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(this._ctx.destination);

    osc.start();
    osc.stop(this._ctx.currentTime + 0.05);
  }

  // Quest jingle / item found
  playSuccess() {
    this._init();
    if (!this._ctx) return;
    const notes = [261.63, 329.63, 392.00, 523.25]; // C E G C
    notes.forEach((freq, i) => {
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this._ctx.currentTime + i * 0.1);

      gain.gain.setValueAtTime(0.08, this._ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + i * 0.1 + 0.25);

      osc.connect(gain);
      gain.connect(this._ctx.destination);

      osc.start(this._ctx.currentTime + i * 0.1);
      osc.stop(this._ctx.currentTime + i * 0.1 + 0.25);
    });
  }

  // Door opening creak
  playDoor() {
    this._init();
    if (!this._ctx) return;
    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, this._ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(220, this._ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.04, this._ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, this._ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this._ctx.destination);

    osc.start();
    osc.stop(this._ctx.currentTime + 0.2);
  }

  // Candle extinguished sound + magical sparkle
  playBlow() {
    this._init();
    if (!this._ctx) return;
    // Wind noise
    const bufferSize = this._ctx.sampleRate * 0.25;
    const buffer = this._ctx.createBuffer(1, bufferSize, this._ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this._ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this._ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this._ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(150, this._ctx.currentTime + 0.25);

    const gain = this._ctx.createGain();
    gain.gain.setValueAtTime(0.08, this._ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + 0.25);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this._ctx.destination);

    noise.start();
    noise.stop(this._ctx.currentTime + 0.25);

    // Magical chime
    setTimeout(() => this.playSuccess(), 200);
  }

  // MP3 BGM from config (falls back to procedural chiptune if empty)
  isBGMPlaying() {
    return this._bgmPlaying;
  }

  toggleBGM() {
    this._init();
    if (this._bgmPlaying) {
      this.stopBGM();
      return false;
    } else {
      this.startBGM();
      return true;
    }
  }

  startBGM() {
    const src = CONFIG.playlist?.[0]?.src;
    if (src) {
      if (!this._bgmAudio) {
        this._bgmAudio = new Audio(src);
        this._bgmAudio.loop = true;
        this._bgmAudio.volume = 0.5;
      }
      this._bgmPlaying = true;
      this._bgmAudio.play().catch(() => {
        this._bgmPlaying = false;
      });
      return;
    }

    this._init();
    if (!this._ctx) return;
    this._bgmPlaying = true;
    this._step = 0;

    // Melody notes (pentatonic cozy melody)
    const melody = [
      261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66,
      261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 261.63,
    ];

    const playStep = () => {
      if (!this._bgmPlaying) return;
      const freq = melody[this._step % melody.length];
      this._step++;

      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this._ctx.currentTime);

      gain.gain.setValueAtTime(0.03, this._ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0005, this._ctx.currentTime + 0.45);

      osc.connect(gain);
      gain.connect(this._ctx.destination);

      osc.start();
      osc.stop(this._ctx.currentTime + 0.45);

      this._bgmTimer = setTimeout(playStep, 450);
    };

    playStep();
  }

  stopBGM() {
    this._bgmPlaying = false;
    if (this._bgmAudio) this._bgmAudio.pause();
    if (this._bgmTimer) clearTimeout(this._bgmTimer);
  }
}

