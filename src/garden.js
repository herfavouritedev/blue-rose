import { CONFIG } from './config.js';
import { buildFlowerSpriteAtlas } from './flowers/sprites.js';
import { drawGrowingStem, easeOutCubic } from './flowers/stem.js';
import { drawBlueRose } from './flowers/rose.js';
import { drawLily } from './flowers/lily.js';
import { createSparkleTextures, GlitterField } from './fx/glitter.js';
import { BurstManager } from './fx/burst.js';
import { FpsGovernor } from './perf/governor.js';
import { showLanguageBanner } from './ui/counter.js';
import { MessageController } from './ui/message.js';
import { MusicController } from './ui/music.js';
import { initPhotoGallery } from './ui/gallery.js';

/**
 * Roses-dominant bouquet blueprint with supporting lilies behind/beside,
 * slightly tilted organic florist angle, and visible teal-green stems.
 * Order: first 5 = low tier, first 7 = medium tier, all 10 = high tier.
 */
const BOUQUET_BLUEPRINT = [
  // 1-2: Hero foreground Blue Roses (largest)
  { type: 'rose', variant: 0, dx: -0.04, dy: -0.46, radius: 58, stemCurve: -0.04, delay: 1.3, rot: -0.08, bud: false, back: false },
  { type: 'rose', variant: 1, dx: 0.14, dy: -0.54, radius: 55, stemCurve: 0.05, delay: 2.0, rot: 0.12, bud: false, back: false },
  // 3: Supporting White Ice-Blue Lily beside/behind
  { type: 'lily', variant: 0, dx: -0.24, dy: -0.44, radius: 44, stemCurve: -0.09, delay: 2.6, rot: -0.22, bud: true, back: true },
  // 4: Tall crown Blue Rose
  { type: 'rose', variant: 2, dx: 0.03, dy: -0.58, radius: 52, stemCurve: 0.01, delay: 3.2, rot: 0.03, bud: false, back: false },
  // 5: Supporting Lily on right
  { type: 'lily', variant: 1, dx: 0.27, dy: -0.38, radius: 43, stemCurve: 0.09, delay: 3.7, rot: 0.24, bud: true, back: true },
  // 6-7: Medium tier roses adding lush fullness
  { type: 'rose', variant: 3, dx: -0.20, dy: -0.32, radius: 48, stemCurve: -0.08, delay: 4.2, rot: -0.18, bud: false, back: false },
  { type: 'rose', variant: 4, dx: 0.19, dy: -0.30, radius: 47, stemCurve: 0.07, delay: 4.6, rot: 0.2, bud: false, back: false },
  // 8-10: High tier extra roses + background lily
  { type: 'lily', variant: 0, dx: -0.08, dy: -0.27, radius: 40, stemCurve: -0.03, delay: 5.0, rot: -0.1, bud: false, back: true },
  { type: 'rose', variant: 1, dx: -0.13, dy: -0.57, radius: 46, stemCurve: -0.05, delay: 5.3, rot: -0.14, bud: false, back: true },
  { type: 'rose', variant: 2, dx: 0.27, dy: -0.51, radius: 45, stemCurve: 0.1, delay: 5.6, rot: 0.22, bud: false, back: true },
];

