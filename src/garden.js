import { CONFIG } from './config.js';
import { buildFlowerSpriteAtlas } from './flowers/sprites.js';
import { drawGrowingStem, easeOutCubic } from './flowers/stem.js';
import { drawBlueRose } from './flowers/rose.js';
import { drawPinkLily } from './flowers/lily.js';
import { createSparkleTextures, GlitterField } from './fx/glitter.js';
import { BurstManager } from './fx/burst.js';
import { FpsGovernor } from './perf/governor.js';
import { updateLanguageCounter } from './ui/counter.js';
import { MessageController } from './ui/message.js';
import { MusicController } from './ui/music.js';
import { initPhotoGallery } from './ui/gallery.js';

/**
 * Airy botanical bouquet blueprint with clearly visible green stems ("sticks")
 * fanning upward from a gold-ribbon hand-tied bundle:
 * alternating velvet royal-blue roses and pink Stargazer lilies.
 */
const BOUQUET_BLUEPRINT = [
  // Hero pair (tall center-left Blue Rose + tall center-right Pink Stargazer Lily with bud)
  { type: 'rose', dx: -0.14, dy: -0.46, radius: 46, stemCurve: -0.06, delay: 1.4, rot: -0.08, bud: false },
  { type: 'lily', dx: 0.16, dy: -0.48, radius: 50, stemCurve: 0.06, delay: 2.3, rot: 0.14, bud: true },
  // Center crown Blue Rose + mid-left Pink Lily
  { type: 'rose', dx: 0.02, dy: -0.58, radius: 44, stemCurve: 0.01, delay: 3.1, rot: 0.05, bud: false },
  { type: 'lily', dx: -0.29, dy: -0.34, radius: 46, stemCurve: -0.1, delay: 3.7, rot: -0.24, bud: true },
  // Mid-right Blue Rose + lower center Pink Lily
  { type: 'rose', dx: 0.29, dy: -0.33, radius: 43, stemCurve: 0.1, delay: 4.2, rot: 0.18, bud: false },
  // Medium-tier framing stems
  { type: 'lily', dx: 0.01, dy: -0.34, radius: 44, stemCurve: -0.02, delay: 4.7, rot: 0.04, bud: false },
  { type: 'rose', dx: -0.24, dy: -0.52, radius: 38, stemCurve: -0.09, delay: 5.1, rot: -0.18, bud: false },
  // High-tier botanical depth
  { type: 'rose', dx: 0.24, dy: -0.51, radius: 38, stemCurve: 0.09, delay: 5.5, rot: 0.16, bud: false },
  { type: 'lily', dx: -0.11, dy: -0.27, radius: 41, stemCurve: -0.04, delay: 5.9, rot: -0.12, bud: false },
];

