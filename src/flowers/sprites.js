/**
 * Realistic botanical offscreen Canvas 2D sprite atlas:
 * - Velvet royal-blue roses (cupped 3/4 petals, spiral heart, green calyx & sepals, dewdrops)
 * - Pink Stargazer lilies (white-edged magenta-pink spotted petals, golden stamens, pink bud)
 * - Natural botanical green rose leaves & slender arching lily leaves
 * - Subtle translucent "I love you, Arushi" calligraphy woven into the petals
 */

const FONT_STACK =
  '"Cormorant Garamond", "Noto Sans", "Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Gujarati", "Noto Sans Gurmukhi", "Noto Sans Kannada", "Noto Sans Malayalam", "Noto Sans Oriya", "Noto Sans Arabic", "Noto Sans Hebrew", "Noto Sans Thai", "Noto Sans SC", "Noto Sans JP", "Noto Sans KR", sans-serif';

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/**
 * Weaves delicate, semi-translucent love phrases along the grain of a clipped petal.
 */
function weaveSubtleCalligraphy(ctx, w, h, languages, { color, alpha = 0.28, rowStep = 9, tilt = -0.08 }) {
  let langIdx = Math.floor(Math.random() * languages.length);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  for (let y = rowStep * 0.6; y < h; y += rowStep) {
    let x = -14 + ((Math.round(y) * 17) % 22);
    let count = 0;
    while (x < w + 20 && count < 18) {
      const entry = languages[langIdx % languages.length];
      langIdx++;
      count++;
      const size = 6.2 + ((count + Math.round(y)) % 4) * 0.7;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt + (((count % 5) - 2) * 0.035));
      ctx.font = `600 ${size.toFixed(1)}px ${FONT_STACK}`;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.fillText(entry.text, 0, 0);
      const mw = ctx.measureText(entry.text).width;
      ctx.restore();
      x += Math.max(26, mw + 6);
    }
  }
  ctx.restore();
}

