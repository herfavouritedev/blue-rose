/**
 * Realistic 3/4 cupped Blue Rose renderer with green calyx, flaring sepals,
 * velvet layered cup petals, and coiled spiral heart.
 */
import { easeOutCubic } from './stem.js';

export function drawBlueRose(ctx, atlas, haloTex, x, y, radius, bloomProgress, rotation = 0) {
  const bloom = Math.max(0, Math.min(1, bloomProgress));
  if (bloom <= 0.01) return;

  const open = easeOutCubic(bloom);
  const s = radius / 54;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Subtle midnight sapphire glow behind the rose head
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.32 * open;
  const haloSize = radius * 2.8;
  ctx.drawImage(haloTex, -haloSize * 0.5, -haloSize * 0.5, haloSize, haloSize);
  ctx.restore();

  // 1. Back outer royal petals (peeking above/behind the spiral heart)
  const backOpen = easeOutCubic((bloom - 0.08) / 0.65);
  if (backOpen > 0.02) {
    const bw = (atlas.roseCupCenter.width / atlas.scale) * s * 0.72 * (0.4 + 0.6 * backOpen);
    const bh = (atlas.roseCupCenter.height / atlas.scale) * s * 0.72 * (0.35 + 0.65 * backOpen);

    for (const [ang, ox, oy] of [
      [-0.42 * backOpen, -10 * s, -8 * s],
      [0.42 * backOpen, 10 * s, -8 * s],
      [0, 0, -12 * s],
    ]) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(ang);
      ctx.globalAlpha = Math.min(1, backOpen * 1.1);
      ctx.drawImage(atlas.roseCupCenter, -bw * 0.5, -bh * 0.86, bw, bh);
      ctx.restore();
    }
  }

  // 2. Coiled spiral inner heart bud
  const budOpen = easeOutCubic((bloom - 0.16) / 0.65);
  if (budOpen > 0.02) {
    const hw = (atlas.roseHeartBud.width / atlas.scale) * s * 0.82 * (0.38 + 0.62 * budOpen);
    const hh = (atlas.roseHeartBud.height / atlas.scale) * s * 0.82 * (0.38 + 0.62 * budOpen);
    ctx.save();
    ctx.globalAlpha = Math.min(1, budOpen * 1.15);
    ctx.drawImage(atlas.roseHeartBud, -hw * 0.5, -hh * 0.84, hw, hh);
    ctx.restore();
  }

  // 3. Front wrapping left & right cup petals (signature 3/4 realistic rose silhouette)
  const cupOpen = easeOutCubic((bloom - 0.25) / 0.7);
  if (cupOpen > 0.02) {
    const cw = (atlas.roseCupLeft.width / atlas.scale) * s * 0.76 * (0.42 + 0.58 * cupOpen);
    const ch = (atlas.roseCupLeft.height / atlas.scale) * s * 0.76 * (0.38 + 0.62 * cupOpen);

    // Left wrapping petal
    ctx.save();
    ctx.translate(-3 * s, 4 * s);
    ctx.rotate(-0.22 * cupOpen);
    ctx.globalAlpha = Math.min(0.98, cupOpen * 1.15);
    ctx.drawImage(atlas.roseCupLeft, -cw * 0.64, -ch * 0.86, cw, ch);
    ctx.restore();

    // Right wrapping petal
    ctx.save();
    ctx.translate(3 * s, 4 * s);
    ctx.rotate(0.22 * cupOpen);
    ctx.globalAlpha = Math.min(0.98, cupOpen * 1.15);
    ctx.drawImage(atlas.roseCupRight, -cw * 0.36, -ch * 0.86, cw, ch);
    ctx.restore();

    // Front lower center cup petal
    const fcw = cw * 0.84;
    const fch = ch * 0.76;
    ctx.save();
    ctx.translate(0, 8 * s);
    ctx.globalAlpha = Math.min(0.98, cupOpen * 1.1);
    ctx.drawImage(atlas.roseCupCenter, -fcw * 0.5, -fch * 0.86, fcw, fch);
    ctx.restore();
  }

  // 4. Green calyx receptacle & 3 flaring pointed green sepals at base (matching photo!)
  const sepalOpen = easeOutCubic(Math.min(1, bloom * 1.5));
  const sw = (atlas.roseSepal.width / atlas.scale) * s * 0.68 * sepalOpen;
  const sh = (atlas.roseSepal.height / atlas.scale) * s * 0.68 * sepalOpen;

  // Plump green calyx bulb connecting stem to rose cup
  ctx.fillStyle = '#255c2b';
  ctx.beginPath();
  ctx.ellipse(0, 6 * s, 11 * s * sepalOpen, 8 * s * sepalOpen, 0, 0, Math.PI * 2);
  ctx.fill();

  for (const ang of [-1.22, 1.22, -0.58, 0.58]) {
    ctx.save();
    ctx.translate(0, 6 * s);
    ctx.rotate(ang * (0.5 + 0.5 * sepalOpen));
    ctx.globalAlpha = sepalOpen;
    ctx.drawImage(atlas.roseSepal, -sw * 0.5, -sh * 0.92, sw, sh);
    ctx.restore();
  }

  ctx.restore();
}
