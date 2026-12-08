export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.footprints = [];
    this.ripples = [];
    this.floats = [];
    this.raindrops = [];
  }

  burst(x, y, color, count = 7, opts = {}) {
    for (let i = 0; i < count; i++) {
      const ang = (opts.angle ?? Math.random() * Math.PI * 2) + (Math.random() - 0.5) * (opts.spread ?? 1.4);
      const spd = (opts.speed ?? 26) * (0.5 + Math.random() * 0.8);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 4,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (opts.upBias ?? 18),
        gravity: opts.gravity ?? 75,
        life: 0,
        maxLife: (opts.life ?? 0.42) * (0.75 + Math.random() * 0.5),
        size: opts.size ?? (Math.random() < 0.5 ? 2 : 3),
        color: Array.isArray(color) ? color[i % color.length] : color
      });
    }
  }

  addHeart(x, y) {
    this.particles.push({
      x, y, vx: (Math.random() - 0.5) * 8, vy: -18, gravity: 0,
      life: 0, maxLife: 1.0, size: 8, isHeart: true
    });
  }

  addEmber(x, y) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y,
      vx: (Math.random() - 0.5) * 8,
      vy: -14 - Math.random() * 12,
      gravity: -3,
      life: 0,
      maxLife: 0.7 + Math.random() * 0.6,
      size: Math.random() < 0.5 ? 1 : 2,
      color: Math.random() < 0.5 ? '#ffe066' : '#f2782e'
    });
  }

  addFootprint(x, y) {
    this.footprints.push({ x, y, life: 0, maxLife: 3.4 });
    if (this.footprints.length > 60) this.footprints.shift();
  }

  addRipple(x, y, maxR = 8) {
    this.ripples.push({ x, y, r: 1, maxR, life: 0, maxLife: 0.7 });
    if (this.ripples.length > 70) this.ripples.shift();
  }

  addFloatText(x, y, text, color = '#fff5d6') {
    this.floats.push({ x, y, text, color, life: 0, maxLife: 1.35 });
  }

  update(dt, isRaining, camX, camY, viewWorldW, viewWorldH, world) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.footprints.length - 1; i >= 0; i--) {
      this.footprints[i].life += dt;
      if (this.footprints[i].life >= this.footprints[i].maxLife) this.footprints.splice(i, 1);
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.ripples.splice(i, 1);
        continue;
      }
      r.r = 1 + (r.maxR - 1) * (r.life / r.maxLife);
    }

    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life += dt;
      f.y -= 14 * dt;
      if (f.life >= f.maxLife) this.floats.splice(i, 1);
    }

    if (isRaining) {
      const spawnCount = Math.min(8, Math.ceil(dt * 190));
      for (let i = 0; i < spawnCount; i++) {
        const rx = camX + Math.random() * (viewWorldW + 40);
        const ry = camY - 12 + Math.random() * (viewWorldH + 12);
        this.raindrops.push({ x: rx, y: ry, len: 5 + Math.random() * 4, life: 0, maxLife: 0.45 + Math.random() * 0.25 });
      }
      if (Math.random() < dt * 28 && world) {
        const wx = camX + Math.random() * viewWorldW;
        const wy = camY + Math.random() * viewWorldH;
        const tx = Math.floor(wx / 16);
        const ty = Math.floor(wy / 16);
        if (world.isWaterTile(tx, ty)) this.addRipple(wx, wy, 5);
      }
    }

    for (let i = this.raindrops.length - 1; i >= 0; i--) {
      const d = this.raindrops[i];
      d.life += dt;
      d.x -= 36 * dt;
      d.y += 180 * dt;
      if (d.life >= d.maxLife) this.raindrops.splice(i, 1);
    }
  }

  renderGroundEffects(ctx) {
    for (const fp of this.footprints) {
      const alpha = Math.max(0, 0.35 * (1 - fp.life / fp.maxLife));
      ctx.fillStyle = `rgba(110, 74, 38, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(fp.x - 1), Math.round(fp.y), 2, 1);
      ctx.fillRect(Math.round(fp.x + 1), Math.round(fp.y + 1), 2, 1);
    }

    for (const r of this.ripples) {
      const alpha = Math.max(0, 0.55 * (1 - r.life / r.maxLife));
      ctx.strokeStyle = `rgba(225, 252, 255, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(Math.round(r.x), Math.round(r.y), Math.round(r.r), Math.max(1, Math.round(r.r * 0.5)), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  renderOverlayEffects(ctx, assets) {
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      if (p.isHeart) {
        assets.drawUIIcon(ctx, 11, p.x - 5, p.y - 5, 10);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;

    if (this.raindrops.length > 0) {
      ctx.strokeStyle = 'rgba(182, 232, 245, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of this.raindrops) {
        ctx.moveTo(Math.round(d.x), Math.round(d.y));
        ctx.lineTo(Math.round(d.x - 1.5), Math.round(d.y + d.len));
      }
      ctx.stroke();
    }

    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      const alpha = Math.min(1, (1 - f.life / f.maxLife) * 1.6);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#24150e';
      ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}
