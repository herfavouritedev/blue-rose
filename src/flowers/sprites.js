/**
 * Botanical offscreen Canvas 2D sprite atlas for the Royal Blue Garden.
 *
 * Upgraded for soft photographic velvet realism:
 * - Natural light-vs-shadow petal separation (no harsh cartoon/vector outlines)
 * - Fine longitudinal petal striations, rolled 3D petal lips, and deep crevice AO
 * - Softly folded logarithmic spiral rosebud core
 * - Sculpted 3D midrib ridge on white ice-blue (or pink) lilies
 * - Pinnate-veined serrated 5-leaflet rose leaves
 */

const FONT_STACK =
  '"Cormorant Garamond", "Noto Sans", "Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Gujarati", "Noto Sans Gurmukhi", "Noto Sans Kannada", "Noto Sans Malayalam", "Noto Sans Oriya", "Noto Sans Arabic", "Noto Sans Hebrew", "Noto Sans Thai", "Noto Sans SC", "Noto Sans JP", "Noto Sans KR", sans-serif';

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildSharedCalligraphyOverlay(languages, scale, color = '#d8efff', alpha = 0.13) {
  const w = 150;
  const h = 150;
  const c = createCanvas(w * scale, h * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const sampleStep = Math.max(1, Math.floor(languages.length / 36));
  let idx = 0;
  for (let y = 8; y < h; y += 11) {
    const ratio = 1 - y / h;
    let x = -8 + ((y * 7) % 16);
    let safety = 0;
    while (x < w + 10 && safety < 8) {
      const entry = languages[idx % languages.length];
      idx += sampleStep;
      safety++;
      const phrase = entry.text;
      const nx = x / w - 0.5;
      const dy = Math.sin(nx * Math.PI) * -4.5;
      const slope = Math.cos(nx * Math.PI) * -0.14;

      ctx.save();
      ctx.translate(x, y + dy);
      ctx.rotate(slope);
      ctx.font = `600 ${(5.4 + ratio * 1.2).toFixed(1)}px ${FONT_STACK}`;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha * (0.5 + ratio * 0.75);
      ctx.fillText(phrase, 0, 0);
      const mw = ctx.measureText(phrase).width;
      ctx.restore();
      x += Math.max(24, mw + 6);
    }
  }
  return c;
}

/**
 * Organic ruffled rose petal contour: narrow claw, flared velvety cheeks,
 * subtle heart cleft & gently waved rim.
 */
function traceRosePetalPath(ctx, w, h, notch = 0.055, asym = 0) {
  const halfW = w * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-halfW * 0.42, -h * 0.16, -halfW * (1.08 + asym), -h * 0.54, -halfW * 0.78, -h * 0.87);
  ctx.bezierCurveTo(-halfW * 0.56, -h * 1.0, -halfW * 0.22, -h * 1.02, 0, -h * (1 - notch));
  ctx.bezierCurveTo(halfW * 0.22, -h * 1.02, halfW * 0.56, -h * 1.0, halfW * 0.78, -h * 0.87);
  ctx.bezierCurveTo(halfW * (1.08 - asym), -h * 0.54, halfW * 0.42, -h * 0.16, 0, 0);
  ctx.closePath();
}

/**
 * Fine botanical striations radiating along the petal surface.
 */
