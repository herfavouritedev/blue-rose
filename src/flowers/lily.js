/**
 * White ice-blue shaded (default) or Pink Stargazer Lily renderer
 * with golden-amber stamens and optional companion lily bud.
 */
import { easeOutCubic } from './stem.js';

export function drawLily(ctx, atlas, _haloTex, x, y, radius, bloomProgress, rotation = 0, withBud = false) {
  const bloom = Math.max(0, Math.min(1, bloomProgress));
  if (bloom <= 0.01) return;

  const isWhite = atlas.lilyColor !== 'pink';
  const s = radius / 58;

  ctx.save();
  ctx.translate(x, y);

  // Fast steady-state path: 1 drawImage once lily is fully bloomed
  if (bloom >= 0.99) {
    const sprite = withBud ? atlas.fullLilyWithBud : atlas.fullLily;
    if (sprite) {
      const fw = (sprite.width / atlas.scale) * s;
      const fh = (sprite.height / atlas.scale) * s;
      ctx.rotate(rotation);
      ctx.drawImage(sprite, -fw * 0.5, -fh * 0.533, fw, fh);
      ctx.restore();
      return;
    }
  }

  // Companion green pedicel + unopened lily bud
  if (withBud) {
    const budProg = easeOutCubic((bloom - 0.15) / 0.7);
    if (budProg > 0.02) {
      ctx.save();
      ctx.strokeStyle = '#24664f';
      ctx.lineWidth = 2.5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 14 * s);
      ctx.quadraticCurveTo(18 * s, -6 * s, 26 * s * budProg, -32 * s * budProg);
      ctx.stroke();

      const bw = (atlas.lilyBud.width / atlas.scale) * s * 0.62 * budProg;
      const bh = (atlas.lilyBud.height / atlas.scale) * s * 0.62 * budProg;
      ctx.translate(26 * s * budProg, -32 * s * budProg);
      ctx.rotate(0.42);
      ctx.globalAlpha = budProg;
      ctx.drawImage(atlas.lilyBud, -bw * 0.5, -bh * 0.92, bw, bh);
      ctx.restore();
    }
  }

  // Slight 3/4 tilt perspective
  ctx.save();
  ctx.rotate(rotation);
  ctx.scale(1, 0.88);

  const petal = atlas.lilyPetal;
  const baseW = (petal.width / atlas.scale) * s * 0.62;
  const baseH = (petal.height / atlas.scale) * s * 0.7;

  for (let layer = 0; layer < 2; layer++) {
    const delay = layer === 0 ? 0 : 0.16;
    const layerOpen = easeOutCubic((bloom - delay) / (1 - delay));
    if (layerOpen <= 0.01) continue;

    for (let i = 0; i < 3; i++) {
      const ang = (layer * Math.PI) / 3 + (i * Math.PI * 2) / 3;
      const w = baseW * (0.42 + 0.58 * layerOpen);
      const h = baseH * (0.28 + 0.72 * layerOpen);

      ctx.save();
      ctx.rotate(ang);
      ctx.globalAlpha = (layer === 0 ? 0.9 : 0.98) * Math.min(1, layerOpen * 1.15);
      ctx.drawImage(petal, -w * 0.5, -h * 0.94, w, h);
      ctx.restore();
    }
  }

  // Golden stamens
  const stamenOpen = easeOutCubic((bloom - 0.34) / 0.66);
  if (stamenOpen > 0.02) {
    ctx.save();
    ctx.globalAlpha = stamenOpen;

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6 + 0.22;
      const len = radius * 0.42 * stamenOpen;
      const tx = Math.cos(ang) * len;
      const ty = Math.sin(ang) * len;
      const cx = Math.cos(ang + 0.25) * len * 0.52;
      const cy = Math.sin(ang + 0.25) * len * 0.52 - 4 * s;

      ctx.strokeStyle = isWhite ? 'rgba(219, 234, 254, 0.94)' : 'rgba(252, 231, 243, 0.92)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(cx, cy, tx, ty);
      ctx.stroke();

      // Golden-amber pollen anther
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(tx, ty, 3.6 * s * stamenOpen, 1.8 * s * stamenOpen, ang + 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(tx - 0.4 * s, ty - 0.4 * s, 2.2 * s * stamenOpen, 0.9 * s * stamenOpen, ang + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central pistil
    ctx.strokeStyle = isWhite ? '#a7f3d0' : '#bef264';
    ctx.lineWidth = 1.9 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4 * s, -8 * s, 7 * s * stamenOpen, -15 * s * stamenOpen);
    ctx.stroke();

    ctx.fillStyle = isWhite ? '#3b82f6' : '#9d174d';
    ctx.beginPath();
    ctx.arc(7 * s * stamenOpen, -15 * s * stamenOpen, 2.6 * s * stamenOpen, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}
