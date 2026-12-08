import { TILE, MAP_W, MAP_H, TILE_SIZE, BIOME_LABELS, generateIslandWorld } from './mapGen.js';

export class WorldState {
  constructor() {
    const gen = generateIslandWorld();
    this.width = gen.width;
    this.height = gen.height;
    this.tiles = gen.tiles;
    this.variants = gen.variants;
    this.biomes = gen.biomes;
    this.props = gen.props;
    this.spawn = gen.spawn;
    this.raftSite = gen.raftSite;
    this.raftStage = 0; // 0..4
    this.buildings = [];
    this.nextBuildingId = 1;
    this.animTime = 0;
  }

  getTile(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.width || ty >= this.height) return TILE.DEEP_OCEAN;
    return this.tiles[ty * this.width + tx];
  }

  getBiomeLabel(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.width || ty >= this.height) return BIOME_LABELS.ocean;
    const key = this.biomes[ty * this.width + tx] || 'ocean';
    return BIOME_LABELS[key] || BIOME_LABELS.ocean;
  }

  isWaterTile(tx, ty) {
    const t = this.getTile(tx, ty);
    return t === TILE.DEEP_OCEAN || t === TILE.SHALLOW_WATER || t === TILE.REEF_WATER || t === TILE.FRESHWATER || t === TILE.WATERFALL;
  }

  isFreshwaterTile(tx, ty) {
    const t = this.getTile(tx, ty);
    return t === TILE.FRESHWATER || t === TILE.WATERFALL;
  }

  isTillableTile(tx, ty) {
    const t = this.getTile(tx, ty);
    if (t !== TILE.FERTILE && t !== TILE.MEADOW) return false;
    if (this.getPropAt(tx, ty)) return false;
    if (this.getBuildingAt(tx, ty)) return false;
    return true;
  }

  getFishingZoneAt(tx, ty) {
    const t = this.getTile(tx, ty);
    if (t === TILE.FRESHWATER || t === TILE.WATERFALL) return 'freshwater';
    if (t === TILE.DEEP_OCEAN || t === TILE.REEF_WATER) return 'deep';
    if (t === TILE.SHALLOW_WATER) return 'shallow';
    return null;
  }

  getSurfaceType(tx, ty) {
    const t = this.getTile(tx, ty);
    if (t === TILE.SAND || t === TILE.WET_SAND) return 'sand';
    if (t === TILE.DOCK) return 'wood';
    if (t === TILE.HIGHLAND || t === TILE.TIDEPOOL || t === TILE.CAVE_FLOOR) return 'stone';
    return 'grass';
  }

  isSolidAtPixel(px, py) {
    const tx = Math.floor(px / TILE_SIZE);
    const ty = Math.floor(py / TILE_SIZE);
    const t = this.getTile(tx, ty);
    if (t === TILE.DEEP_OCEAN || t === TILE.SHALLOW_WATER || t === TILE.REEF_WATER ||
        t === TILE.FRESHWATER || t === TILE.CLIFF_TOP || t === TILE.CLIFF_WALL || t === TILE.WATERFALL) {
      return true;
    }
    for (const p of this.props) {
      if (!p.solid) continue;
      const w = p.w || 1;
      const h = p.h || 1;
      if (tx >= p.tx && tx < p.tx + w && ty >= p.ty && ty < p.ty + h) {
        // Smaller forgiving trunk hitbox for trees so movement feels buttery smooth
        if (p.kind === 'palm' || p.kind === 'banana_tree' || p.kind === 'hardwood' || p.kind === 'bamboo') {
          const cx = p.tx * 16 + 8;
          const cy = p.ty * 16 + 10;
          if (Math.hypot(px - cx, py - cy) < 6) return true;
          continue;
        }
        return true;
      }
    }
    for (const b of this.buildings) {
      if (!b.solid) continue;
      const w = b.w || 1;
      const h = b.h || 1;
      if (tx >= b.tx && tx < b.tx + w && ty >= b.ty && ty < b.ty + h) return true;
    }
    return false;
  }

  getPropAt(tx, ty) {
    return this.props.find(p => {
      const w = p.w || 1;
      const h = p.h || 1;
      return tx >= p.tx && tx < p.tx + w && ty >= p.ty && ty < p.ty + h;
    }) || null;
  }

  getBuildingAt(tx, ty) {
    return this.buildings.find(b => {
      const w = b.w || 1;
      const h = b.h || 1;
      return tx >= b.tx && tx < b.tx + w && ty >= b.ty && ty < b.ty + h;
    }) || null;
  }

  findNearbyBuilding(px, py, kind, maxDist = 42) {
    let best = null;
    let bestD = maxDist;
    for (const b of this.buildings) {
      if (kind && b.kind !== kind) continue;
      const cx = (b.tx + (b.w || 1) * 0.5) * 16;
      const cy = (b.ty + (b.h || 1) * 0.5) * 16;
      const d = Math.hypot(px - cx, py - cy);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    return best;
  }

  canPlaceBuilding(kind, tx, ty, farmingSystem) {
    const big = kind === 'tent' || kind === 'hut' || kind === 'workbench' || kind === 'drying_rack';
    const w = big ? 2 : 1;
    const h = big ? 2 : 1;
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        const x = tx + dx;
        const y = ty + dy;
        const t = this.getTile(x, y);
        if (t <= TILE.FRESHWATER || t === TILE.CLIFF_TOP || t === TILE.CLIFF_WALL || t === TILE.WATERFALL) return false;
        if (this.getPropAt(x, y) || this.getBuildingAt(x, y)) return false;
        if (farmingSystem && farmingSystem.getPlot(x, y)) return false;
        if (x >= this.raftSite.tx - 1 && x <= this.raftSite.tx + 2 && y >= this.raftSite.ty - 1 && y <= this.raftSite.ty + 1) return false;
      }
    }
    return true;
  }

  placeBuilding(kind, tx, ty) {
    const big = kind === 'tent' || kind === 'hut' || kind === 'workbench' || kind === 'drying_rack';
    const building = {
      id: this.nextBuildingId++,
      kind,
      tx,
      ty,
      w: big ? 2 : 1,
      h: big ? 2 : 1,
      solid: kind !== 'chair',
      lit: kind === 'campfire' || kind === 'lantern',
      waterLevel: kind === 'rain_catcher' ? 0 : 0,
      maxWater: kind === 'rain_catcher' ? 12 : 0,
      chestSlots: kind === 'chest' ? Array.from({ length: 18 }, () => null) : null,
      dryingFish: 0
    };
    this.buildings.push(building);
    return building;
  }

  hasFenceAt(tx, ty) {
    const b = this.getBuildingAt(tx, ty);
    return b && b.kind === 'fence';
  }

  isProtectedByScarecrow(tx, ty) {
    return this.buildings.some(b => b.kind === 'scarecrow' && Math.hypot(b.tx - tx, b.ty - ty) <= 5.5);
  }

  onNewDay(isRaining) {
    for (const p of this.props) {
      if ((p.kind === 'palm' || p.kind === 'banana_tree' || p.kind === 'berry_bush') && !p.hasFruit) {
        p.regrowDays = (p.regrowDays || 0) + 1;
        if (p.regrowDays >= 2) {
          p.hasFruit = true;
          p.regrowDays = 0;
        }
      }
    }
    for (const b of this.buildings) {
      if (b.kind === 'rain_catcher' && isRaining) {
        b.waterLevel = b.maxWater;
      }
    }
  }

  update(dt, isRaining, particles) {
    this.animTime += dt;
    for (const p of this.props) {
      if (p.shakeTimer > 0) p.shakeTimer = Math.max(0, p.shakeTimer - dt);
    }
    for (const b of this.buildings) {
      if (b.kind === 'rain_catcher' && isRaining && b.waterLevel < b.maxWater) {
        b.waterLevel = Math.min(b.maxWater, b.waterLevel + dt * 0.6);
      }
      if (b.kind === 'campfire' && b.lit && Math.random() < dt * 7) {
        particles.addEmber(b.tx * 16 + 8, b.ty * 16 + 6);
      }
    }
  }

  getLightSources(player) {
    const lights = [];
    for (const b of this.buildings) {
      if (b.kind === 'campfire' && b.lit) {
        lights.push({ x: b.tx * 16 + 8, y: b.ty * 16 + 8, r: 88, color: 'rgba(255, 168, 68, 0.95)', flicker: true });
      } else if (b.kind === 'lantern' && b.lit) {
        lights.push({ x: b.tx * 16 + 8, y: b.ty * 16 + 6, r: 72, color: 'rgba(255, 206, 98, 0.9)', flicker: true });
      }
    }
    if (this.raftStage >= 4) {
      lights.push({ x: this.raftSite.tx * 16 + 24, y: this.raftSite.ty * 16 + 8, r: 58, color: 'rgba(255, 210, 100, 0.85)', flicker: true });
    }
    // Warm glow inside sheltered alcove
    lights.push({ x: 29.5 * 16, y: 18 * 16, r: 42, color: 'rgba(255, 175, 95, 0.5)', flicker: false });

    const held = player.getHeldItem();
    if (held && held.id === 'torch_hand') {
      lights.push({ x: player.x, y: player.y - 6, r: 76, color: 'rgba(255, 185, 80, 0.92)', flicker: true });
    }
    return lights;
  }

  renderTiles(ctx, assets, camX, camY, viewW, viewH, farmingSystem) {
    const startX = Math.max(0, Math.floor(camX / 16) - 1);
    const startY = Math.max(0, Math.floor(camY / 16) - 1);
    const endX = Math.min(this.width - 1, Math.ceil((camX + viewW) / 16) + 1);
    const endY = Math.min(this.height - 1, Math.ceil((camY + viewH) / 16) + 1);
    const waterFrame = Math.floor(this.animTime * 2.4) % 3;

    for (let ty = startY; ty <= endY; ty++) {
      for (let tx = startX; tx <= endX; tx++) {
        const t = this.tiles[ty * this.width + tx];
        const v = this.variants[ty * this.width + tx];
        const dx = tx * 16;
        const dy = ty * 16;

        let col = 0;
        let row = 0;
        switch (t) {
          case TILE.DEEP_OCEAN: col = waterFrame; row = 0; break;
          case TILE.SHALLOW_WATER: col = 3 + waterFrame; row = 0; break;
          case TILE.REEF_WATER: col = 6 + waterFrame; row = 0; break;
          case TILE.FRESHWATER: col = 9 + waterFrame; row = 0; break;
          case TILE.WET_SAND: col = 12; row = 0; break;
          case TILE.SAND: col = v < 72 ? 13 : (v < 90 ? 14 : 15); row = 0; break;
          case TILE.MEADOW: col = v < 74 ? 0 : (v < 90 ? 1 : 2); row = 1; break;
          case TILE.FERTILE: col = 3; row = 1; break;
          case TILE.JUNGLE: col = v < 65 ? 4 : 5; row = 1; break;
          case TILE.HIGHLAND: col = 6; row = 1; break;
          case TILE.CLIFF_TOP: col = 7; row = 1; break;
          case TILE.CLIFF_WALL: col = 8; row = 1; break;
          case TILE.CAVE_FLOOR: col = 9; row = 1; break;
          case TILE.DIRT_PATH: col = 10; row = 1; break;
          case TILE.DOCK: col = 11; row = 1; break;
          case TILE.TIDEPOOL: col = 6; row = 2; break;
          case TILE.WATERFALL: col = 7 + waterFrame; row = 2; break;
        }
        assets.drawTile(ctx, col, row, dx, dy, 16);

        // Gentle animated shore surf foam where shallow water meets sand
        if (t === TILE.WET_SAND) {
          const wave = Math.sin(this.animTime * 2.6 + tx * 0.7) * 0.5 + 0.5;
          if (this.getTile(tx, ty + 1) === TILE.SHALLOW_WATER) {
            ctx.fillStyle = `rgba(232, 252, 255, ${(0.28 + wave * 0.35).toFixed(2)})`;
            ctx.fillRect(dx, dy + 13 - Math.round(wave * 2), 16, 2);
          }
          if (this.getTile(tx, ty - 1) === TILE.SHALLOW_WATER) {
            ctx.fillStyle = `rgba(232, 252, 255, ${(0.25 + wave * 0.3).toFixed(2)})`;
            ctx.fillRect(dx, dy + Math.round(wave * 2), 16, 2);
          }
        }
      }
    }

    // Draw tilled farmland plots on top of base ground
    if (farmingSystem) {
      farmingSystem.renderPlots(ctx, assets, startX, startY, endX, endY);
    }
  }

  collectRenderables(list, assets, camX, camY, viewW, viewH, farmingSystem, weatherWind = 1) {
    const minX = camX - 48;
    const maxX = camX + viewW + 48;
    const minY = camY - 64;
    const maxY = camY + viewH + 48;
    const propsSheet = assets.get('props');

    // Raft Site on Southeast Beach
    const rx = this.raftSite.tx * 16;
    const ry = this.raftSite.ty * 16;
    if (rx >= minX && rx <= maxX && ry >= minY && ry <= maxY) {
      const stageIdx = Math.min(4, this.raftStage);
      list.push({
        sortY: ry + 20,
        draw: (ctx) => {
          ctx.fillStyle = 'rgba(28, 18, 12, 0.24)';
          ctx.beginPath();
          ctx.ellipse(rx + 16, ry + 18, 22, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(propsSheet, stageIdx * 48, 112, 48, 32, rx - 8, ry - 6, 48, 32);
        }
      });
    }

    // Natural World Props
    for (const p of this.props) {
      const px = p.tx * 16;
      const py = p.ty * 16;
      if (px < minX || px > maxX || py < minY || py > maxY) continue;

      const shakeOff = p.shakeTimer > 0 ? Math.sin(p.shakeTimer * 48) * 2.2 : 0;
      const windSway = Math.sin(this.animTime * 1.9 + p.tx * 0.6 + p.ty * 0.4) * 1.1 * weatherWind;

      if (p.kind === 'palm' || p.kind === 'banana_tree' || p.kind === 'hardwood' || p.kind === 'bamboo') {
        const spriteCol =
          p.kind === 'palm' ? (p.hasFruit ? 0 : 1) :
          p.kind === 'banana_tree' ? (p.hasFruit ? 2 : 3) :
          p.kind === 'hardwood' ? 4 : 5;
        list.push({
          sortY: py + 13,
          draw: (ctx) => {
            // Soft oval shadow under tree
            ctx.fillStyle = 'rgba(22, 16, 10, 0.26)';
            ctx.beginPath();
            ctx.ellipse(px + 8, py + 13, 10, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            // Trunk base steady, crown gently sways with tropical breeze
            ctx.drawImage(propsSheet, spriteCol * 32, 24, 32, 24, Math.round(px - 8 + shakeOff * 0.5), py - 9, 32, 24);
            ctx.drawImage(propsSheet, spriteCol * 32, 0, 32, 26, Math.round(px - 8 + shakeOff + windSway), py - 33, 32, 26);
          }
        });
      } else if (p.kind === 'shipwreck') {
        list.push({
          sortY: py + 24,
          draw: (ctx) => {
            ctx.fillStyle = 'rgba(22, 16, 10, 0.28)';
            ctx.beginPath();
            ctx.ellipse(px + 32, py + 25, 29, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(propsSheet, 160, 80, 64, 32, px, py - 4, 64, 32);
          }
        });
      } else if (p.kind === 'piling') {
        list.push({
          sortY: py + 14,
          draw: (ctx) => {
            ctx.fillStyle = 'rgba(22, 16, 10, 0.22)';
            ctx.beginPath();
            ctx.ellipse(px + 8, py + 14, 6, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(propsSheet, 224, 80, 32, 32, px - 8, py - 14, 32, 32);
          }
        });
      } else {
        // 16x16 props
        let sx = 0;
        let sy = 48;
        switch (p.kind) {
          case 'berry_bush': sx = (p.hasFruit ? 0 : 1) * 16; sy = 48; break;
          case 'wild_aloe': sx = 2 * 16; sy = 48; break;
          case 'mushroom': sx = 3 * 16; sy = 48; break;
          case 'stone_boulder': sx = 4 * 16; sy = 48; break;
          case 'iron_vein': sx = 5 * 16; sy = 48; break;
          case 'clay_deposit': sx = 6 * 16; sy = 48; break;
          case 'driftwood': sx = 7 * 16; sy = 48; break;
          case 'seashell': sx = 8 * 16; sy = 48; break;
          case 'dig_spot': sx = (p.digVariant === 'bubble' ? 10 : 9) * 16; sy = 48; break;
          case 'bottle': sx = 11 * 16; sy = 48; break;
          case 'flint_rock': sx = 12 * 16; sy = 48; break;
          case 'oyster_pool': sx = 13 * 16; sy = 48; break;
          case 'ancient_chest': sx = (p.opened ? 8 : 7) * 16; sy = 64; break;
          case 'signpost': sx = 14 * 16; sy = 64; break;
          case 'stump': sx = 15 * 16; sy = 64; break;
        }
        const isGroundFlat = p.kind === 'dig_spot' || p.kind === 'seashell' || p.kind === 'oyster_pool';
        list.push({
          sortY: isGroundFlat ? py + 2 : py + 12,
          draw: (ctx) => {
            if (!isGroundFlat) {
              ctx.fillStyle = 'rgba(22, 16, 10, 0.22)';
              ctx.beginPath();
              ctx.ellipse(px + 8, py + 13, 6, 3, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            const bob = p.kind === 'bottle' ? Math.sin(this.animTime * 3 + p.tx) * 1 : 0;
            ctx.drawImage(propsSheet, sx, sy, 16, 16, Math.round(px + shakeOff), Math.round(py + bob), 16, 16);
            // Subtle glint on unread bottle or oyster pearl
            if ((p.kind === 'bottle' || p.kind === 'oyster_pool') && Math.sin(this.animTime * 5 + p.tx) > 0.72) {
              ctx.fillStyle = '#fff9d6';
              ctx.fillRect(px + 7, py + 5, 2, 2);
            }
          }
        });
      }
    }

    // Placed Player Buildings
    for (const b of this.buildings) {
      const bx = b.tx * 16;
      const by = b.ty * 16;
      if (bx < minX || bx > maxX || by < minY || by > maxY) continue;

      list.push({
        sortY: by + (b.h || 1) * 16 - 3,
        draw: (ctx) => {
          const shadowW = (b.w || 1) * 7;
          ctx.fillStyle = 'rgba(22, 16, 10, 0.24)';
          ctx.beginPath();
          ctx.ellipse(bx + (b.w || 1) * 8, by + (b.h || 1) * 16 - 3, shadowW, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          if (b.kind === 'campfire') {
            const f = b.lit ? (1 + (Math.floor(this.animTime * 7) % 3)) : 0;
            ctx.drawImage(propsSheet, f * 16, 64, 16, 16, bx, by, 16, 16);
          } else if (b.kind === 'chest') {
            ctx.drawImage(propsSheet, 5 * 16, 64, 16, 16, bx, by, 16, 16);
          } else if (b.kind === 'lantern') {
            ctx.drawImage(propsSheet, (b.lit ? 10 : 9) * 16, 64, 16, 16, bx, by - 2, 16, 16);
          } else if (b.kind === 'chair') {
            ctx.drawImage(propsSheet, 11 * 16, 64, 16, 16, bx, by, 16, 16);
          } else if (b.kind === 'rain_catcher') {
            const full = b.waterLevel >= 2;
            ctx.drawImage(propsSheet, (full ? 13 : 12) * 16, 64, 16, 16, bx, by, 16, 16);
          } else if (b.kind === 'fence') {
            const vert = this.hasFenceAt(b.tx, b.ty - 1) || this.hasFenceAt(b.tx, b.ty + 1);
            ctx.drawImage(propsSheet, (vert ? 15 : 14) * 16, 48, 16, 16, bx, by, 16, 16);
          } else if (b.kind === 'scarecrow') {
            ctx.drawImage(propsSheet, 192, 0, 32, 48, bx - 8, by - 32, 32, 48);
          } else if (b.kind === 'well') {
            ctx.drawImage(propsSheet, 224, 0, 32, 48, bx - 8, by - 30, 32, 48);
          } else if (b.kind === 'tent') {
            ctx.drawImage(propsSheet, 0, 80, 32, 32, bx, by, 32, 32);
          } else if (b.kind === 'hut') {
            ctx.drawImage(propsSheet, 32, 80, 32, 32, bx, by, 32, 32);
          } else if (b.kind === 'workbench') {
            ctx.drawImage(propsSheet, 64, 80, 32, 32, bx, by, 32, 32);
          } else if (b.kind === 'drying_rack') {
            const sx = b.dryingFish > 0 ? 128 : 96;
            ctx.drawImage(propsSheet, sx, 80, 32, 32, bx, by, 32, 32);
          }
        }
      });
    }

    // Crops Y-sorted
    if (farmingSystem) {
      farmingSystem.collectCropRenderables(list, assets, minX, maxX, minY, maxY, this.animTime);
    }
  }

  serialize() {
    return {
      raftStage: this.raftStage,
      props: this.props,
      buildings: this.buildings,
      nextBuildingId: this.nextBuildingId
    };
  }

  deserialize(data) {
    if (!data) return;
    this.raftStage = data.raftStage ?? 0;
    if (Array.isArray(data.props)) this.props = data.props;
    if (Array.isArray(data.buildings)) this.buildings = data.buildings;
    this.nextBuildingId = data.nextBuildingId ?? (this.buildings.length + 1);
  }
}