function drawPetalVeins(ctx, w, h, lightColor, darkColor) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = -5; i <= 5; i++) {
    const spread = i / 5;
    ctx.strokeStyle = i % 2 === 0 ? lightColor : darkColor;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(spread * w * 0.04, -h * 0.06);
    ctx.quadraticCurveTo(spread * w * 0.28, -h * 0.5, spread * w * 0.38, -h * 0.94);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Paint a realistic velvet blue rose petal using soft light-vs-shadow depth
 * instead of hard vector border strokes.
 */
function paintSingleRosePetal(ctx, w, h, rand, opts) {
  const {
    hueShift = 0,
    curlBack = 0.18,
    brightness = 1.0,
    dew = false,
    notch = 0.055,
    asym = 0,
    textOverlay = null,
  } = opts;

  const deepIndigo = hueShift > 0 ? '#061142' : '#051240';
  const deepSapphire = hueShift > 0 ? '#0e287c' : '#0b2a72';
  const royalBlue = hueShift > 0 ? '#214fd4' : '#1b50ce';
  const brightAzure = '#4299f5';
  const softIce = '#aad8ff';

  // Soft cast ambient occlusion shadow onto lower petals
  ctx.save();
  ctx.translate(0, h * 0.025);
  traceRosePetalPath(ctx, w * 1.06, h * 1.02, notch, asym);
  ctx.fillStyle = 'rgba(2, 6, 26, 0.58)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceRosePetalPath(ctx, w, h, notch, asym);
  ctx.clip();

  // Deep velvet base gradient
  const lin = ctx.createLinearGradient(0, 0, 0, -h);
  lin.addColorStop(0, '#040928');
  lin.addColorStop(0.2, deepIndigo);
  lin.addColorStop(0.48, deepSapphire);
  lin.addColorStop(0.78, royalBlue);
  lin.addColorStop(0.94, brightAzure);
  lin.addColorStop(1, softIce);
  ctx.fillStyle = lin;
  ctx.fillRect(-w * 0.65, -h * 1.1, w * 1.3, h * 1.2);

  // Sculpted 3D cup dome lighting + dark violet-indigo base shadow
  const rad = ctx.createRadialGradient(-w * 0.06, -h * 0.72, w * 0.05, 0, -h * 0.45, h * 0.74);
  rad.addColorStop(0, `rgba(176, 222, 255, ${(0.28 * brightness).toFixed(2)})`);
  rad.addColorStop(0.45, 'rgba(34, 88, 220, 0.06)');
  rad.addColorStop(0.82, 'rgba(15, 11, 52, 0.36)');
  rad.addColorStop(1, 'rgba(3, 6, 28, 0.65)');
  ctx.fillStyle = rad;
  ctx.fillRect(-w * 0.65, -h * 1.1, w * 1.3, h * 1.2);

  // Fine velvet petal veins
  drawPetalVeins(ctx, w, h, 'rgba(180, 226, 255, 0.09)', 'rgba(3, 9, 36, 0.16)');

  // Subtle curved love phrases stamped along velvet grain
  if (textOverlay) {
    ctx.drawImage(textOverlay, -w * 0.5, -h, w, h);
  }

  // Smooth 3D rolled upper lip (highlight crest + dark crease underneath)
  if (curlBack > 0.05) {
    const lipH = h * curlBack;
    const lipGrad = ctx.createLinearGradient(0, -h * 1.02, 0, -h * 0.94 + lipH);
    lipGrad.addColorStop(0, 'rgba(220, 242, 255, 0.85)');
    lipGrad.addColorStop(0.32, 'rgba(96, 174, 255, 0.72)');
    lipGrad.addColorStop(0.68, 'rgba(11, 40, 112, 0.52)');
    lipGrad.addColorStop(1, 'rgba(6, 18, 64, 0)');
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.46, -h * 0.82);
    ctx.bezierCurveTo(-w * 0.22, -h * 1.04, w * 0.22, -h * 1.04, w * 0.46, -h * 0.82);
    ctx.quadraticCurveTo(0, -h * (0.94 - curlBack * 0.52), -w * 0.46, -h * 0.82);
    ctx.fill();
  }

  // Soft edge feathering so petals blend smoothly without vector lines
  traceRosePetalPath(ctx, w, h, notch, asym);
  const edgeGlow = ctx.createLinearGradient(0, 0, 0, -h);
  edgeGlow.addColorStop(0, 'rgba(3, 8, 32, 0.55)');
  edgeGlow.addColorStop(0.6, 'rgba(20, 62, 168, 0.2)');
  edgeGlow.addColorStop(1, 'rgba(210, 238, 255, 0.55)');
  ctx.strokeStyle = edgeGlow;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Tiny realistic water dewdrops
  if (dew) {
    for (const [dx, dy, dr] of [
      [-w * 0.15, -h * 0.67, 1.85],
      [w * 0.17, -h * 0.54, 1.4],
    ]) {
      ctx.fillStyle = 'rgba(2, 6, 24, 0.45)';
      ctx.beginPath();
      ctx.arc(dx + 0.6, dy + 0.9, dr * 1.15, 0, Math.PI * 2);
      ctx.fill();
      const dg = ctx.createRadialGradient(dx - dr * 0.35, dy - dr * 0.35, 0, dx, dy, dr);
      dg.addColorStop(0, '#ffffff');
      dg.addColorStop(0.45, 'rgba(191, 230, 255, 0.75)');
      dg.addColorStop(1, 'rgba(31, 86, 214, 0.08)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Softly folded logarithmic spiral rosebud core (no cartoon contour lines).
 */
function buildRoseSpiralCore(scale, rand, hueShift, textOverlay) {
  const size = 128;
  const c = createCanvas(size * scale, size * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 64;
  const cy = 66;

  // Base cup cradling the spiral bud
  ctx.save();
  ctx.translate(cx, cy + 20);
  paintSingleRosePetal(ctx, 50, 54, rand, { hueShift, curlBack: 0.1, brightness: 0.85, textOverlay });
  ctx.restore();

  // Deep velvety vortex shadow inside the bud
  const coneGrad = ctx.createRadialGradient(cx, cy - 12, 2, cx, cy - 4, 28);
  coneGrad.addColorStop(0, '#02061c');
  coneGrad.addColorStop(0.48, '#0f0c40');
  coneGrad.addColorStop(0.84, '#0b2a72');
  coneGrad.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Softly shaded spiral petal scrolls (gradient ribbon planes instead of sharp strokes)
  const scrolls = [
    { startA: 0.4, endA: Math.PI * 1.55, r0: 2.2, r1: 9.5, depth: 16, lipAlpha: 0.48 },
    { startA: 1.5, endA: Math.PI * 2.7, r0: 7.4, r1: 15.6, depth: 20, lipAlpha: 0.56 },
    { startA: 2.6, endA: Math.PI * 3.9, r0: 12.2, r1: 22.0, depth: 24, lipAlpha: 0.62 },
  ];

  for (const sc of scrolls) {
    ctx.beginPath();
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = sc.startA + (sc.endA - sc.startA) * t;
      const r = sc.r0 * Math.pow(sc.r1 / sc.r0, t);
      const px = cx + Math.cos(a) * r;
      const py = cy - 9 + Math.sin(a) * r * 0.52;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const a = sc.startA + (sc.endA - sc.startA) * t;
      const r = sc.r0 * Math.pow(sc.r1 / sc.r0, t);
      const px = cx + Math.cos(a) * r * 0.92;
      const py = cy - 9 + Math.sin(a) * r * 0.52 + sc.depth * (0.35 + 0.65 * Math.sin(t * Math.PI));
      ctx.lineTo(px, py);
    }
    ctx.closePath();

    const sg = ctx.createLinearGradient(cx, cy - 22, cx, cy + 18);
    sg.addColorStop(0, '#3b82f6');
    sg.addColorStop(0.22, '#1a49c4');
    sg.addColorStop(0.55, '#0b2566');
    sg.addColorStop(1, '#030820');
    ctx.fillStyle = sg;
    ctx.fill();

    // Soft feathered rim sheen (not a sharp graphic stroke)
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = sc.startA + (sc.endA - sc.startA) * t;
      const r = sc.r0 * Math.pow(sc.r1 / sc.r0, t);
      const px = cx + Math.cos(a) * r;
      const py = cy - 9 + Math.sin(a) * r * 0.52;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(186, 228, 255, ${sc.lipAlpha})`;
    ctx.lineWidth = 1.05;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  return c;
}

function buildRoseLayerCanvas(scale, rand, hueShift, spec, textOverlay) {
  const size = 180;
  const c = createCanvas(size * scale, size * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 90;
  const cy = 108;

  const petals = spec.petals.map((p) => {
    const jRot = (rand() - 0.5) * 0.1;
    const jScale = 0.94 + rand() * 0.12;
    const asym = (rand() - 0.5) * 0.14;
    return { ...p, rot: p.rot + jRot, sc: jScale, asym };
  });
  petals.sort((a, b) => a.oy - b.oy);

  for (const p of petals) {
    ctx.save();
    ctx.translate(cx + p.ox, cy + p.oy);
    ctx.rotate(p.rot);
    paintSingleRosePetal(ctx, p.w * p.sc, p.h * p.sc, rand, {
      hueShift,
      curlBack: p.curlBack,
      brightness: p.brightness ?? 1.0,
      dew: Boolean(p.dew),
      notch: p.notch ?? 0.06,
      asym: p.asym,
      textOverlay,
    });
    ctx.restore();
  }

  return c;
}

function buildRoseCalyx(scale) {
  const w = 130;
  const h = 92;
  const c = createCanvas(w * scale, h * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 65;
  const cy = 24;

  const sepals = [
    { x: -16, y: 2, ang: -1.95, len: 42, wid: 13 },
    { x: 16, y: 2, ang: 1.95, len: 42, wid: 13 },
    { x: -10, y: 6, ang: -2.45, len: 38, wid: 12 },
    { x: 10, y: 6, ang: 2.45, len: 38, wid: 12 },
    { x: 0, y: 8, ang: Math.PI * 0.92, len: 32, wid: 12 },
  ];

  for (const sp of sepals) {
    ctx.save();
    ctx.translate(cx + sp.x, cy + sp.y);
    ctx.rotate(sp.ang);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-sp.wid, -sp.len * 0.35, -sp.wid * 0.6, -sp.len * 0.78, 0, -sp.len);
    ctx.bezierCurveTo(sp.wid * 0.6, -sp.len * 0.78, sp.wid, -sp.len * 0.35, 0, 0);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, 0, 0, -sp.len);
    g.addColorStop(0, '#0d2b22');
    g.addColorStop(0.55, '#215e49');
    g.addColorStop(1, '#64ad81');
    ctx.fillStyle = g;
    ctx.fill();

    // Central sepal rib
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -sp.len * 0.85);
    ctx.strokeStyle = 'rgba(187, 247, 208, 0.32)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
  }

  const hipGrad = ctx.createRadialGradient(cx - 3, cy + 4, 2, cx, cy + 7, 15);
  hipGrad.addColorStop(0, '#4ca074');
  hipGrad.addColorStop(0.6, '#1f5944');
  hipGrad.addColorStop(1, '#0b291f');
  ctx.fillStyle = hipGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 7, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  return c;
}

function buildRoseVariant(variantIdx, scale, maxLayers, textOverlay) {
  const rand = seededRand(9017 + variantIdx * 7919);
  const hueShift = variantIdx % 2 === 0 ? 0 : 1;
  const flip = variantIdx % 3 === 1 ? -1 : 1;

  const core = buildRoseSpiralCore(scale, rand, hueShift, textOverlay);
  const calyx = buildRoseCalyx(scale);

  const layer1 = buildRoseLayerCanvas(scale, rand, hueShift, {
    petals: [
      { ox: -14 * flip, oy: -4, rot: -0.35 * flip, w: 46, h: 52, curlBack: 0.14, brightness: 0.95 },
      { ox: 14 * flip, oy: -4, rot: 0.35 * flip, w: 46, h: 52, curlBack: 0.14, brightness: 0.95 },
      { ox: 0, oy: 6, rot: 0.04 * flip, w: 48, h: 48, curlBack: 0.18, brightness: 1.0 },
    ],
  }, textOverlay);

  const layer2 = buildRoseLayerCanvas(scale, rand, hueShift, {
    petals: [
      { ox: -22 * flip, oy: -12, rot: -0.58 * flip, w: 54, h: 58, curlBack: 0.18, brightness: 0.92 },
      { ox: 22 * flip, oy: -12, rot: 0.58 * flip, w: 54, h: 58, curlBack: 0.18, brightness: 0.92 },
      { ox: -13 * flip, oy: 12, rot: -0.28 * flip, w: 56, h: 54, curlBack: 0.22, brightness: 1.04, dew: true },
      { ox: 13 * flip, oy: 12, rot: 0.28 * flip, w: 56, h: 54, curlBack: 0.22, brightness: 1.04 },
    ],
  }, textOverlay);

  const layer3 = buildRoseLayerCanvas(scale, rand, hueShift, {
    petals: [
      { ox: 0, oy: -18, rot: 0.02 * flip, w: 62, h: 62, curlBack: 0.2, brightness: 0.9 },
      { ox: -30 * flip, oy: -4, rot: -0.82 * flip, w: 60, h: 60, curlBack: 0.24, brightness: 0.96 },
      { ox: 30 * flip, oy: -4, rot: 0.82 * flip, w: 60, h: 60, curlBack: 0.24, brightness: 0.96 },
      { ox: -18 * flip, oy: 18, rot: -0.46 * flip, w: 62, h: 56, curlBack: 0.26, brightness: 1.06 },
      { ox: 18 * flip, oy: 18, rot: 0.46 * flip, w: 62, h: 56, curlBack: 0.26, brightness: 1.06, dew: true },
    ],
  }, textOverlay);

  const layer4 = buildRoseLayerCanvas(scale, rand, hueShift, {
    petals: [
      { ox: -22 * flip, oy: -16, rot: -0.62 * flip, w: 68, h: 66, curlBack: 0.26, brightness: 0.88 },
      { ox: 22 * flip, oy: -16, rot: 0.62 * flip, w: 68, h: 66, curlBack: 0.26, brightness: 0.88 },
      { ox: -38 * flip, oy: 4, rot: -1.08 * flip, w: 68, h: 62, curlBack: 0.28, brightness: 0.96, dew: true },
      { ox: 38 * flip, oy: 4, rot: 1.08 * flip, w: 68, h: 62, curlBack: 0.28, brightness: 0.96 },
      { ox: 0, oy: 24, rot: -0.04 * flip, w: 74, h: 56, curlBack: 0.3, brightness: 1.08, dew: true },
    ],
  }, textOverlay);

  const layers = maxLayers <= 3 ? [layer1, layer4] : [layer1, layer2, layer3, layer4];

  const fullSize = 200;
  const fullBloom = createCanvas(fullSize * scale, fullSize * scale);
  const fCtx = fullBloom.getContext('2d');
  fCtx.scale(scale, scale);
  const cx = 100;
  const cy = 122;

  const halo = fCtx.createRadialGradient(cx, cy - 18, 6, cx, cy - 18, 88);
  halo.addColorStop(0, 'rgba(74, 163, 255, 0.22)');
  halo.addColorStop(0.55, 'rgba(31, 86, 214, 0.08)');
  halo.addColorStop(1, 'rgba(7, 7, 12, 0)');
  fCtx.fillStyle = halo;
  fCtx.fillRect(0, 0, fullSize, fullSize);

  const cw = calyx.width / scale;
  const ch = calyx.height / scale;
  fCtx.drawImage(calyx, cx - cw * 0.5, cy - ch * 0.22, cw, ch);

  for (let i = layers.length - 1; i >= 0; i--) {
    const l = layers[i];
    const lw = l.width / scale;
    const lh = l.height / scale;
    fCtx.drawImage(l, cx - lw * 0.5, cy - lh * 0.64, lw, lh);
  }

  const bw = core.width / scale;
  const bh = core.height / scale;
  fCtx.drawImage(core, cx - bw * 0.5, cy - bh * 0.62, bw, bh);

  return { core, calyx, layers, fullBloom };
}

/**
 * White lily with ice-blue shading (default) OR pink Stargazer lily,
 * featuring a sculpted 3D central midrib ridge, gentle striations, and soft edges.
 */
function buildLilyPetal(scale, languages, colorMode = 'white') {
  const w = Math.round(92 * scale);
  const h = Math.round(168 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(46, 160);
    ctx.bezierCurveTo(20, 134, 8, 86, 20, 38);
    ctx.bezierCurveTo(28, 16, 40, 6, 46, 3);
    ctx.bezierCurveTo(52, 6, 64, 16, 72, 38);
    ctx.bezierCurveTo(84, 86, 72, 134, 46, 160);
    ctx.closePath();
  };

  ctx.save();
  trace();
  ctx.clip();

  const isWhite = colorMode !== 'pink';
  const outerGrad = ctx.createLinearGradient(46, 160, 46, 3);
  if (isWhite) {
    outerGrad.addColorStop(0, '#c8dffb');
    outerGrad.addColorStop(0.35, '#eef6ff');
    outerGrad.addColorStop(1, '#ffffff');
  } else {
    outerGrad.addColorStop(0, '#fce7f3');
    outerGrad.addColorStop(0.4, '#fff5f9');
    outerGrad.addColorStop(1, '#ffffff');
  }
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, 92, 168);

  const wash = ctx.createRadialGradient(46, 108, 6, 46, 90, 56);
  if (isWhite) {
    wash.addColorStop(0, 'rgba(74, 152, 245, 0.72)');
    wash.addColorStop(0.45, 'rgba(147, 197, 253, 0.45)');
    wash.addColorStop(0.8, 'rgba(219, 234, 254, 0.22)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
  } else {
    wash.addColorStop(0, 'rgba(219, 39, 119, 0.92)');
    wash.addColorStop(0.45, 'rgba(244, 114, 182, 0.84)');
    wash.addColorStop(0.78, 'rgba(251, 207, 232, 0.55)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 92, 168);

  // Subtle longitudinal botanical striations
  ctx.strokeStyle = isWhite ? 'rgba(96, 165, 250, 0.15)' : 'rgba(190, 24, 93, 0.14)';
  ctx.lineWidth = 0.7;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(46 + i * 2, 155);
    ctx.quadraticCurveTo(46 + i * 7, 86, 46 + i * 4, 16);
    ctx.stroke();
  }

  // Sculpted 3D midrib ridge (shadow side + lit crest)
  ctx.strokeStyle = isWhite ? 'rgba(59, 130, 246, 0.35)' : 'rgba(190, 24, 93, 0.42)';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(47.2, 155);
  ctx.lineTo(47.2, 18);
  ctx.stroke();

  ctx.strokeStyle = isWhite ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 235, 244, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(45.5, 154);
  ctx.lineTo(45.5, 16);
  ctx.stroke();

  const lilyOverlay = buildSharedCalligraphyOverlay(
    languages,
    scale,
    isWhite ? '#1e40af' : '#831843',
    0.11
  );
  ctx.drawImage(lilyOverlay, 0, 0, 92, 168);

  // Delicate throat speckles
  ctx.fillStyle = isWhite ? 'rgba(30, 64, 175, 0.44)' : 'rgba(136, 19, 55, 0.82)';
  const spots = [
    [40, 128, 1.6], [52, 126, 1.5], [36, 116, 1.4], [56, 114, 1.4],
    [42, 106, 1.2], [50, 102, 1.3], [38, 94, 1.1], [54, 92, 1.1],
  ];
  for (const [sx, sy, sr] of spots) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr * 0.85, sr * 1.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  trace();
  ctx.strokeStyle = isWhite ? 'rgba(220, 238, 255, 0.55)' : 'rgba(255, 240, 246, 0.55)';
  ctx.lineWidth = 0.95;
  ctx.stroke();

  return c;
}

function buildLilyBud(scale, colorMode = 'white') {
  const w = Math.round(52 * scale);
  const h = Math.round(106 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(26, 98);
  ctx.bezierCurveTo(10, 82, 8, 42, 26, 6);
  ctx.bezierCurveTo(44, 42, 42, 82, 26, 98);
  ctx.closePath();

  const grad = ctx.createLinearGradient(26, 98, 26, 6);
  if (colorMode !== 'pink') {
    grad.addColorStop(0, '#367054');
    grad.addColorStop(0.28, '#93c5fd');
    grad.addColorStop(0.7, '#e0f2fe');
    grad.addColorStop(1, '#ffffff');
  } else {
    grad.addColorStop(0, '#5a8f49');
    grad.addColorStop(0.28, '#f472b6');
    grad.addColorStop(0.7, '#fbcfe8');
    grad.addColorStop(1, '#fff1f7');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  return c;
}

function drawSingleSerratedLeaflet(ctx, len, wid) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const teeth = 6;
  for (let i = 1; i <= teeth; i++) {
    const t = i / (teeth + 1);
    const baseW = Math.sin(t * Math.PI) * wid;
    ctx.lineTo(-baseW * 1.08, -len * (t - 0.04));
    ctx.lineTo(-baseW * 0.82, -len * t);
  }
  ctx.lineTo(0, -len);
  for (let i = teeth; i >= 1; i--) {
    const t = i / (teeth + 1);
    const baseW = Math.sin(t * Math.PI) * wid;
    ctx.lineTo(baseW * 0.82, -len * t);
    ctx.lineTo(baseW * 1.08, -len * (t - 0.04));
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(-wid * 0.5, 0, wid * 0.5, -len);
  grad.addColorStop(0, '#09221c');
  grad.addColorStop(0.5, '#174c3e');
  grad.addColorStop(1, '#398265');
  ctx.fillStyle = grad;
  ctx.fill();

  // Midrib & pinnate lateral veins
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.38)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -len + 4);
  for (let i = 1; i <= 4; i++) {
    const y = -len * (i / 5.5);
    const span = Math.sin((i / 5.5) * Math.PI) * wid * 0.72;
    ctx.moveTo(0, y);
    ctx.lineTo(-span, y - len * 0.08);
    ctx.moveTo(0, y);
    ctx.lineTo(span, y - len * 0.08);
  }
  ctx.stroke();
  ctx.restore();
}

function buildRoseCompoundLeaf(scale) {
  const w = Math.round(118 * scale);
  const h = Math.round(132 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 59;
  const cy = 124;

  ctx.strokeStyle = '#1b5243';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 66);
  ctx.stroke();

  for (const [yOff, ang, len, wid] of [
    [26, -1.02, 40, 14],
    [26, 1.02, 40, 14],
    [50, -0.88, 44, 15],
    [50, 0.88, 44, 15],
  ]) {
    ctx.save();
    ctx.translate(cx, cy - yOff);
    ctx.rotate(ang);
    drawSingleSerratedLeaflet(ctx, len, wid);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, cy - 64);
  drawSingleSerratedLeaflet(ctx, 54, 18);
  ctx.restore();

  return c;
}

function buildSlenderLilyLeaf(scale) {
  const w = Math.round(52 * scale);
  const h = Math.round(134 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(26, 128);
  ctx.bezierCurveTo(8, 92, 8, 38, 26, 4);
  ctx.bezierCurveTo(44, 38, 44, 92, 26, 128);
  ctx.closePath();

  const grad = ctx.createLinearGradient(12, 128, 38, 4);
  grad.addColorStop(0, '#0a251f');
  grad.addColorStop(0.55, '#195443');
  grad.addColorStop(1, '#3f8a6b');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(167, 243, 208, 0.36)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(26, 124);
  ctx.lineTo(26, 10);
  ctx.stroke();

  return c;
}

export function buildFlowerSpriteAtlas(languages, options = {}) {
  const {
    spriteScale = 1.0,
    tierName = 'high',
    lilyColor = 'white',
  } = options;

  const variantCount = tierName === 'low' ? 3 : 5;
  const maxLayers = tierName === 'low' ? 3 : 5;
  const roseTextOverlay = buildSharedCalligraphyOverlay(languages, spriteScale, '#d8efff', 0.13);

  const roseVariants = [];
  for (let i = 0; i < variantCount; i++) {
    roseVariants.push(buildRoseVariant(i, spriteScale, maxLayers, roseTextOverlay));
  }

  const lilyPetal = buildLilyPetal(spriteScale, languages, lilyColor);
  const lilyBud = buildLilyBud(spriteScale, lilyColor);

  const buildFullLily = (withBud) => {
    const size = 210;
    const c = createCanvas(size * spriteScale, size * spriteScale);
    const lctx = c.getContext('2d');
    lctx.scale(spriteScale, spriteScale);
    const cx = 105;
    const cy = 112;
    const isWhite = lilyColor !== 'pink';

    if (withBud) {
      lctx.save();
      lctx.strokeStyle = '#24664f';
      lctx.lineWidth = 2.5;
      lctx.lineCap = 'round';
      lctx.beginPath();
      lctx.moveTo(cx, cy + 14);
      lctx.quadraticCurveTo(cx + 18, cy - 6, cx + 26, cy - 32);
      lctx.stroke();

      const bw = (lilyBud.width / spriteScale) * 0.62;
      const bh = (lilyBud.height / spriteScale) * 0.62;
      lctx.translate(cx + 26, cy - 32);
      lctx.rotate(0.42);
      lctx.drawImage(lilyBud, -bw * 0.5, -bh * 0.92, bw, bh);
      lctx.restore();
    }

    lctx.save();
    lctx.translate(cx, cy);
    lctx.scale(1, 0.88);
    const baseW = (lilyPetal.width / spriteScale) * 0.62;
    const baseH = (lilyPetal.height / spriteScale) * 0.7;

    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < 3; i++) {
        const ang = (layer * Math.PI) / 3 + (i * Math.PI * 2) / 3;
        lctx.save();
        lctx.rotate(ang);
        lctx.globalAlpha = layer === 0 ? 0.9 : 0.98;
        lctx.drawImage(lilyPetal, -baseW * 0.5, -baseH * 0.94, baseW, baseH);
        lctx.restore();
      }
    }

    // Soft throat shadow where 6 petals meet
    const throat = lctx.createRadialGradient(0, 0, 1, 0, 0, 18);
    throat.addColorStop(0, isWhite ? 'rgba(30, 64, 175, 0.34)' : 'rgba(131, 24, 67, 0.42)');
    throat.addColorStop(1, 'rgba(0, 0, 0, 0)');
    lctx.fillStyle = throat;
    lctx.beginPath();
    lctx.arc(0, 0, 18, 0, Math.PI * 2);
    lctx.fill();

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6 + 0.22;
      const len = 58 * 0.42;
      const tx = Math.cos(ang) * len;
      const ty = Math.sin(ang) * len;
      const cxp = Math.cos(ang + 0.25) * len * 0.52;
      const cyp = Math.sin(ang + 0.25) * len * 0.52 - 4;
      lctx.strokeStyle = isWhite ? 'rgba(219, 234, 254, 0.94)' : 'rgba(252, 231, 243, 0.92)';
      lctx.lineWidth = 1.35;
      lctx.beginPath();
      lctx.moveTo(0, 0);
      lctx.quadraticCurveTo(cxp, cyp, tx, ty);
      lctx.stroke();

      lctx.fillStyle = '#d97706';
      lctx.beginPath();
      lctx.ellipse(tx, ty, 3.6, 1.8, ang + 0.4, 0, Math.PI * 2);
      lctx.fill();
      lctx.fillStyle = '#fde68a';
      lctx.beginPath();
      lctx.ellipse(tx - 0.4, ty - 0.4, 2.2, 0.9, ang + 0.4, 0, Math.PI * 2);
      lctx.fill();
    }

    lctx.strokeStyle = isWhite ? '#a7f3d0' : '#bef264';
    lctx.lineWidth = 1.9;
    lctx.beginPath();
    lctx.moveTo(0, 0);
    lctx.quadraticCurveTo(4, -8, 7, -15);
    lctx.stroke();
    lctx.fillStyle = isWhite ? '#3b82f6' : '#9d174d';
    lctx.beginPath();
    lctx.arc(7, -15, 2.6, 0, Math.PI * 2);
    lctx.fill();
    lctx.restore();
    return c;
  };

  return {
    scale: spriteScale,
    lilyColor,
    roseVariants,
    lilyPetal,
    lilyBud,
    fullLily: buildFullLily(false),
    fullLilyWithBud: buildFullLily(true),
    roseLeaf: buildRoseCompoundLeaf(spriteScale),
    lilyLeaf: buildSlenderLilyLeaf(spriteScale),
  };
}
