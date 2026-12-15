import { CONFIG } from './config.js';
import { createSparkleTextures, GlitterField } from './fx/glitter.js';

const SESSION_KEY = 'arushi_garden_unlocked_v1';

export function isSessionUnlocked() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markSessionUnlocked() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Ignore storage restriction
  }
}

export function normalizeDateInput(raw) {
  return String(raw || '')
    .trim()
    .replace(/[\s\-/.]+/g, '');
}

export async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Initialize the secret password gate with lightweight starfield glitter.
 */
export function initGate({ onUnlock }) {
  const gateScreen = document.getElementById('gate-screen');
  const gateCard = gateScreen.querySelector('.gate-card');
  const gateCanvas = document.getElementById('gate-canvas');
  const form = document.getElementById('gate-form');
  const input = document.getElementById('gate-input');
  const toggleBtn = document.getElementById('gate-toggle-vis');
  const hintEl = document.getElementById('gate-hint');

  // Apply config text
  document.getElementById('gate-eyebrow').textContent = CONFIG.gate.eyebrow;
  document.getElementById('gate-title').textContent = CONFIG.gate.title;
  document.getElementById('gate-subtitle').textContent = CONFIG.gate.subtitle;
  input.placeholder = CONFIG.gate.placeholder;
  document.getElementById('gate-submit').querySelector('span').textContent = CONFIG.gate.buttonText;

  // Lightweight background glitter on gate
  const ctx = gateCanvas.getContext('2d');
  const textures = createSparkleTextures();
  const glitter = new GlitterField(26, 12, textures);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let lastTime = 0;
  let burstParticles = [];
  let destroyed = false;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    gateCanvas.width = Math.round(width * dpr);
    gateCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    glitter.resize(width, height);
  }

  function spawnUnlockBurst() {
    const cx = width * 0.5;
    const cy = height * 0.45;
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
      const speed = 90 + Math.random() * 210;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 10 + Math.random() * 14,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.35,
        gold: i % 3 === 0,
      });
    }
  }

  function loop(now) {
    if (destroyed) return;
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);
    glitter.update(dt, now * 0.001);
    glitter.draw(ctx);

    if (burstParticles.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          burstParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        const tex = p.gold ? textures.goldStar : textures.cyanStar;
        ctx.drawImage(tex, p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      ctx.restore();
    }

    rafId = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  rafId = requestAnimationFrame(loop);

  function cleanup() {
    destroyed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  }

  toggleBtn.addEventListener('click', () => {
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    toggleBtn.setAttribute('aria-pressed', String(!showing));
    toggleBtn.setAttribute('aria-label', showing ? 'Show password digits' : 'Hide password digits');
    input.focus();
  });

  function showWrongFeedback() {
    hintEl.textContent = CONFIG.gate.wrongHint;
    hintEl.classList.add('is-visible');
    gateCard.classList.remove('is-shaking');
    // Force reflow to restart shake animation cleanly
    void gateCard.offsetWidth;
    gateCard.classList.add('is-shaking');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const normalized = normalizeDateInput(input.value);
    if (!normalized) {
      showWrongFeedback();
      input.focus();
      return;
    }

    try {
      const digest = await sha256Hex(normalized);
      if (digest === CONFIG.passwordHash) {
        hintEl.textContent = '';
        hintEl.classList.remove('is-visible');
        markSessionUnlocked();
        spawnUnlockBurst();
        gateScreen.classList.add('is-unlocking');
        setTimeout(() => {
          cleanup();
          gateScreen.hidden = true;
          onUnlock();
        }, 680);
      } else {
        showWrongFeedback();
        input.select();
      }
    } catch {
      hintEl.textContent = 'Please open over HTTPS or localhost to unlock.';
      hintEl.classList.add('is-visible');
    }
  });

  return { cleanup };
}
