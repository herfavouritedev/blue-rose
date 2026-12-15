/**
 * Botanical offscreen Canvas 2D sprite atlas for Arushi's Blue Garden.
 *
 * Blue Rose (3/4 side-view florist rose):
 * - 4 to 6 variants (3 on low tier), each pre-rendered into cached layer canvases:
 *   calyx (hip + downward curling sepals), core (logarithmic spiral rosebud),
 *   and 3-5 concentric cupped petal layers with scalloped rims, rolled curl
 *   highlights, cast shadows, subtle curved love-phrase texture, and dew glints.
 * - 5-leaflet serrated compound rose leaves in deep teal-green.
 *
 * Lilies:
 * - White lilies with ice-blue shading & golden stamens (default), or pink Stargazer.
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

/**
 * Pre-renders ONE shared curved calligraphy overlay once per atlas so
 * stamping text inside 100+ petals costs 1 drawImage() instead of 1,500 fillText() calls.
 */
function buildSharedCalligraphyOverlay(languages, scale, color = '#d8efff', alpha = 0.16) {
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
      ctx.font = `600 ${(5.5 + ratio * 1.3).toFixed(1)}px ${FONT_STACK}`;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha * (0.55 + ratio * 0.75);
      ctx.fillText(phrase, 0, 0);
      const mw = ctx.measureText(phrase).width;
      ctx.restore();
      x += Math.max(26, mw + 6);
    }
  }
  return c;
}

/**
 * Trace a single sculpted rose petal: narrow base, wider cupped body,
 * subtle heart/scallop cleft at the top rim.
 */
function traceRosePetalPath(ctx, w, h, notch = 0.06, asym = 0) {
  const halfW = w * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  // Left base rising into broad cupped cheek
  ctx.bezierCurveTo(-halfW * 0.45, -h * 0.16, -halfW * (1.06 + asym), -h * 0.56, -halfW * 0.74, -h * 0.88);
  // Upper-left scalloped rim into center cleft
  ctx.quadraticCurveTo(-halfW * 0.36, -h * 1.03, 0, -h * (1 - notch));
  // Center cleft into upper-right rim
  ctx.quadraticCurveTo(halfW * 0.36, -h * 1.03, halfW * 0.74, -h * 0.88);
  // Right cheek returning to narrow claw base
  ctx.bezierCurveTo(halfW * (1.06 - asym), -h * 0.56, halfW * 0.45, -h * 0.16, 0, 0);
  ctx.closePath();
}

/**
 * Paint a single realistic 3D-shaded blue rose petal at current transform.
 */
