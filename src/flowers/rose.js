/**
 * Classic 3/4 cupped Blue Rose renderer using cached multi-layer variant sprites.
 *
 * - During opening (bloom < 0.99): animates calyx -> spiral core -> inner-to-outer layers.
 * - Once open (bloom >= 0.99): renders the single pre-composited fullBloom sprite for 60 FPS!
 */
import { easeOutCubic } from './stem.js';

function easeOutBack(t) {
  const c1 = 1.35;
  const c3 = c1 + 1;
  const x = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function drawBlueRose(ctx, atlas, _haloTex, x, y, radius, bloomProgress, rotation = 0, variantIndex = 0) {
  const bloom = Math.max(0, Math.min(1, bloomProgress));
  if (bloom <= 0.01) return;

  const variants = atlas.roseVariants;
  const variant = variants[variantIndex % variants.length];
  const s = radius / 54;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Fast steady-state path: 1 drawImage once bloom animation finishes
  if (bloom >= 0.99 && variant.fullBloom) {
    const fw = (variant.fullBloom.width / atlas.scale) * s;
    const fh = (variant.fullBloom.height / atlas.scale) * s;
    ctx.drawImage(variant.fullBloom, -fw * 0.5, -fh * 0.61, fw, fh);
    ctx.restore();
    return;
  }

  // 1. Sepals & hip curling down under the bloom
  const sepalOpen = easeOutCubic(Math.min(1, bloom * 1.7));
  if (sepalOpen > 0.02) {
    const cw = (variant.calyx.width / atlas.scale) * s * (0.45 + 0.55 * sepalOpen);
    const ch = (variant.calyx.height / atlas.scale) * s * (0.45 + 0.55 * sepalOpen);
    ctx.save();
    ctx.globalAlpha = sepalOpen;
    ctx.drawImage(variant.calyx, -cw * 0.5, -ch * 0.22, cw, ch);
    ctx.restore();
  }

  // 2. Concentric outer-to-inner drawing order, opening INSIDE OUT
  const layerCount = variant.layers.length;
  for (let idx = layerCount - 1; idx >= 0; idx--) {
    const startT = 0.16 + idx * 0.13;
    const spanT = 0.52;
    const raw = (bloom - startT) / spanT;
    if (raw <= 0.01) continue;

    const open = easeOutBack(Math.min(1, raw));
    const layerCanvas = variant.layers[idx];
    const lw = (layerCanvas.width / atlas.scale) * s * (0.38 + 0.62 * open);
    const lh = (layerCanvas.height / atlas.scale) * s * (0.34 + 0.66 * open);

    ctx.save();
    ctx.globalAlpha = Math.min(1, raw * 2.1);
    ctx.drawImage(layerCanvas, -lw * 0.5, -lh * 0.64, lw, lh);
    ctx.restore();
  }

  // 3. Tight logarithmic spiral bud core
  const coreRaw = (bloom - 0.06) / 0.48;
  if (coreRaw > 0.01) {
    const coreOpen = easeOutBack(Math.min(1, coreRaw));
    const bw = (variant.core.width / atlas.scale) * s * (0.35 + 0.65 * coreOpen);
    const bh = (variant.core.height / atlas.scale) * s * (0.35 + 0.65 * coreOpen);

    ctx.save();
    ctx.globalAlpha = Math.min(1, coreRaw * 2.2);
    ctx.drawImage(variant.core, -bw * 0.5, -bh * 0.62, bw, bh);
    ctx.restore();
  }

  ctx.restore();
}