function drawDewdrops(ctx, drops) {
  for (const [x, y, r] of drops) {
    // Soft shadow under drop
    ctx.fillStyle = 'rgba(2, 6, 28, 0.35)';
    ctx.beginPath();
    ctx.arc(x + 0.5, y + 0.8, r * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Translucent water bead
    const dg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
    dg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    dg.addColorStop(0.45, 'rgba(186, 230, 253, 0.72)');
    dg.addColorStop(1, 'rgba(30, 64, 175, 0.15)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Cupped outer/wrapping velvet blue rose petal (curved shell).
 */
function buildRoseCupPetal(scale, languages, side = 'center') {
  const w = Math.round(116 * scale);
  const h = Math.round(136 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const trace = () => {
    ctx.beginPath();
    if (side === 'left') {
      ctx.moveTo(74, 128);
      ctx.bezierCurveTo(28, 120, 12, 82, 16, 38);
      ctx.bezierCurveTo(20, 14, 42, 8, 66, 18);
      ctx.bezierCurveTo(88, 28, 98, 68, 86, 114);
      ctx.quadraticCurveTo(81, 125, 74, 128);
    } else if (side === 'right') {
      ctx.moveTo(42, 128);
      ctx.quadraticCurveTo(35, 125, 30, 114);
      ctx.bezierCurveTo(18, 68, 28, 28, 50, 18);
      ctx.bezierCurveTo(74, 8, 96, 14, 100, 38);
      ctx.bezierCurveTo(104, 82, 88, 120, 42, 128);
    } else {
      ctx.moveTo(58, 128);
      ctx.bezierCurveTo(18, 118, 10, 74, 18, 34);
      ctx.bezierCurveTo(26, 10, 46, 8, 58, 14);
      ctx.bezierCurveTo(70, 8, 90, 10, 98, 34);
      ctx.bezierCurveTo(106, 74, 98, 118, 58, 128);
    }
    ctx.closePath();
  };

  ctx.save();
  trace();
  ctx.clip();

  // Deep royal velvet cobalt-blue base
  const grad = ctx.createLinearGradient(58, 128, 58, 10);
  grad.addColorStop(0, '#040c38');
  grad.addColorStop(0.35, '#0b2278');
  grad.addColorStop(0.72, '#1442c4');
  grad.addColorStop(0.92, '#2563eb');
  grad.addColorStop(1, '#60a5fa');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 116, 136);

  // Velvet specular highlight fold along upper curve
  const sheen = ctx.createRadialGradient(58, 40, 8, 58, 62, 62);
  sheen.addColorStop(0, 'rgba(147, 197, 253, 0.34)');
  sheen.addColorStop(0.6, 'rgba(37, 99, 235, 0.1)');
  sheen.addColorStop(1, 'rgba(3, 8, 36, 0.55)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 116, 136);

  weaveSubtleCalligraphy(ctx, 116, 136, languages, {
    color: '#dbeafe',
    alpha: 0.24,
    rowStep: 9.5,
    tilt: side === 'left' ? -0.18 : side === 'right' ? 0.14 : -0.05,
  });

  // Dewdrops like the reference rose photo
  drawDewdrops(ctx, [
    [34, 42, 1.8], [46, 28, 1.4], [72, 34, 1.9], [28, 66, 1.5],
    [82, 58, 1.7], [52, 54, 1.3], [64, 78, 1.6], [40, 88, 1.3],
  ]);
  ctx.restore();

  // Luminous curled top rim
  trace();
  const rim = ctx.createLinearGradient(58, 128, 58, 10);
  rim.addColorStop(0, 'rgba(15, 38, 115, 0.45)');
  rim.addColorStop(0.65, 'rgba(96, 165, 250, 0.65)');
  rim.addColorStop(1, 'rgba(219, 234, 254, 0.95)');
  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  return c;
}

/**
 * Tightly coiled central spiral bud of the realistic blue rose.
 */
function buildRoseHeartBud(scale, languages) {
  const w = Math.round(96 * scale);
  const h = Math.round(104 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  // Outer heart cup
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(48, 96);
  ctx.bezierCurveTo(18, 90, 12, 56, 20, 28);
  ctx.bezierCurveTo(26, 10, 42, 8, 48, 12);
  ctx.bezierCurveTo(54, 8, 70, 10, 76, 28);
  ctx.bezierCurveTo(84, 56, 78, 90, 48, 96);
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createLinearGradient(48, 96, 48, 10);
  grad.addColorStop(0, '#040a2e');
  grad.addColorStop(0.45, '#0c278a');
  grad.addColorStop(0.85, '#1d4ed8');
  grad.addColorStop(1, '#60a5fa');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 104);

  weaveSubtleCalligraphy(ctx, 96, 104, languages, {
    color: '#e0f2fe',
    alpha: 0.2,
    rowStep: 8.5,
  });

  // Layered spiral inner folds (oval perspective matching 3/4 rose photo)
  const folds = [
    { rx: 25, ry: 17, y: 31, stroke: 'rgba(147, 197, 253, 0.85)', fill: 'rgba(10, 28, 96, 0.55)' },
    { rx: 19, ry: 13, y: 29, stroke: 'rgba(186, 230, 253, 0.9)', fill: 'rgba(8, 22, 82, 0.65)' },
    { rx: 13, ry: 9, y: 28, stroke: 'rgba(219, 234, 254, 0.92)', fill: 'rgba(6, 16, 64, 0.72)' },
    { rx: 7, ry: 5, y: 27, stroke: 'rgba(239, 246, 255, 0.95)', fill: 'rgba(4, 10, 46, 0.85)' },
  ];
  for (const f of folds) {
    ctx.fillStyle = f.fill;
    ctx.strokeStyle = f.stroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(48, f.y, f.rx, f.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Tight inner rose swirl line
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 3.4; a += 0.16) {
    const px = 48 + Math.cos(a) * (1.5 * a);
    const py = 27 + Math.sin(a) * (0.95 * a);
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  drawDewdrops(ctx, [
    [34, 20, 1.3], [60, 19, 1.4], [48, 42, 1.5], [27, 46, 1.3], [68, 48, 1.4],
  ]);
  ctx.restore();

  return c;
}

/**
 * Pointed green rose sepal (cradling the base of the blue rose cup).
 */
function buildRoseSepal(scale) {
  const w = Math.round(44 * scale);
  const h = Math.round(78 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(22, 6);
  ctx.bezierCurveTo(33, 24, 38, 48, 28, 72);
  ctx.quadraticCurveTo(22, 76, 16, 72);
  ctx.bezierCurveTo(6, 48, 11, 24, 22, 6);
  ctx.closePath();

  const grad = ctx.createLinearGradient(22, 74, 22, 6);
  grad.addColorStop(0, '#133318');
  grad.addColorStop(0.55, '#2b6631');
  grad.addColorStop(1, '#68a85c');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(187, 247, 208, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Central rib
  ctx.beginPath();
  ctx.moveTo(22, 70);
  ctx.lineTo(22, 12);
  ctx.strokeStyle = 'rgba(163, 230, 155, 0.55)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  return c;
}

/**
 * Realistic Pink Stargazer Lily petal:
 * Deep rose-magenta center band -> blush pink -> crisp pearlescent white edge + dark crimson throat spots.
 */
function buildPinkLilyPetal(scale, languages) {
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

  // White pearlescent base
  const outerGrad = ctx.createLinearGradient(46, 160, 46, 3);
  outerGrad.addColorStop(0, '#fce7f3');
  outerGrad.addColorStop(0.4, '#fff5f9');
  outerGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, 92, 168);

  // Stargazer pink/magenta radial blush inside petal leaving crisp white edges
  const pinkWash = ctx.createRadialGradient(46, 98, 6, 46, 86, 56);
  pinkWash.addColorStop(0, 'rgba(219, 39, 119, 0.92)');
  pinkWash.addColorStop(0.45, 'rgba(244, 114, 182, 0.84)');
  pinkWash.addColorStop(0.78, 'rgba(251, 207, 232, 0.55)');
  pinkWash.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = pinkWash;
  ctx.fillRect(0, 0, 92, 168);

  // Distinct deeper magenta central stripe & chartreuse-white throat base
  const midStripe = ctx.createLinearGradient(46, 158, 46, 16);
  midStripe.addColorStop(0, 'rgba(190, 224, 130, 0.65)');
  midStripe.addColorStop(0.18, 'rgba(219, 39, 119, 0.72)');
  midStripe.addColorStop(0.75, 'rgba(244, 114, 182, 0.45)');
  midStripe.addColorStop(1, 'rgba(255, 255, 255, 0.15)');
  ctx.strokeStyle = midStripe;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, 154);
  ctx.lineTo(46, 18);
  ctx.stroke();

  // Subtle woven love phrases in deep rose ink inside the pink blush
  weaveSubtleCalligraphy(ctx, 92, 168, languages, {
    color: '#831843',
    alpha: 0.22,
    rowStep: 9.2,
    tilt: -0.06,
  });

  // Authentic Stargazer crimson-burgundy spots near the throat
  ctx.fillStyle = 'rgba(136, 19, 55, 0.85)';
  const spots = [
    [40, 128, 1.9], [52, 126, 1.8], [36, 116, 1.7], [56, 114, 1.7],
    [42, 108, 1.5], [50, 104, 1.6], [34, 100, 1.4], [58, 98, 1.4],
    [44, 92, 1.4], [51, 88, 1.3], [38, 86, 1.2], [48, 78, 1.2],
  ];
  for (const [sx, sy, sr] of spots) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr * 0.85, sr * 1.25, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crisp luminous white petal edge
  trace();
  ctx.strokeStyle = 'rgba(255, 245, 250, 0.94)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  return c;
}

/**
 * Unopened / half-open pink lily bud (like top buds in her lily reference photo).
 */
function buildPinkLilyBud(scale) {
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
  grad.addColorStop(0, '#5a8f49');
  grad.addColorStop(0.28, '#f472b6');
  grad.addColorStop(0.7, '#fbcfe8');
  grad.addColorStop(1, '#fff1f7');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 240, 246, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Bud seam line
  ctx.beginPath();
  ctx.moveTo(26, 92);
  ctx.quadraticCurveTo(22, 50, 26, 10);
  ctx.strokeStyle = 'rgba(190, 24, 93, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  return c;
}

/**
 * Natural botanical green leaves (rose serrated oval leaf & lily slender lance leaf).
 */
function buildGreenLeaf(scale, languages, slender = false) {
  const w = Math.round((slender ? 54 : 84) * scale);
  const h = Math.round((slender ? 136 : 112) * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.scale(scale, scale);

  const vw = slender ? 54 : 84;
  const vh = slender ? 136 : 112;

  const trace = () => {
    ctx.beginPath();
    if (slender) {
      ctx.moveTo(27, 130);
      ctx.bezierCurveTo(8, 94, 8, 38, 27, 4);
      ctx.bezierCurveTo(46, 38, 46, 94, 27, 130);
    } else {
      ctx.moveTo(42, 106);
      ctx.bezierCurveTo(10, 88, 6, 38, 42, 6);
      ctx.bezierCurveTo(78, 38, 74, 88, 42, 106);
    }
    ctx.closePath();
  };

  ctx.save();
  trace();
  ctx.clip();

  const grad = ctx.createLinearGradient(vw * 0.5, vh, vw * 0.5, 0);
  grad.addColorStop(0, '#0f2b14');
  grad.addColorStop(0.5, '#1e5427');
  grad.addColorStop(1, '#3f8746');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, vw, vh);

  // Glossy diagonal light sheen
  const gloss = ctx.createLinearGradient(0, 0, vw, vh);
  gloss.addColorStop(0, 'rgba(187, 247, 208, 0.2)');
  gloss.addColorStop(0.5, 'rgba(187, 247, 208, 0.04)');
  gloss.addColorStop(1, 'rgba(5, 20, 10, 0.3)');
  ctx.fillStyle = gloss;
  ctx.fillRect(0, 0, vw, vh);

  weaveSubtleCalligraphy(ctx, vw, vh, languages, {
    color: '#bbf7d0',
    alpha: 0.14,
    rowStep: 9.5,
    tilt: -0.15,
  });

  // Leaf midrib & lateral veins
  ctx.strokeStyle = 'rgba(163, 230, 155, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(vw * 0.5, vh - 4);
  ctx.lineTo(vw * 0.5, 8);
  ctx.stroke();

  if (!slender) {
    ctx.strokeStyle = 'rgba(163, 230, 155, 0.28)';
    ctx.lineWidth = 0.9;
    for (let y = 30; y <= 84; y += 16) {
      ctx.beginPath();
      ctx.moveTo(vw * 0.5, y);
      ctx.quadraticCurveTo(vw * 0.3, y - 6, vw * 0.16, y - 14);
      ctx.moveTo(vw * 0.5, y);
      ctx.quadraticCurveTo(vw * 0.7, y - 6, vw * 0.84, y - 14);
      ctx.stroke();
    }
  }
  ctx.restore();

  trace();
  ctx.strokeStyle = 'rgba(134, 239, 172, 0.35)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  return c;
}

export function buildFlowerSpriteAtlas(languages, spriteScale = 1.0) {
  return {
    scale: spriteScale,
    roseCupLeft: buildRoseCupPetal(spriteScale, languages, 'left'),
    roseCupRight: buildRoseCupPetal(spriteScale, languages, 'right'),
    roseCupCenter: buildRoseCupPetal(spriteScale, languages, 'center'),
    roseHeartBud: buildRoseHeartBud(spriteScale, languages),
    roseSepal: buildRoseSepal(spriteScale),
    lilyPetal: buildPinkLilyPetal(spriteScale, languages),
    lilyBud: buildPinkLilyBud(spriteScale),
    roseLeaf: buildGreenLeaf(spriteScale, languages, false),
    lilyLeaf: buildGreenLeaf(spriteScale, languages, true),
  };
}
