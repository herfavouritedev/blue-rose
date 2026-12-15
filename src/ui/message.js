import { CONFIG } from '../config.js';
import { startDaysTogetherCounter } from './counter.js';

/**
 * Character-by-character typewriter reveal with soft glow,
 * "Skip animation" tap, finale crown, and 3-tap crown secret easter egg.
 */
export class MessageController {
  constructor({ onCrownBurst }) {
    this.onCrownBurst = onCrownBurst;
    this.timers = [];
    this.stopDaysTimer = null;
    this.crownTaps = 0;
    this.bound = false;
    this.lineEls = [];
    this.isTyping = false;
  }

  clearTimers() {
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
    if (this.stopDaysTimer) {
      this.stopDaysTimer();
      this.stopDaysTimer = null;
    }
  }

  reset() {
    this.clearTimers();
    this.crownTaps = 0;
    this.isTyping = false;
    this.lineEls = [];

    const card = document.getElementById('letter-card');
    const linesBox = document.getElementById('letter-lines');
    const sigEl = document.getElementById('letter-signature');
    const metaEl = document.getElementById('finale-meta');
    const crownBtn = document.getElementById('royal-crown-btn');
    const secretEl = document.getElementById('crown-secret');
    const skipBtn = document.getElementById('skip-typing-btn');

    card.classList.remove('is-visible');
    card.hidden = true;
    linesBox.innerHTML = '';
    sigEl.classList.remove('is-visible');
    sigEl.textContent = '';
    metaEl.hidden = true;
    crownBtn.classList.remove('is-visible');
    crownBtn.hidden = true;
    secretEl.hidden = true;
    secretEl.textContent = '';
    if (skipBtn) skipBtn.hidden = true;
  }

  finishImmediately() {
    this.clearTimers();
    this.isTyping = false;

    const linesBox = document.getElementById('letter-lines');
    const sigEl = document.getElementById('letter-signature');
    const metaEl = document.getElementById('finale-meta');
    const skipBtn = document.getElementById('skip-typing-btn');

    linesBox.querySelectorAll('.letter-line').forEach((p, i) => {
      p.textContent = CONFIG.heartfeltLines[i] || '';
      p.classList.add('is-visible');
      p.classList.remove('is-typing-active');
    });

    if (skipBtn) skipBtn.hidden = true;
    sigEl.textContent = CONFIG.signature;
    sigEl.classList.add('is-visible');
    metaEl.hidden = false;
    this.stopDaysTimer = startDaysTogetherCounter(CONFIG.anniversaryDate);
  }

  reveal(reducedMotion = false) {
    this.clearTimers();

    const card = document.getElementById('letter-card');
    const linesBox = document.getElementById('letter-lines');
    const sigEl = document.getElementById('letter-signature');
    const metaEl = document.getElementById('finale-meta');
    const closingEl = document.getElementById('closing-line');
    const crownBtn = document.getElementById('royal-crown-btn');
    const secretEl = document.getElementById('crown-secret');
    const skipBtn = document.getElementById('skip-typing-btn');

    linesBox.innerHTML = '';
    this.lineEls = CONFIG.heartfeltLines.map(() => {
      const p = document.createElement('p');
      p.className = 'letter-line';
      linesBox.appendChild(p);
      return p;
    });

    sigEl.textContent = CONFIG.signature;
    closingEl.textContent = CONFIG.closingLine;

    card.hidden = false;
    crownBtn.hidden = false;
    requestAnimationFrame(() => {
      card.classList.add('is-visible');
      crownBtn.classList.add('is-visible');
    });

    if (!this.bound) {
      this.bound = true;
      crownBtn.addEventListener('click', () => {
        this.crownTaps++;
        const rect = crownBtn.getBoundingClientRect();
        this.onCrownBurst?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
        if (this.crownTaps >= 3) {
          secretEl.textContent = CONFIG.crownSecret;
          secretEl.hidden = false;
        }
      });

      skipBtn?.addEventListener('click', () => {
        this.finishImmediately();
      });
    }

    if (reducedMotion) {
      this.finishImmediately();
      return;
    }

    this.isTyping = true;
    if (skipBtn) skipBtn.hidden = false;

    let lineIdx = 0;
    let charIdx = 0;

    const stepType = () => {
      if (!this.isTyping) return;
      if (lineIdx >= CONFIG.heartfeltLines.length) {
        this.isTyping = false;
        if (skipBtn) skipBtn.hidden = true;
        sigEl.classList.add('is-visible');
        this.timers.push(
          setTimeout(() => {
            metaEl.hidden = false;
            this.stopDaysTimer = startDaysTogetherCounter(CONFIG.anniversaryDate);
          }, 360)
        );
        return;
      }

      const targetLine = CONFIG.heartfeltLines[lineIdx];
      const p = this.lineEls[lineIdx];
      p.classList.add('is-visible', 'is-typing-active');

      // Advance smoothly using Unicode-safe Array.from for emojis
      const chars = Array.from(targetLine);
      if (charIdx < chars.length) {
        charIdx++;
        p.textContent = chars.slice(0, charIdx).join('');
        const lastChar = chars[charIdx - 1];
        const delay = lastChar === ',' || lastChar === '.' ? 95 : 26;
        this.timers.push(setTimeout(stepType, delay));
      } else {
        p.classList.remove('is-typing-active');
        lineIdx++;
        charIdx = 0;
        this.timers.push(setTimeout(stepType, 260));
      }
    };

    this.timers.push(setTimeout(stepType, 280));
  }
}