function paintSingleRosePetal(ctx, w, h, languages, rand, opts) {
  const {
    hueShift = 0,
    curlBack = 0.18,
    brightness = 1.0,
    dew = false,
    notch = 0.055,
    asym = 0,
  } = opts;

  const deepSapphire = hueShift > 0 ? '#0d2674' : '#0b2a6f';
  const royalBlue = hueShift > 0 ? '#2353db' : '#1f56d6';
  const brightAzure = '#4aa3ff';
  const iceHighlight = '#bfe6ff';

  // Drop shadow underneath this petal onto lower petals
  ctx.save();
  traceRosePetalPath(ctx, w * 1.04, h * 1.02, notch, asym);
  ctx.fillStyle = 'rgba(4, 9, 32, 0.48)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceRosePetalPath(ctx, w, h, notch, asym);
  ctx.clip();

  // Base linear velvet shading: deep violet-sapphire throat -> royal blue -> bright azure
  const lin = ctx.createLinearGradient(0, 0, 0, -h);
  lin.addColorStop(0, '#071442');
  lin.addColorStop(0.24, deepSapphire);
  lin.addColorStop(0.62, royalBlue);
  lin.addColorStop(0.88, brightAzure);
  lin.addColorStop(1, iceHighlight);
  ctx.fillStyle = lin;
  ctx.fillRect(-w * 0.65, -h * 1.1, w * 1.3, h * 1.2);

  // Radial cup depth (faint violet shadow at center base, velvet light on upper dome)
  const rad = ctx.createRadialGradient(0, -h * 0.72, w * 0.06, 0, -h * 0.42, h * 0.72);
  rad.addColorStop(0, `rgba(191, 230, 255, ${(0.24 * brightness).toFixed(2)})`);
  rad.addColorStop(0.55, 'rgba(31, 86, 214, 0.08)');
  rad.addColorStop(1, 'rgba(18, 12, 58, 0.44)');
  ctx.fillStyle = rad;
  ctx.fillRect(-w * 0.65, -h * 1.1, w * 1.3, h * 1.2);

  // Subtle curved love phrases stamped from shared cached overlay
  if (opts.textOverlay) {
    ctx.drawImage(opts.textOverlay, -w * 0.5, -h, w, h);
  }

  // Rolled / curled-back upper lip highlight (creates unmistakable rose petal curl)
  if (curlBack > 0.05) {
    const lipH = h * curlBack;
    const lipGrad = ctx.createLinearGradient(0, -h, 0, -h + lipH);
    lipGrad.addColorStop(0, '#dff2ff');
    lipGrad.addColorStop(0.45, '#72c0ff');
    lipGrad.addColorStop(0.85, 'rgba(11, 42, 111, 0.55)');
    lipGrad.addColorStop(1, 'rgba(11, 42, 111, 0)');
    ctx.fillStyle = lipGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -h * 0.84);
    ctx.quadraticCurveTo(0, -h * 1.04, w * 0.42, -h * 0.84);
    ctx.quadraticCurveTo(0, -h * (0.94 - curlBack * 0.5), -w * 0.42, -h * 0.84);
    ctx.fill();
  }

  // Optional 2 tiny dewdrops
  if (dew) {
    for (const [dx, dy, dr] of [
      [-w * 0.16, -h * 0.68, 2.0],
      [w * 0.18, -h * 0.56, 1.5],
    ]) {
      ctx.fillStyle = 'rgba(3, 8, 28, 0.42)';
      ctx.beginPath();
      ctx.arc(dx + 0.6, dy + 0.9, dr * 1.1, 0, Math.PI * 2);
      ctx.fill();
      const dg = ctx.createRadialGradient(dx - dr * 0.3, dy - dr * 0.3, 0, dx, dy, dr);
      dg.addColorStop(0, '#ffffff');
      dg.addColorStop(0.5, 'rgba(191, 230, 255, 0.78)');
      dg.addColorStop(1, 'rgba(31, 86, 214, 0.1)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Crisp luminous rim edge
  traceRosePetalPath(ctx, w, h, notch, asym);
  const strokeGrad = ctx.createLinearGradient(0, 0, 0, -h);
  strokeGrad.addColorStop(0, 'rgba(8, 20, 68, 0.65)');
  strokeGrad.addColorStop(0.55, 'rgba(74, 163, 255, 0.68)');
  strokeGrad.addColorStop(1, 'rgba(218, 240, 255, 0.96)');
  ctx.strokeStyle = strokeGrad;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

/**
 * Core spiral rosebud canvas: 3 tightly wrapped petals in a logarithmic spiral
 * viewed at 3/4 angle so the spiral center is sharp even at 120px thumbnail size.
 */
function buildRoseSpiralCore(scale, languages, rand, hueShift, textOverlay) {
  const size = 128;
  const c = createCanvas(size * scale, size * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 64;
  const cy = 66;

  // Cone base cup
  ctx.save();
  ctx.translate(cx, cy + 20);
  paintSingleRosePetal(ctx, 48, 52, languages, rand, { hueShift, curlBack: 0.08, brightness: 0.85, textOverlay });
  ctx.restore();

  // Deep inner indigo-violet shadow cone
  const coneGrad = ctx.createRadialGradient(cx, cy - 12, 2, cx, cy - 4, 28);
  coneGrad.addColorStop(0, '#040924');
  coneGrad.addColorStop(0.45, '#120f48');
  coneGrad.addColorStop(0.85, '#0b2a6f');
  coneGrad.addColorStop(1, '#1f56d6');
  ctx.fillStyle = coneGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3 tightly furled spiral scroll petals wrapping the core (continuous rosebud vortex)
  const scrolls = [
    { startA: 0.35, endA: Math.PI * 1.55, r0: 2.0, r1: 9.5, depth: 16, bright: '#9ad5ff' },
    { startA: 1.45, endA: Math.PI * 2.65, r0: 7.2, r1: 15.5, depth: 20, bright: '#bfe6ff' },
    { startA: 2.55, endA: Math.PI * 3.85, r0: 12.2, r1: 22.0, depth: 24, bright: '#87c9ff' },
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
    sg.addColorStop(0, '#2359dc');
    sg.addColorStop(0.45, '#0b2a6f');
    sg.addColorStop(1, '#040924');
    ctx.fillStyle = sg;
    ctx.fill();

    // Softly shaded spiral lip (brightest along the top curve, fading into shadow)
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
    ctx.strokeStyle = sc.bright;
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Deep central rosebud fold (continuous inward spiral pinch, no isolated dot/eye)
  ctx.strokeStyle = 'rgba(191, 230, 255, 0.72)';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  for (let a = 0.2; a < Math.PI * 2.3; a += 0.16) {
    const r = 1.6 * a;
    const px = cx + Math.cos(a + 0.8) * r;
    const py = cy - 10 + Math.sin(a + 0.8) * r * 0.5;
    if (a === 0.2) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  return c;
}

/**
 * Build one concentric 3/4 cupped petal ring canvas for a rose variant.
 */
function buildRoseLayerCanvas(scale, languages, rand, hueShift, spec, textOverlay) {
  const size = 180;
  const c = createCanvas(size * scale, size * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 90;
  const cy = 108;

  // Sort back-to-front by Y position on the 3/4 ellipse so overlaps look genuinely 3D
  const petals = spec.petals.map((p) => {
    const jRot = (rand() - 0.5) * 0.1;
    const jScale = 0.94 + rand() * 0.12;
    const asym = (rand() - 0.5) * 0.12;
    return { ...p, rot: p.rot + jRot, sc: jScale, asym };
  });
  petals.sort((a, b) => a.oy - b.oy);

  for (const p of petals) {
    ctx.save();
    ctx.translate(cx + p.ox, cy + p.oy);
    ctx.rotate(p.rot);
    paintSingleRosePetal(ctx, p.w * p.sc, p.h * p.sc, languages, rand, {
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

/**
 * Rose hip + 5 downward-curling green-blue sepals beneath the bloom.
 */
function buildRoseCalyx(scale) {
  const w = 130;
  const h = 92;
  const c = createCanvas(w * scale, h * scale);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 65;
  const cy = 24;

  // 5 pointed sepals curling outward and downward under the cup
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
    ctx.bezierCurveTo(-sp.wid, -sp.len * 0.35, -sp.wid * 0.65, -sp.len * 0.78, 0, -sp.len);
    ctx.bezierCurveTo(sp.wid * 0.65, -sp.len * 0.78, sp.wid, -sp.len * 0.35, 0, 0);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, 0, 0, -sp.len);
    g.addColorStop(0, '#0f3026');
    g.addColorStop(0.55, '#256651');
    g.addColorStop(1, '#6bb88b');
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = 'rgba(187, 247, 208, 0.48)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  // Swollen green-teal rose hip (receptacle)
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

/**
 * Build 1 complete 3/4 Blue Rose variant (cached layer canvases + pre-composited fullBloom sprite).
 */
function buildRoseVariant(variantIdx, scale, languages, maxLayers, textOverlay) {
  const rand = seededRand(9017 + variantIdx * 7919);
  const hueShift = variantIdx % 2 === 0 ? 0 : 1;
  const flip = variantIdx % 3 === 1 ? -1 : 1;

  const core = buildRoseSpiralCore(scale, languages, rand, hueShift, textOverlay);
  const calyx = buildRoseCalyx(scale);

  // Layer 1: Inner upright hugging petals
  const layer1 = buildRoseLayerCanvas(scale, languages, rand, hueShift, {
    petals: [
      { ox: -14 * flip, oy: -4, rot: -0.35 * flip, w: 46, h: 52, curlBack: 0.14, brightness: 0.95 },
      { ox: 14 * flip, oy: -4, rot: 0.35 * flip, w: 46, h: 52, curlBack: 0.14, brightness: 0.95 },
      { ox: 0, oy: 6, rot: 0.04 * flip, w: 48, h: 48, curlBack: 0.18, brightness: 1.0 },
    ],
  }, textOverlay);

  // Layer 2: Inner-mid overlapping cup
  const layer2 = buildRoseLayerCanvas(scale, languages, rand, hueShift, {
    petals: [
      { ox: -22 * flip, oy: -12, rot: -0.58 * flip, w: 54, h: 58, curlBack: 0.18, brightness: 0.92 },
      { ox: 22 * flip, oy: -12, rot: 0.58 * flip, w: 54, h: 58, curlBack: 0.18, brightness: 0.92 },
      { ox: -13 * flip, oy: 12, rot: -0.28 * flip, w: 56, h: 54, curlBack: 0.22, brightness: 1.04, dew: true },
      { ox: 13 * flip, oy: 12, rot: 0.28 * flip, w: 56, h: 54, curlBack: 0.22, brightness: 1.04 },
    ],
  }, textOverlay);

  // Layer 3: Outer-mid flaring petals
  const layer3 = buildRoseLayerCanvas(scale, languages, rand, hueShift, {
    petals: [
      { ox: 0, oy: -18, rot: 0.02 * flip, w: 62, h: 62, curlBack: 0.2, brightness: 0.9 },
      { ox: -30 * flip, oy: -4, rot: -0.82 * flip, w: 60, h: 60, curlBack: 0.24, brightness: 0.96 },
      { ox: 30 * flip, oy: -4, rot: 0.82 * flip, w: 60, h: 60, curlBack: 0.24, brightness: 0.96 },
      { ox: -18 * flip, oy: 18, rot: -0.46 * flip, w: 62, h: 56, curlBack: 0.26, brightness: 1.06 },
      { ox: 18 * flip, oy: 18, rot: 0.46 * flip, w: 62, h: 56, curlBack: 0.26, brightness: 1.06, dew: true },
    ],
  }, textOverlay);

  // Layer 4: Outer guard petals with rolled back rims
  const layer4 = buildRoseLayerCanvas(scale, languages, rand, hueShift, {
    petals: [
      { ox: -22 * flip, oy: -16, rot: -0.62 * flip, w: 66, h: 66, curlBack: 0.26, brightness: 0.88 },
      { ox: 22 * flip, oy: -16, rot: 0.62 * flip, w: 66, h: 66, curlBack: 0.26, brightness: 0.88 },
      { ox: -36 * flip, oy: 4, rot: -1.06 * flip, w: 66, h: 62, curlBack: 0.28, brightness: 0.96, dew: true },
      { ox: 36 * flip, oy: 4, rot: 1.06 * flip, w: 66, h: 62, curlBack: 0.28, brightness: 0.96 },
      { ox: 0, oy: 24, rot: -0.04 * flip, w: 72, h: 56, curlBack: 0.3, brightness: 1.08, dew: true },
    ],
  }, textOverlay);

  const layers = maxLayers <= 3 ? [layer1, layer4] : [layer1, layer2, layer3, layer4];

  // Pre-composite the fully open rose (glow + calyx + all layers + core) into 1 sprite
  // so steady-state swaying draws 1 drawImage instead of 7 per rose!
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
 * White lily with ice-blue shading (default) OR pink Stargazer lily.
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
    ctx.bezierCurveTo(22, 134, 8, 86, 20, 38);
    ctx.bezierCurveTo(28, 16, 40, 6, 46, 3);
    ctx.bezierCurveTo(52, 6, 64, 16, 72, 38);
    ctx.bezierCurveTo(84, 86, 70, 134, 46, 160);
    ctx.closePath();
  };

  ctx.save();
  trace();
  ctx.clip();

  const isWhite = colorMode !== 'pink';
  const outerGrad = ctx.createLinearGradient(46, 160, 46, 3);
  if (isWhite) {
    outerGrad.addColorStop(0, '#dbeafe');
    outerGrad.addColorStop(0.35, '#f2f7ff');
    outerGrad.addColorStop(1, '#ffffff');
  } else {
    outerGrad.addColorStop(0, '#fce7f3');
    outerGrad.addColorStop(0.4, '#fff5f9');
    outerGrad.addColorStop(1, '#ffffff');
  }
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, 92, 168);

  const wash = ctx.createRadialGradient(46, 102, 6, 46, 86, 56);
  if (isWhite) {
    wash.addColorStop(0, 'rgba(96, 165, 250, 0.72)');
    wash.addColorStop(0.42, 'rgba(147, 197, 253, 0.5)');
    wash.addColorStop(0.78, 'rgba(219, 234, 254, 0.25)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
  } else {
    wash.addColorStop(0, 'rgba(219, 39, 119, 0.92)');
    wash.addColorStop(0.45, 'rgba(244, 114, 182, 0.84)');
    wash.addColorStop(0.78, 'rgba(251, 207, 232, 0.55)');
    wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 92, 168);

  // Midrib tint
  const midStripe = ctx.createLinearGradient(46, 158, 46, 16);
  if (isWhite) {
    midStripe.addColorStop(0, 'rgba(163, 210, 140, 0.52)');
    midStripe.addColorStop(0.2, 'rgba(74, 163, 255, 0.55)');
    midStripe.addColorStop(0.8, 'rgba(191, 230, 255, 0.35)');
    midStripe.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
  } else {
    midStripe.addColorStop(0, 'rgba(190, 224, 130, 0.65)');
    midStripe.addColorStop(0.18, 'rgba(219, 39, 119, 0.72)');
    midStripe.addColorStop(0.75, 'rgba(244, 114, 182, 0.45)');
    midStripe.addColorStop(1, 'rgba(255, 255, 255, 0.15)');
  }
  ctx.strokeStyle = midStripe;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, 154);
  ctx.lineTo(46, 18);
  ctx.stroke();

  const lilyOverlay = buildSharedCalligraphyOverlay(
    languages,
    scale,
    isWhite ? '#1e40af' : '#831843',
    0.14
  );
  ctx.drawImage(lilyOverlay, 0, 0, 92, 168);

  // Throat freckles
  ctx.fillStyle = isWhite ? 'rgba(30, 64, 175, 0.45)' : 'rgba(136, 19, 55, 0.82)';
  const spots = [
    [40, 128, 1.7], [52, 126, 1.6], [36, 116, 1.5], [56, 114, 1.5],
    [42, 106, 1.3], [50, 102, 1.4], [38, 94, 1.2], [54, 92, 1.2],
  ];
  for (const [sx, sy, sr] of spots) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr * 0.85, sr * 1.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  trace();
  ctx.strokeStyle = isWhite ? 'rgba(224, 242, 254, 0.96)' : 'rgba(255, 245, 250, 0.94)';
  ctx.lineWidth = 1.5;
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
    grad.addColorStop(0, '#3e7a5e');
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

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  return c;
}

function drawSingleSerratedLeaflet(ctx, len, wid) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  // Left serrated edge
  const teeth = 6;
  for (let i = 1; i <= teeth; i++) {
    const t = i / (teeth + 1);
    const baseW = Math.sin(t * Math.PI) * wid;
    ctx.lineTo(-baseW * 1.08, -len * (t - 0.04));
    ctx.lineTo(-baseW * 0.82, -len * t);
  }
  ctx.lineTo(0, -len);
  // Right serrated edge
  for (let i = teeth; i >= 1; i--) {
    const t = i / (teeth + 1);
    const baseW = Math.sin(t * Math.PI) * wid;
    ctx.lineTo(baseW * 0.82, -len * t);
    ctx.lineTo(baseW * 1.08, -len * (t - 0.04));
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, 0, -len);
  grad.addColorStop(0, '#0a251f');
  grad.addColorStop(0.55, '#195042');
  grad.addColorStop(1, '#3b8668');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(167, 243, 208, 0.34)';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Midrib & lateral veins
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -len + 4);
  ctx.stroke();
  ctx.restore();
}

/**
 * Compound 5-leaflet serrated rose leaf in deep teal-green.
 */
function buildRoseCompoundLeaf(scale) {
  const w = Math.round(118 * scale);
  const h = Math.round(132 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const cx = 59;
  const cy = 124;

  // Central petiole stalk
  ctx.strokeStyle = '#1d5646';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 66);
  ctx.stroke();

  // Lower lateral pair
  ctx.save();
  ctx.translate(cx, cy - 26);
  ctx.rotate(-1.02);
  drawSingleSerratedLeaflet(ctx, 40, 14);
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy - 26);
  ctx.rotate(1.02);
  drawSingleSerratedLeaflet(ctx, 40, 14);
  ctx.restore();

  // Upper lateral pair
  ctx.save();
  ctx.translate(cx, cy - 50);
  ctx.rotate(-0.88);
  drawSingleSerratedLeaflet(ctx, 44, 15);
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy - 50);
  ctx.rotate(0.88);
  drawSingleSerratedLeaflet(ctx, 44, 15);
  ctx.restore();

  // Terminal leaflet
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

  const grad = ctx.createLinearGradient(26, 128, 26, 4);
  grad.addColorStop(0, '#0b2922');
  grad.addColorStop(0.55, '#195443');
  grad.addColorStop(1, '#3f8a6b');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(167, 243, 208, 0.32)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(167, 243, 208, 0.48)';
  ctx.lineWidth = 1.2;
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
  const roseTextOverlay = buildSharedCalligraphyOverlay(languages, spriteScale, '#d8efff', 0.15);

  const roseVariants = [];
  for (let i = 0; i < variantCount; i++) {
    roseVariants.push(buildRoseVariant(i, spriteScale, languages, maxLayers, roseTextOverlay));
  }

  const lilyPetal = buildLilyPetal(spriteScale, languages, lilyColor);
  const lilyBud = buildLilyBud(spriteScale, lilyColor);

  // Pre-composite fully open lily (with & without bud) so steady-state renders in 1 drawImage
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

      const bw = lilyBud.width / spriteScale * 0.62;
      const bh = lilyBud.height / spriteScale * 0.62;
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

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6 + 0.22;
      const len = 58 * 0.42;
      const tx = Math.cos(ang) * len;
      const ty = Math.sin(ang) * len;
      const cxp = Math.cos(ang + 0.25) * len * 0.52;
      const cyp = Math.sin(ang + 0.25) * len * 0.52 - 4;
      lctx.strokeStyle = isWhite ? 'rgba(219, 234, 254, 0.94)' : 'rgba(252, 231, 243, 0.92)';
      lctx.lineWidth = 1.4;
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
