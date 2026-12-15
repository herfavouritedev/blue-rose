/**
 * Lightweight pre-rendered sparkle sprites & rising gold dust system.
 * Uses drawImage() only — zero per-frame shadowBlur calls.
 */

function makeOffscreen(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function drawFourPointStar(ctx, half, innerColor, outerColor) {
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, innerColor);
  grad.addColorStop(0.65, outerColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(half, half, half, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 4-point diamond flare
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.moveTo(half, half * 0.14);
  ctx.quadraticCurveTo(half * 1.07, half * 0.93, half * 1.86, half);
  ctx.quadraticCurveTo(half * 1.07, half * 1.07, half, half * 1.86);
  ctx.quadraticCurveTo(half * 0.93, half * 1.07, half * 0.14, half);
  ctx.quadraticCurveTo(half * 0.93, half * 0.93, half, half * 0.14);
  ctx.closePath();
  ctx.fill();
}

export function createSparkleTextures() {
  const cyanStar = makeOffscreen(48);
  drawFourPointStar(cyanStar.getContext('2d'), 24, 'rgba(125, 211, 252, 0.8)', 'rgba(37, 99, 235, 0.16)');

  const goldStar = makeOffscreen(48);
  drawFourPointStar(goldStar.getContext('2d'), 24, 'rgba(246, 231, 189, 0.85)', 'rgba(212, 175, 55, 0.18)');

  const goldDust = makeOffscreen(24);
  const gCtx = goldDust.getContext('2d');
  const gGrad = gCtx.createRadialGradient(12, 12, 0, 12, 12, 12);
  gGrad.addColorStop(0, 'rgba(255, 246, 214, 0.95)');
  gGrad.addColorStop(0.45, 'rgba(212, 175, 55, 0.45)');
  gGrad.addColorStop(1, 'rgba(212, 175, 55, 0)');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 24, 24);

  const blueHalo = makeOffscreen(160);
  const hCtx = blueHalo.getContext('2d');
  const hGrad = hCtx.createRadialGradient(80, 80, 4, 80, 80, 80);
  hGrad.addColorStop(0, 'rgba(96, 165, 250, 0.34)');
  hGrad.addColorStop(0.45, 'rgba(37, 99, 235, 0.14)');
  hGrad.addColorStop(0.75, 'rgba(124, 92, 255, 0.06)');
  hGrad.addColorStop(1, 'rgba(7, 7, 12, 0)');
  hCtx.fillStyle = hGrad;
  hCtx.fillRect(0, 0, 160, 160);

  return { cyanStar, goldStar, goldDust, blueHalo };
}

export class GlitterField {
  constructor(starCount, dustCount, textures, additive = true) {
    this.textures = textures;
    this.additive = additive;
    this.width = 390;
    this.height = 844;
    this.stars = [];
    this.dust = [];
    this.setBudget(starCount, dustCount);
  }

  resize(width, height) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    for (const s of this.stars) {
      s.x = Math.random() * this.width;
      s.y = Math.random() * this.height;
    }
    for (const d of this.dust) {
      d.x = Math.random() * this.width;
      d.y = Math.random() * this.height;
    }
  }

  setBudget(starCount, dustCount) {
    while (this.stars.length < starCount) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        speed: 1.1 + Math.random() * 2.2,
        gold: Math.random() < 0.38,
      });
    }
    if (this.stars.length > starCount) {
      this.stars.length = starCount;
    }

    while (this.dust.length < dustCount) {
      this.dust.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: -(10 + Math.random() * 18),
        vx: (Math.random() - 0.5) * 8,
        size: 5 + Math.random() * 8,
        alpha: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    if (this.dust.length > dustCount) {
      this.dust.length = dustCount;
    }
  }

  update(dt, timeSec) {
    for (let i = 0; i < this.dust.length; i++) {
      const d = this.dust[i];
      d.y += d.vy * dt;
      d.x += (d.vx + Math.sin(timeSec * 0.9 + d.phase) * 5) * dt;
      if (d.y < -16) {
        d.y = this.height + 16;
        d.x = Math.random() * this.width;
      }
      if (d.x < -16) d.x = this.width + 16;
      else if (d.x > this.width + 16) d.x = -16;
    }
    this._time = timeSec;
  }

  draw(ctx) {
    const t = this._time || 0;
    ctx.save();
    if (this.additive) {
      ctx.globalCompositeOperation = 'lighter';
    }

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 2);
      const sz = s.size * (0.75 + twinkle * 0.45);
      ctx.globalAlpha = twinkle * 0.88;
      const tex = s.gold ? this.textures.goldStar : this.textures.cyanStar;
      ctx.drawImage(tex, s.x - sz * 0.5, s.y - sz * 0.5, sz, sz);
    }

    for (let i = 0; i < this.dust.length; i++) {
      const d = this.dust[i];
      ctx.globalAlpha = d.alpha * (0.65 + 0.35 * Math.sin(t * 1.4 + d.phase));
      ctx.drawImage(this.textures.goldDust, d.x - d.size * 0.5, d.y - d.size * 0.5, d.size, d.size);
    }

    ctx.restore();
  }
}
