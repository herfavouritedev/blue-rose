import { CONFIG } from '../config.js';
import { startDaysTogetherCounter } from './counter.js';

/**
 * Controls the line-by-line heartfelt message reveal, finale crown,
 * and 3-tap crown secret easter egg.
 */
export class MessageController {
  constructor({ onCrownBurst }) {
    this.onCrownBurst = onCrownBurst;
    this.timers = [];
    this.stopDaysTimer = null;
    this.crownTaps = 0;
    this.crownBound = false;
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

    const card = document.getElementById('letter-card');
    const linesBox = document.getElementById('letter-lines');
    const sigEl = document.getElementById('letter-signature');
    const metaEl = document.getElementById('finale-meta');
    const crownBtn = document.getElementById('royal-crown-btn');
    const secretEl = document.getElementById('crown-secret');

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

    linesBox.innerHTML = '';
    const lineEls = CONFIG.heartfeltLines.map((text) => {
      const p = document.createElement('p');
      p.className = 'letter-line';
      p.textContent = text;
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

    const stepDelay = reducedMotion ? 120 : 1150;
    lineEls.forEach((el, idx) => {
      const id = setTimeout(() => {
        el.classList.add('is-visible');
      }, 250 + idx * stepDelay);
      this.timers.push(id);
    });

    const afterLinesDelay = 350 + lineEls.length * stepDelay;
    this.timers.push(
      setTimeout(() => {
        sigEl.classList.add('is-visible');
      }, afterLinesDelay)
    );

    this.timers.push(
      setTimeout(() => {
        metaEl.hidden = false;
        this.stopDaysTimer = startDaysTogetherCounter(CONFIG.anniversaryDate);
      }, afterLinesDelay + (reducedMotion ? 100 : 650))
    );

    if (!this.crownBound) {
      this.crownBound = true;
      crownBtn.addEventListener('click', () => {
        this.crownTaps++;
        const rect = crownBtn.getBoundingClientRect();
        this.onCrownBurst?.(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
        if (this.crownTaps >= 3) {
          secretEl.textContent = CONFIG.crownSecret;
          secretEl.hidden = false;
        }
      });
    }
  }
}