export function startGarden({ languages, initialTier }) {
  const canvas = document.getElementById('garden-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });

  const introOverlay = document.getElementById('intro-overlay');
  const introText = document.getElementById('intro-text');
  introText.textContent = CONFIG.introLine;

  const floatBox = document.getElementById('floating-phrase');
  const floatNative = document.getElementById('floating-native');
  const floatLang = document.getElementById('floating-lang');
  const replayBtn = document.getElementById('replay-btn');

  const textures = createSparkleTextures();
  const atlas = buildFlowerSpriteAtlas(languages, initialTier.spriteScale);
  const glitter = new GlitterField(initialTier.glitterStars, initialTier.goldDust, textures);
  const burst = new BurstManager(textures, languages);
  new MusicController();
  initPhotoGallery();

  const messageCtrl = new MessageController({
    onCrownBurst: (vx, vy) => {
      const rect = canvas.getBoundingClientRect();
      burst.spawn(vx - rect.left, vy - rect.top, true);
    },
  });

  let width = 390;
  let height = 844;
  let dpr = 1;
  let activeTier = {
    ...initialTier,
    flowerCount: initialTier.name === 'low' ? 5 : initialTier.name === 'medium' ? 7 : 9,
  };
  let flowers = [];
  let parallaxX = 0;
  let parallaxY = 0;
  let targetParallaxX = 0;
  let targetParallaxY = 0;

  let sceneElapsed = 0;
  let lastFrameTime = 0;
  let rafId = 0;
  let isPaused = false;
  let messageTriggered = false;
  let lastPhraseStep = -1;
  let resizeTimer = 0;

  const governor = new FpsGovernor(activeTier, (updatedTier) => {
    activeTier = { ...updatedTier };
    glitter.setBudget(activeTier.glitterStars, activeTier.goldDust);
    if (flowers.length > activeTier.flowerCount) {
      flowers = flowers.slice(0, activeTier.flowerCount);
    }
    const desiredDpr = Math.min(window.devicePixelRatio || 1, activeTier.maxDpr);
    if (Math.abs(desiredDpr - dpr) > 0.15) {
      resizeCanvas(false);
    }
  });

  window.__gardenPerf = {
    get tier() {
      return activeTier.name;
    },
    get avgFps() {
      return governor.getAverageFps();
    },
    get flowerCount() {
      return flowers.length;
    },
  };

  function computeLayout() {
    // Keep the ribbon knot high enough to show long crossed green stems below & tall stems above
    const anchorX = width * 0.5;
    const ribbonY = height * 0.80;
    const availH = Math.max(210, height - 125);
    const span = Math.min(width * 0.96, availH * 1.15);
    const scaleFactor = Math.max(0.56, Math.min(1.16, Math.min(width / 430, availH / 370)));

    const count = Math.min(activeTier.flowerCount, BOUQUET_BLUEPRINT.length);
    flowers = BOUQUET_BLUEPRINT.slice(0, count).map((bp, i) => {
      const headX = anchorX + bp.dx * span * 1.05;
      const headY = ribbonY + bp.dy * availH * 0.92;
      // Stems extend below the ribbon tie like a hand-held bouquet!
      const base = {
        x: anchorX - bp.dx * 48,
        y: Math.min(height - 10, ribbonY + 42 + (i % 3) * 6),
      };
      const ctrl = {
        x: anchorX + bp.dx * span * 0.25 + bp.stemCurve * span * 0.5,
        y: (ribbonY + headY) * 0.52,
      };

      const thorns =
        bp.type === 'rose'
          ? [
              { at: 0.34, side: 1 },
              { at: 0.56, side: -1 },
              { at: 0.74, side: 1 },
            ]
          : null;

      return {
        index: i,
        type: bp.type,
        bud: bp.bud,
        delay: activeTier.reducedMotion ? i * 0.08 : bp.delay,
        radius: bp.radius * scaleFactor,
        rot: bp.rot,
        swayPhase: i * 0.85,
        swayAmp: (2.2 + (i % 3) * 1.1) * scaleFactor,
        ribbonPos: { x: anchorX, y: ribbonY },
        stem: {
          base,
          ctrl,
          head: { x: headX, y: headY },
          thickness: (bp.type === 'rose' ? 4.1 : 3.6) * scaleFactor,
          spriteScale: atlas.scale,
          thorns,
          leaves: [
            { at: 0.38, angle: -0.78, scale: 0.42 * scaleFactor },
            { at: 0.62, angle: 0.74, scale: 0.38 * scaleFactor },
          ],
        },
      };
    });
  }

  function resizeCanvas(relayout = true) {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(300, rect.width || window.innerWidth);
    height = Math.max(300, rect.height || window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, activeTier.maxDpr);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    glitter.resize(width, height);
    if (relayout) computeLayout();
  }

  function drawBouquetRibbon(rx, ry, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(rx, ry);

    // Champagne-gold satin tie wrapping the green stems
    const grad = ctx.createLinearGradient(-22, -6, 22, 8);
    grad.addColorStop(0, '#9e7214');
    grad.addColorStop(0.5, '#f9ecc4');
    grad.addColorStop(1, '#c59b27');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(-18, -5, 36, 10, 5);
    ctx.fill();

    // Flowing satin ribbon tails
    ctx.strokeStyle = 'rgba(246, 231, 189, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 5);
    ctx.quadraticCurveTo(-18, 18, -26, 34);
    ctx.moveTo(6, 5);
    ctx.quadraticCurveTo(18, 18, 26, 34);
    ctx.stroke();
    ctx.restore();
  }

  function resetSequence() {
    sceneElapsed = 0;
    messageTriggered = false;
    lastPhraseStep = -1;
    messageCtrl.reset();
    floatBox.classList.remove('is-visible');
    updateLanguageCounter(0, languages.length);
  }

  function updateHudTimeline() {
    const reduced = activeTier.reducedMotion;
    const introEnd = reduced ? 0.8 : 2.1;

    if (sceneElapsed < introEnd) {
      introOverlay.classList.add('is-visible');
    } else {
      introOverlay.classList.remove('is-visible');
    }

    const countStart = reduced ? 0.3 : 1.4;
    const countSpan = reduced ? 1.0 : 6.0;
    if (sceneElapsed > countStart) {
      const ratio = Math.min(1, (sceneElapsed - countStart) / countSpan);
      const val = Math.max(1, Math.round(easeOutCubic(ratio) * languages.length));
      updateLanguageCounter(val, languages.length);
    }

    if (!reduced && sceneElapsed > 2.0) {
      const step = Math.floor((sceneElapsed - 2.0) / 2.6);
      if (step !== lastPhraseStep) {
        lastPhraseStep = step;
        const entry = languages[(step * 7) % languages.length];
        floatBox.classList.remove('is-visible');
        setTimeout(() => {
          if (!floatBox) return;
          floatNative.textContent = entry.text;
          floatLang.textContent = entry.lang;
          floatBox.classList.add('is-visible');
        }, 180);
      }
    }

    const letterAt = reduced ? 1.35 : 7.0;
    if (!messageTriggered && sceneElapsed >= letterAt) {
      messageTriggered = true;
      messageCtrl.reveal(reduced);
    }
  }

  function renderFrame(now) {
    if (isPaused) return;
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    sceneElapsed += dt;

    governor.recordFrame(now);
    canvas.dataset.tier = activeTier.name;
    canvas.dataset.fps = String(governor.getAverageFps());
    canvas.dataset.flowers = String(flowers.length);
    updateHudTimeline();

    parallaxX += (targetParallaxX - parallaxX) * 0.07;
    parallaxY += (targetParallaxY - parallaxY) * 0.07;

    ctx.clearRect(0, 0, width, height);

    glitter.update(dt, sceneElapsed);
    glitter.draw(ctx);

    const stemDur = activeTier.reducedMotion ? 0.45 : 1.2;
    const bloomDur = activeTier.reducedMotion ? 0.55 : 1.6;

    ctx.save();
    ctx.translate(parallaxX, parallaxY);

    // Draw green botanical stems & leaves first
    const tips = [];
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      const localT = sceneElapsed - f.delay;
      if (localT <= 0) {
        tips.push(null);
        continue;
      }
      const stemProg = Math.min(1, localT / stemDur);
      const sway =
        activeTier.swayEnabled && !activeTier.reducedMotion
          ? Math.sin(sceneElapsed * 1.1 + f.swayPhase) * f.swayAmp * stemProg
          : 0;
      const leafSprite = f.type === 'rose' ? atlas.roseLeaf : atlas.lilyLeaf;
      const tip = drawGrowingStem(ctx, f.stem, leafSprite, easeOutCubic(stemProg), sway);
      tips.push({ tip, sway });
    }

    // Draw satin ribbon wrap around the gathered green stems
    if (flowers.length) {
      const firstStemProg = Math.min(1, Math.max(0, (sceneElapsed - flowers[0].delay) / stemDur));
      drawBouquetRibbon(flowers[0].ribbonPos.x, flowers[0].ribbonPos.y, firstStemProg);
    }

    // Draw flower heads (back-to-front so foreground hero rose & pink lily stand crisp)
    for (let i = flowers.length - 1; i >= 0; i--) {
      const f = flowers[i];
      const info = tips[i];
      if (!info) continue;
      const localT = sceneElapsed - f.delay;
      const bloomStart = stemDur * 0.62;
      if (localT <= bloomStart) continue;

      const bloomProg = Math.min(1, (localT - bloomStart) / bloomDur);
      const swayAngle = info.sway * 0.012;
      if (f.type === 'rose') {
        drawBlueRose(
          ctx,
          atlas,
          textures.blueHalo,
          info.tip.x,
          info.tip.y,
          f.radius,
          bloomProg,
          f.rot + swayAngle
        );
      } else {
        drawPinkLily(
          ctx,
          atlas,
          textures.blueHalo,
          info.tip.x,
          info.tip.y,
          f.radius,
          bloomProg,
          f.rot + swayAngle,
          f.bud
        );
      }
    }

    ctx.restore();

    burst.update(dt);
    burst.draw(ctx, width);

    rafId = requestAnimationFrame(renderFrame);
  }

  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => resizeCanvas(true), 120);
  };
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', onResize, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isPaused = true;
      cancelAnimationFrame(rafId);
    } else {
      isPaused = false;
      lastFrameTime = 0;
      rafId = requestAnimationFrame(renderFrame);
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    burst.spawn(e.clientX - rect.left, e.clientY - rect.top, true);
  });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (activeTier.reducedMotion) return;
      targetParallaxX = ((e.clientX / Math.max(1, width)) - 0.5) * -10;
      targetParallaxY = ((e.clientY / Math.max(1, height)) - 0.5) * -6;
    },
    { passive: true }
  );

  if ('DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission !== 'function') {
    window.addEventListener(
      'deviceorientation',
      (e) => {
        if (activeTier.reducedMotion || e.gamma == null || e.beta == null) return;
        targetParallaxX = Math.max(-12, Math.min(12, e.gamma * 0.35));
        targetParallaxY = Math.max(-8, Math.min(8, (e.beta - 45) * 0.2));
      },
      { passive: true }
    );
  }

  replayBtn.addEventListener('click', () => {
    resetSequence();
  });

  resizeCanvas(true);
  resetSequence();
  rafId = requestAnimationFrame(renderFrame);
}