// Tiny baby's-breath clusters (normalized offsets around bouquet heart)
const BABYS_BREATH = [
  [-0.29, -0.52], [-0.17, -0.64], [0.14, -0.66], [0.32, -0.46],
  [-0.31, -0.33], [0.31, -0.28], [-0.01, -0.35], [0.09, -0.41],
  [-0.21, -0.48], [0.22, -0.44],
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
  const atlas = buildFlowerSpriteAtlas(languages, {
    spriteScale: initialTier.spriteScale,
    tierName: initialTier.name,
    lilyColor: CONFIG.lilyColor || 'white',
  });
  // Two lightweight glitter layers: non-additive back gold-dust aura + twinkling foreground stars
  const backDust = new GlitterField(0, Math.max(8, Math.round(initialTier.goldDust * 0.7)), textures, false);
  const glitter = new GlitterField(initialTier.glitterStars, Math.max(6, Math.round(initialTier.goldDust * 0.5)), textures, true);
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
    flowerCount: initialTier.name === 'low' ? 5 : initialTier.name === 'medium' ? 7 : 10,
  };
  let flowers = [];
  let breathNodes = [];
  let ribbonPos = { x: 195, y: 380 };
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
  let phraseSwapTimer = 0;
  let resizeTimer = 0;

  const governor = new FpsGovernor(activeTier, (updatedTier, stepLevel) => {
    activeTier = { ...updatedTier };
    glitter.additive = stepLevel === 0;
    glitter.setBudget(activeTier.glitterStars, Math.max(4, Math.round(activeTier.goldDust * 0.5)));
    backDust.setBudget(0, stepLevel >= 2 ? 0 : Math.max(5, Math.round(activeTier.goldDust * 0.6)));
    if (flowers.length > activeTier.flowerCount) {
      flowers = flowers.slice(0, activeTier.flowerCount);
    }
    const desiredDpr = Math.min(window.devicePixelRatio || 1, activeTier.maxDpr);
    if (Math.abs(desiredDpr - dpr) > 0.05) {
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
    const anchorX = width * 0.5;
    const ribbonY = height * 0.83;
    const availH = Math.max(195, height - 150);
    const span = Math.min(width * 0.96, availH * 1.22);
    const scaleFactor = Math.max(0.55, Math.min(1.24, Math.min(width / 415, availH / 335)));
    ribbonPos = { x: anchorX, y: ribbonY };

    const count = Math.min(activeTier.flowerCount, BOUQUET_BLUEPRINT.length);
    flowers = BOUQUET_BLUEPRINT.slice(0, count).map((bp, i) => {
      const headX = anchorX + bp.dx * span * 1.06;
      const headY = ribbonY + bp.dy * availH * 0.90;
      const base = {
        x: anchorX - bp.dx * 46,
        y: Math.min(height - 8, ribbonY + 42 + (i % 3) * 6),
      };
      const ctrl = {
        x: anchorX + bp.dx * span * 0.24 + bp.stemCurve * span * 0.5,
        y: (ribbonY + headY) * 0.52,
      };

      const thorns =
        bp.type === 'rose'
          ? [
              { at: 0.34, side: 1 },
              { at: 0.56, side: -1 },
              { at: 0.75, side: 1 },
            ]
          : null;

      return {
        index: i,
        type: bp.type,
        variant: bp.variant,
        bud: bp.bud,
        back: bp.back,
        delay: activeTier.reducedMotion ? i * 0.08 : bp.delay,
        radius: bp.radius * scaleFactor,
        rot: bp.rot,
        swayPhase: i * 0.85,
        swayAmp: (2.2 + (i % 3) * 1.1) * scaleFactor,
        stem: {
          base,
          ctrl,
          head: { x: headX, y: headY },
          thickness: (bp.type === 'rose' ? 4.0 : 3.5) * scaleFactor,
          spriteScale: atlas.scale,
          thorns,
          leaves: [
            { at: 0.36, angle: -0.78, scale: 0.36 * scaleFactor },
            { at: 0.62, angle: 0.74, scale: 0.34 * scaleFactor },
          ],
        },
      };
    });

    const breathCount = activeTier.name === 'low' ? 5 : BABYS_BREATH.length;
    breathNodes = BABYS_BREATH.slice(0, breathCount).map(([bx, by], idx) => ({
      x: anchorX + bx * span * 1.05,
      y: ribbonY + by * availH * 0.90,
      phase: idx * 1.1,
      delay: activeTier.reducedMotion ? 0.5 : 3.8 + idx * 0.2,
      scale: scaleFactor,
    }));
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
    backDust.resize(width, height);
    if (relayout) computeLayout();
  }

  function drawBouquetBow(rx, ry, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(rx, ry);

    // Satin gold wrap band around stems
    const bandGrad = ctx.createLinearGradient(-20, -6, 20, 6);
    bandGrad.addColorStop(0, '#9e7214');
    bandGrad.addColorStop(0.5, '#f9ecc4');
    bandGrad.addColorStop(1, '#c59b27');
    ctx.fillStyle = bandGrad;
    ctx.beginPath();
    ctx.roundRect(-18, -5, 36, 10, 5);
    ctx.fill();

    // Left & right looped satin bow ears
    const drawEar = (dir) => {
      ctx.save();
      ctx.scale(dir, 1);
      const earGrad = ctx.createLinearGradient(4, -10, 34, 8);
      earGrad.addColorStop(0, '#b4861c');
      earGrad.addColorStop(0.55, '#f9ecc4');
      earGrad.addColorStop(1, '#d4af37');
      ctx.fillStyle = earGrad;
      ctx.strokeStyle = 'rgba(255, 246, 214, 0.72)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.bezierCurveTo(14, -17, 34, -13, 30, 1);
      ctx.bezierCurveTo(28, 12, 12, 9, 4, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawEar(-1);
    drawEar(1);

    // Flowing ribbon tails
    ctx.strokeStyle = 'rgba(246, 231, 189, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 4);
    ctx.quadraticCurveTo(-18, 18, -26, 36);
    ctx.moveTo(5, 4);
    ctx.quadraticCurveTo(18, 18, 26, 36);
    ctx.stroke();

    // Center satin knot
    const knotGrad = ctx.createRadialGradient(-1, -1, 1, 0, 0, 8);
    knotGrad.addColorStop(0, '#fff7dc');
    knotGrad.addColorStop(0.6, '#d4af37');
    knotGrad.addColorStop(1, '#8c620f');
    ctx.fillStyle = knotGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBabysBreath(tSec) {
    if (!breathNodes.length) return;
    ctx.save();
    for (const b of breathNodes) {
      const p = easeOutCubic((sceneElapsed - b.delay) / 0.8);
      if (p <= 0.02) continue;

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.globalAlpha = p * 0.88;

      const dots = [
        [0, 0, 3.1],
        [-7 * b.scale, -5 * b.scale, 2.3],
        [7 * b.scale, -4 * b.scale, 2.4],
        [3 * b.scale, 6 * b.scale, 2.0],
      ];
      for (let i = 0; i < dots.length; i++) {
        const [dx, dy, r] = dots[i];
        ctx.fillStyle = '#f8fbff';
        ctx.beginPath();
        ctx.arc(dx, dy, r * b.scale * p, 0, Math.PI * 2);
        ctx.fill();

        const tw = 0.35 + 0.65 * Math.sin(tSec * 2.4 + b.phase + i);
        if (tw > 0.55) {
          ctx.globalAlpha = (tw - 0.55) * 1.6 * p;
          ctx.drawImage(textures.goldDust, dx - 6, dy - 6, 12, 12);
          ctx.globalAlpha = p * 0.88;
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function resetSequence() {
    clearTimeout(phraseSwapTimer);
    sceneElapsed = 0;
    messageTriggered = false;
    lastPhraseStep = -1;
    messageCtrl.reset();
    floatBox.classList.remove('is-visible');
    showLanguageBanner();
  }

  function updateHudTimeline() {
    const reduced = activeTier.reducedMotion;
    const introEnd = reduced ? 0.8 : 2.1;

    if (sceneElapsed < introEnd) {
      introOverlay.classList.add('is-visible');
    } else {
      introOverlay.classList.remove('is-visible');
    }

    // Cycle floating language aura starting strictly in fixed order:
    // English -> Hindi -> Rajasthani dialects -> rest of the world!
    if (!reduced && sceneElapsed > 1.4) {
      const step = Math.floor((sceneElapsed - 1.4) / 2.6);
      if (step !== lastPhraseStep) {
        lastPhraseStep = step;
        const idx = step < 6 ? step : 6 + (((step - 6) * 11) % Math.max(1, languages.length - 6));
        const entry = languages[idx % languages.length];
        floatBox.classList.remove('is-visible');
        clearTimeout(phraseSwapTimer);
        phraseSwapTimer = setTimeout(() => {
          floatNative.textContent = entry.text;
          floatLang.textContent = entry.lang;
          floatBox.classList.add('is-visible');
        }, 160);
      }
    }

    const letterAt = reduced ? 1.35 : 6.8;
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

    // 1. Subtle gold dust rising behind the flowers
    backDust.update(dt, sceneElapsed);
    backDust.draw(ctx);

    const stemDur = activeTier.reducedMotion ? 0.45 : 1.15;
    const bloomDur = activeTier.reducedMotion ? 0.55 : 1.55;

    ctx.save();
    // Slight natural florist tilt around the ribbon knot
    ctx.translate(ribbonPos.x + parallaxX, ribbonPos.y + parallaxY);
    ctx.rotate(0.035);
    ctx.translate(-ribbonPos.x, -ribbonPos.y);

    // 2. Draw green stems & 5-leaflet rose leaves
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
          ? Math.sin(sceneElapsed * 1.05 + f.swayPhase) * f.swayAmp * stemProg
          : 0;
      const leafSprite = f.type === 'rose' ? atlas.roseLeaf : atlas.lilyLeaf;
      const tip = drawGrowingStem(ctx, f.stem, leafSprite, easeOutCubic(stemProg), sway);
      tips.push({ tip, sway });
    }

    // 3. Baby's-breath filler dots behind hero blooms
    drawBabysBreath(sceneElapsed);

    // 4. Satin gold bow around gathered stems
    if (flowers.length) {
      const firstStemProg = Math.min(1, Math.max(0, (sceneElapsed - flowers[0].delay) / stemDur));
      drawBouquetBow(ribbonPos.x, ribbonPos.y, firstStemProg);
    }

    // 5. Supporting background blooms first, then dominant foreground roses
    const drawOrder = [...flowers].sort((a, b) => (a.back === b.back ? b.index - a.index : a.back ? -1 : 1));
    for (const f of drawOrder) {
      const info = tips[f.index];
      if (!info) continue;
      const localT = sceneElapsed - f.delay;
      const bloomStart = stemDur * 0.58;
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
          f.rot + swayAngle,
          f.variant
        );
      } else {
        drawLily(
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

    // 6. Foreground twinkling stars & touch bursts
    glitter.update(dt, sceneElapsed);
    glitter.draw(ctx);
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
