/**
 * Touch/click sparkle bursts & floating random-language phrases.
 */
export class BurstManager {
  constructor(textures, languages) {
    this.textures = textures;
    this.languages = languages;
    this.particles = [];
    this.labels = [];
  }

  spawn(x, y, withPhrase = true) {
    const count = 18;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        size: 9 + Math.random() * 13,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.4,
        gold: i % 3 === 0,
      });
    }

    if (withPhrase && this.languages?.length) {
      const entry = this.languages[Math.floor(Math.random() * this.languages.length)];
      this.labels.push({
        x,
        y: y - 10,
        text: entry.text,
        lang: entry.lang,
        life: 0,
        maxLife: 2.2,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy = p.vy * 0.94 + 35 * dt;
    }

    for (let i = this.labels.length - 1; i >= 0; i--) {
      const l = this.labels[i];
      l.life += dt;
      if (l.life >= l.maxLife) {
        this.labels.splice(i, 1);
        continue;
      }
      l.y -= 26 * dt;
    }
  }

  draw(ctx, canvasWidth) {
    if (this.particles.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        const tex = p.gold ? this.textures.goldStar : this.textures.cyanStar;
        ctx.drawImage(tex, p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      ctx.restore();
    }

    if (this.labels.length) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this.labels.length; i++) {
        const l = this.labels[i];
        const progress = l.life / l.maxLife;
        const alpha = progress < 0.18 ? progress / 0.18 : 1 - (progress - 0.18) / 0.82;
        const clampedX = Math.max(88, Math.min(canvasWidth - 88, l.x));

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = '600 15px "Cormorant Garamond", "Noto Sans", serif';
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText(l.text, clampedX, l.y);

        ctx.globalAlpha = Math.max(0, alpha * 0.78);
        ctx.font = '400 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#f6e7bd';
        ctx.fillText(l.lang.toUpperCase(), clampedX, l.y + 16);
      }
      ctx.restore();
    }
  }
}
