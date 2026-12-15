/**
 * Progressive botanical green stem & leaf unfurling renderer ("sticks" + foliage).
 */

export function evalQuad(p0, p1, p2, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

export function evalQuadTangent(p0, p1, p2, t) {
  return {
    x: 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
    y: 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
  };
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

/**
 * Draw a natural green botanical stem progressively up to progress [0..1],
 * including unfurling green leaves and subtle stem highlights.
 */
export function drawGrowingStem(ctx, stemSpec, leafSprite, progress, swayOffset = 0) {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0.005) return stemSpec.base;

  const p0 = stemSpec.base;
  const p1 = { x: stemSpec.ctrl.x + swayOffset * 0.45, y: stemSpec.ctrl.y };
  const p2 = { x: stemSpec.head.x + swayOffset, y: stemSpec.head.y };

  const steps = 24;
  const maxStep = Math.max(1, Math.ceil(steps * p));
  const points = [];
  for (let i = 0; i <= maxStep; i++) {
    const t = Math.min(p, i / steps);
    points.push(evalQuad(p0, p1, p2, t));
  }
  const tip = evalQuad(p0, p1, p2, p);

  ctx.save();
  // Rich natural green stem shading
  const grad = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
  grad.addColorStop(0, '#143819');
  grad.addColorStop(0.5, '#26612d');
  grad.addColorStop(1, '#4c944c');

  ctx.strokeStyle = grad;
  ctx.lineWidth = stemSpec.thickness || 4.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();

  // Subtle sunlit specular highlight along left side of green stem
  ctx.strokeStyle = 'rgba(187, 247, 208, 0.28)';
  ctx.lineWidth = Math.max(1, (stemSpec.thickness || 4) * 0.28);
  ctx.beginPath();
  ctx.moveTo(points[0].x - 0.8, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x - 0.8, points[i].y);
  }
  ctx.stroke();

  // Optional tiny rose thorns along stem
  if (stemSpec.thorns) {
    ctx.fillStyle = '#2b5e2d';
    for (const th of stemSpec.thorns) {
      if (p < th.at) continue;
      const pos = evalQuad(p0, p1, p2, th.at);
      const tang = evalQuadTangent(p0, p1, p2, th.at);
      const ang = Math.atan2(tang.y, tang.x);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(ang + (th.side > 0 ? 1.15 : -1.15));
      ctx.beginPath();
      ctx.moveTo(0, -1.5);
      ctx.lineTo(4.5, 0);
      ctx.lineTo(0, 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  // Unfurling green leaves along stem
  if (stemSpec.leaves && leafSprite) {
    for (const lf of stemSpec.leaves) {
      if (p <= lf.at) continue;
      const lfProgress = easeOutCubic((p - lf.at) / Math.max(0.18, 1 - lf.at));
      const anchor = evalQuad(p0, p1, p2, lf.at);
      const tang = evalQuadTangent(p0, p1, p2, lf.at);
      const stemAngle = Math.atan2(tang.y, tang.x) + Math.PI * 0.5;

      ctx.save();
      ctx.translate(anchor.x, anchor.y);
      ctx.rotate(stemAngle + lf.angle * lfProgress);
      const scale = lf.scale * (0.25 + 0.75 * lfProgress);
      const drawW = (leafSprite.width / (stemSpec.spriteScale || 1)) * scale;
      const drawH = (leafSprite.height / (stemSpec.spriteScale || 1)) * scale;
      ctx.globalAlpha = Math.min(1, lfProgress * 1.15);
      ctx.drawImage(leafSprite, -drawW * 0.5, -drawH * 0.94, drawW, drawH);
      ctx.restore();
    }
  }

  return tip;
}
