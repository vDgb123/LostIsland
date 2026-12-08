import { CROPS } from '../data/farmingData.js';

export class FarmingSystem {
  constructor() {
    this.plots = new Map(); // key "tx,ty" -> plot state
    this.totalHarvested = 0;
  }

  _key(tx, ty) {
    return `${tx},${ty}`;
  }

  getPlot(tx, ty) {
    return this.plots.get(this._key(tx, ty)) || null;
  }

  tillTile(tx, ty, world, isRaining) {
    if (this.getPlot(tx, ty)) return false;
    if (!world.isTillableTile(tx, ty)) return false;
    this.plots.set(this._key(tx, ty), {
      tx,
      ty,
      watered: !!isRaining,
      fertilized: false,
      cropId: null,
      growth: 0, // 0 .. daysToGrow
      stage: 0   // 0..3
    });
    return true;
  }

  plantSeed(tx, ty, cropId) {
    const plot = this.getPlot(tx, ty);
    if (!plot || plot.cropId || !CROPS[cropId]) return false;
    plot.cropId = cropId;
    plot.growth = 0;
    plot.stage = 0;
    return true;
  }

  waterPlot(tx, ty) {
    const plot = this.getPlot(tx, ty);
    if (!plot) return false;
    plot.watered = true;
    return true;
  }

  waterAllPlots() {
    for (const plot of this.plots.values()) {
      plot.watered = true;
    }
  }

  fertilizePlot(tx, ty) {
    const plot = this.getPlot(tx, ty);
    if (!plot || plot.fertilized) return false;
    plot.fertilized = true;
    return true;
  }

  isRipe(plot) {
    if (!plot || !plot.cropId) return false;
    const def = CROPS[plot.cropId];
    return plot.stage >= 3 || plot.growth >= def.daysToGrow;
  }

  harvestPlot(tx, ty) {
    const plot = this.getPlot(tx, ty);
    if (!plot || !this.isRipe(plot)) return null;
    const def = CROPS[plot.cropId];
    const qty = def.yieldMin + Math.floor(Math.random() * (def.yieldMax - def.yieldMin + 1));
    const goldChance = plot.fertilized ? 0.45 : 0.12;
    const quality = Math.random() < goldChance ? 'gold' : 'normal';
    const seedBonus = Math.random() < 0.4 ? 1 : 0;

    if (def.regrowDays > 0) {
      plot.growth = Math.max(0, def.daysToGrow - def.regrowDays);
      plot.stage = 2;
    } else {
      plot.cropId = null;
      plot.growth = 0;
      plot.stage = 0;
      plot.fertilized = false;
    }

    this.totalHarvested += qty;
    return {
      cropId: def.id,
      harvestId: def.harvestId,
      seedId: def.seedId,
      qty,
      quality,
      seedBonus
    };
  }

  raidCropAt(tx, ty) {
    const plot = this.getPlot(tx, ty);
    if (!plot || !plot.cropId) return false;
    plot.cropId = null;
    plot.growth = 0;
    plot.stage = 0;
    return true;
  }

  findUnprotectedCrop(world) {
    for (const plot of this.plots.values()) {
      if (!plot.cropId) continue;
      if (world.isProtectedByScarecrow(plot.tx, plot.ty)) continue;
      const fenced =
        world.hasFenceAt(plot.tx - 1, plot.ty) ||
        world.hasFenceAt(plot.tx + 1, plot.ty) ||
        world.hasFenceAt(plot.tx, plot.ty - 1) ||
        world.hasFenceAt(plot.tx, plot.ty + 1);
      if (!fenced) return plot;
    }
    return null;
  }

  update(dt, isRaining) {
    if (isRaining) this.waterAllPlots();
    // Real-time gentle growth while watered so players see tangible progress even within a day!
    const growthPerSec = 1 / 170;
    for (const plot of this.plots.values()) {
      if (!plot.cropId || !plot.watered) continue;
      const def = CROPS[plot.cropId];
      if (plot.growth < def.daysToGrow) {
        const mult = plot.fertilized ? 1.5 : 1.0;
        plot.growth = Math.min(def.daysToGrow, plot.growth + dt * growthPerSec * mult);
        plot.stage = this._calcStage(plot.growth, def.daysToGrow);
      }
    }
  }

  onNewDay(isRaining) {
    for (const plot of this.plots.values()) {
      if (plot.cropId && plot.watered) {
        const def = CROPS[plot.cropId];
        const step = plot.fertilized ? 1.5 : 1.0;
        plot.growth = Math.min(def.daysToGrow, plot.growth + step);
        plot.stage = this._calcStage(plot.growth, def.daysToGrow);
      }
      plot.watered = !!isRaining;
    }
  }

  _calcStage(growth, daysToGrow) {
    const ratio = growth / daysToGrow;
    if (ratio >= 1) return 3;
    if (ratio >= 0.62) return 2;
    if (ratio >= 0.25) return 1;
    return 0;
  }

  renderPlots(ctx, assets, startX, startY, endX, endY) {
    for (const plot of this.plots.values()) {
      if (plot.tx < startX || plot.tx > endX || plot.ty < startY || plot.ty > endY) continue;
      const dx = plot.tx * 16;
      const dy = plot.ty * 16;
      if (plot.watered) {
        assets.drawTile(ctx, plot.fertilized ? 15 : 14, 1, dx, dy, 16);
      } else if (plot.fertilized) {
        assets.drawTile(ctx, 0, 2, dx, dy, 16);
      } else {
        assets.drawTile(ctx, 13, 1, dx, dy, 16);
      }
    }
  }

  collectCropRenderables(list, assets, minX, maxX, minY, maxY, animTime) {
    for (const plot of this.plots.values()) {
      if (!plot.cropId) continue;
      const px = plot.tx * 16;
      const py = plot.ty * 16;
      if (px < minX || px > maxX || py < minY || py > maxY) continue;
      const def = CROPS[plot.cropId];
      const img = assets.get(def.sheet);
      if (!img) continue;
      const col = def.stageCols[Math.min(3, plot.stage)];
      const ripe = this.isRipe(plot);

      list.push({
        sortY: py + 11,
        draw: (ctx) => {
          const sway = plot.stage >= 2 ? Math.sin(animTime * 2.5 + plot.tx * 0.9) * 0.6 : 0;
          ctx.drawImage(img, col * 16, def.row * 16, 16, 16, Math.round(px + sway), py - 2, 16, 16);
          if (ripe) {
            // Subtle warm golden sparkle on ripe crops
            const pulse = Math.sin(animTime * 4.2 + plot.tx + plot.ty);
            if (pulse > 0.35) {
              ctx.fillStyle = '#fff394';
              ctx.fillRect(px + 11, py - 1, 2, 2);
              ctx.fillStyle = '#ffd038';
              ctx.fillRect(px + 12, py - 2, 1, 1);
            }
          }
        }
      });
    }
  }

  serialize() {
    return {
      plots: Array.from(this.plots.values()),
      totalHarvested: this.totalHarvested
    };
  }

  deserialize(data) {
    this.plots.clear();
    if (!data) return;
    this.totalHarvested = data.totalHarvested ?? 0;
    if (Array.isArray(data.plots)) {
      for (const p of data.plots) {
        this.plots.set(this._key(p.tx, p.ty), p);
      }
    }
  }
}
