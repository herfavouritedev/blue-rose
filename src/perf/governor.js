/**
 * Adaptive device tiering & live FPS governor.
 * Probes capability during the gate screen and automatically steps down
 * quality if average FPS drops below ~45 for a full second.
 */

export const TIER_PRESETS = {
  low: {
    name: 'low',
    maxDpr: 1.25,
    spriteScale: 0.78,
    flowerCount: 6,
    glitterStars: 24,
    goldDust: 12,
    swayEnabled: true,
  },
  medium: {
    name: 'medium',
    maxDpr: 1.5,
    spriteScale: 1.0,
    flowerCount: 9,
    glitterStars: 40,
    goldDust: 22,
    swayEnabled: true,
  },
  high: {
    name: 'high',
    maxDpr: 2.0,
    spriteScale: 1.2,
    flowerCount: 13,
    glitterStars: 60,
    goldDust: 34,
    swayEnabled: true,
  },
};

export function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Compute initial tier from hardware hints & optional measured idle FPS.
 */
export function detectInitialTier(measuredFps = 60) {
  if (prefersReducedMotion()) {
    return { ...TIER_PRESETS.low, swayEnabled: false, reducedMotion: true };
  }

  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const minDim = Math.min(window.innerWidth || 390, window.innerHeight || 640);

  let score = 0;
  if (cores >= 6) score += 2;
  else if (cores >= 4) score += 1;

  if (mem >= 6) score += 2;
  else if (mem >= 3) score += 1;

  if (minDim >= 700) score += 1;

  if (measuredFps < 44) score -= 2;
  else if (measuredFps < 54) score -= 1;

  if (score <= 1) return { ...TIER_PRESETS.low, reducedMotion: false };
  if (score <= 3) return { ...TIER_PRESETS.medium, reducedMotion: false };
  return { ...TIER_PRESETS.high, reducedMotion: false };
}

/**
 * Lightweight FPS probe run during the gate screen (~700ms).
 * Resolves with estimated FPS without blocking interaction.
 */
export function probeGateFps(durationMs = 700) {
  return new Promise((resolve) => {
    if (prefersReducedMotion()) {
      resolve(60);
      return;
    }
    let frames = 0;
    let start = 0;
    let rafId = 0;

    function tick(now) {
      if (!start) start = now;
      frames++;
      if (now - start >= durationMs) {
        const elapsed = (now - start) / 1000;
        resolve(elapsed > 0 ? frames / elapsed : 60);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    // Safety fallback if tab was backgrounded
    setTimeout(() => {
      cancelAnimationFrame(rafId);
      resolve(58);
    }, durationMs + 500);
  });
}

/**
 * Live FPS governor: tracks average FPS over 1-second windows.
 * Never steps up mid-animation; only steps down cleanly if FPS < 45.
 */
export class FpsGovernor {
  constructor(initialTier, onStepDown) {
    this.tier = { ...initialTier };
    this.onStepDown = onStepDown;
    this.stepLevel = 0; // 0 = full tier, 1 = less glitter, 2 = fewer flowers, 3 = lower DPR
    this.frames = 0;
    this.windowStart = 0;
    this.lowStreak = 0;
    this.avgFpsHistory = [];
  }

  recordFrame(now) {
    if (!this.windowStart) {
      this.windowStart = now;
      return;
    }
    this.frames++;
    const elapsed = now - this.windowStart;
    if (elapsed < 1000) return;

    const fps = (this.frames * 1000) / elapsed;
    this.avgFpsHistory.push(fps);
    if (this.avgFpsHistory.length > 30) this.avgFpsHistory.shift();

    this.frames = 0;
    this.windowStart = now;

    if (fps < 45) {
      this.lowStreak++;
      // Step down after 1s below 45 FPS (avoid first-frame cold start blip by checking >= 1)
      if (this.lowStreak >= 1 && this.stepLevel < 3) {
        this.stepDown(fps);
        this.lowStreak = 0;
      }
    } else {
      this.lowStreak = 0;
    }
  }

  stepDown(currentFps) {
    this.stepLevel++;
    if (this.stepLevel === 1) {
      this.tier.glitterStars = Math.max(14, Math.round(this.tier.glitterStars * 0.55));
      this.tier.goldDust = Math.max(6, Math.round(this.tier.goldDust * 0.5));
    } else if (this.stepLevel === 2) {
      this.tier.flowerCount = Math.max(5, Math.min(this.tier.flowerCount - 2, 7));
    } else if (this.stepLevel === 3) {
      this.tier.maxDpr = Math.min(this.tier.maxDpr, 1.15);
      this.tier.swayEnabled = false;
    }
    this.onStepDown?.(this.tier, this.stepLevel, currentFps);
  }

  getAverageFps() {
    if (!this.avgFpsHistory.length) return 60;
    const sum = this.avgFpsHistory.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.avgFpsHistory.length);
  }
}
