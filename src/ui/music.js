import { CONFIG } from '../config.js';

/**
 * Gentle background music controller.
 * Plays custom MP3 if configured in CONFIG.customAudioPath, otherwise uses
 * a lightweight Web Audio warm chime & ambient pad synth (zero network calls).
 */
export class MusicController {
  constructor() {
    this.playing = false;
    this.audioEl = null;
    this.ctx = null;
    this.masterGain = null;
    this.chordTimer = null;
    this.buttons = [
      document.getElementById('music-btn'),
      document.getElementById('finale-music-btn'),
    ].filter(Boolean);

    for (const btn of this.buttons) {
      btn.addEventListener('click', () => this.toggle());
    }
    this.syncButtons();
  }

  syncButtons() {
    for (const btn of this.buttons) {
      btn.setAttribute('aria-pressed', String(this.playing));
      const label = btn.querySelector('.music-label');
      if (label) {
        const compact = label.dataset.compact === 'true';
        label.textContent = this.playing
          ? (compact ? 'Playing' : 'Music playing')
          : (compact ? 'Music' : 'Tap to hear music');
      } else {
        btn.textContent = this.playing ? 'Music playing' : 'Tap to hear music';
      }
    }
  }

  toggle() {
    if (this.playing) this.stop();
    else this.start();
  }

  start() {
    if (this.playing) return;
    if (CONFIG.customAudioPath) {
      this.startCustomAudio();
    } else {
      this.startWebAudioSynth();
    }
    this.playing = true;
    this.syncButtons();
  }

  stop() {
    this.playing = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.chordTimer) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
    this.syncButtons();
  }

  startCustomAudio() {
    if (!this.audioEl) {
      this.audioEl = new Audio(CONFIG.customAudioPath);
      this.audioEl.loop = true;
      this.audioEl.volume = 0.45;
    }
    this.audioEl.play().catch(() => {
      // Fallback gracefully to synth if custom file missing or blocked
      this.startWebAudioSynth();
    });
  }

  startWebAudioSynth() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.masterGain.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.6);

    // Romantic Dmaj9 -> Bm7 -> Gmaj7 -> A6 progression (Hz)
    const chords = [
      [293.66, 369.99, 440.0, 554.37, 659.25],
      [246.94, 369.99, 440.0, 587.33],
      [196.0, 293.66, 369.99, 493.88],
      [220.0, 329.63, 440.0, 554.37],
    ];
    let step = 0;

    const playChord = () => {
      if (!this.playing || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = chords[step % chords.length];
      step++;

      // Soft warm pad
      notes.slice(0, 3).forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 0.5, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 3.8);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 4.0);
      });

      // Gentle celesta arpeggio chimes
      notes.forEach((freq, i) => {
        const t = now + i * 0.34;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.075, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0006, t + 2.2);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 2.3);
      });
    };

    playChord();
    if (this.chordTimer) clearInterval(this.chordTimer);
    this.chordTimer = setInterval(playChord, 3800);
  }
}
