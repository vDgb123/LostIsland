import { FISH_SPECIES, FISHING_JUNK_TREASURE } from '../data/fishingData.js';
import { ITEMS } from '../data/items.js';

export class FishingSystem {
  constructor() {
    this.state = 'idle'; // 'idle' | 'charging' | 'waiting' | 'bite' | 'minigame'
    this.chargePower = 0;
    this.chargeDir = 1;
    this.bobber = { x: 0, y: 0, zone: 'shallow', castDist: 0 };
    this.waitTimer = 0;
    this.biteWindow = 0;
    this.rippleTimer = 0;

    // Interactive minigame state
    this.currentFish = null;
    this.currentTrash = null;
    this.barPos = 0.35; // 0..1 catch zone bottom
    this.barVel = 0;
    this.barSize = 0.28;
    this.fishPos = 0.5; // 0..1
    this.fishTarget = 0.5;
    this.fishMoveTimer = 0;
    this.progress = 0.25; // 0..1
    this.holding = false;

    // Island Fish Journal records
    this.journal = {}; // fishId -> { count, maxCm, firstDay }
  }

  isActive() {
    return this.state !== 'idle';
  }

  startCharge() {
    if (this.state !== 'idle') return false;
    this.state = 'charging';
    this.chargePower = 0.1;
    this.chargeDir = 1;
    return true;
  }

  releaseCast(player, world, inventory, audio, particles) {
    if (this.state !== 'charging') return false;
    const rod = ITEMS[player.getHeldItem()?.id];
    const castTiles = 1.6 + this.chargePower * (3.0 + (rod?.castBonus || 0));
    const dir = player.getFacingVector();

    let landX = player.x + dir.x * castTiles * 16;
    let landY = player.y - 4 + dir.y * castTiles * 16;
    let zone = world.getFishingZoneAt(Math.floor(landX / 16), Math.floor(landY / 16));

    // Gently step along facing ray if landing slightly short/long of shoreline
    if (!zone) {
      for (let d = castTiles; d >= 1.0; d -= 0.4) {
        const tx = Math.floor((player.x + dir.x * d * 16) / 16);
        const ty = Math.floor((player.y - 4 + dir.y * d * 16) / 16);
        const z = world.getFishingZoneAt(tx, ty);
        if (z) {
          landX = tx * 16 + 8;
          landY = ty * 16 + 8;
          zone = z;
          break;
        }
      }
    }

    if (!zone) {
      this.state = 'idle';
      particles.addFloatText(player.x, player.y - 16, 'Hãy hướng cần ra mặt nước!', '#ffd88a');
      return false;
    }

    this.bobber = { x: landX, y: landY, zone, castDist: this.chargePower };
    const bait = inventory.getActiveBait();
    const speedFactor = bait ? bait.baitPower : 1.0;
    this.waitTimer = (2.2 + Math.random() * 3.0) / speedFactor;
    this.rippleTimer = 0.4;
    this.state = 'waiting';
    audio.playCast();
    setTimeout(() => {
      audio.playSplash();
      particles.addRipple(landX, landY, 10);
    }, 110);
    return true;
  }

  triggerHook(player, inventory, weatherTime, story, audio, particles) {
    if (this.state === 'waiting') {
      this.cancel();
      particles.addFloatText(player.x, player.y - 16, 'Giật sớm quá...', '#f0c987');
      return;
    }
    if (this.state !== 'bite') return;

    const bait = inventory.getActiveBait();
    if (bait) inventory.removeItem(bait.id, 1);

    const rod = ITEMS[player.getHeldItem()?.id];
    const rollTrash = Math.random() < (bait ? 0.08 : 0.16);
    if (rollTrash) {
      const trash = this._rollTreasure(story);
      this.state = 'idle';
      inventory.addItem(trash.itemId, 1);
      audio.playSuccess();
      const itemName = ITEMS[trash.itemId]?.name || 'Vật lạ';
      particles.addFloatText(this.bobber.x, this.bobber.y - 8, `+1 ${itemName}!`, '#9ef0e8');
      return { type: 'trash', itemId: trash.itemId };
    }

    const fish = this._rollFish(this.bobber.zone, weatherTime, this.bobber.castDist, bait);
    this.currentFish = fish;
    this.barSize = rod?.barSize || 0.26;
    this.barPos = 0.35;
    this.barVel = 0;
    this.fishPos = 0.45;
    this.fishTarget = 0.55;
    this.fishMoveTimer = 0.5;
    this.progress = 0.28;
    this.holding = false;
    this.state = 'minigame';
    audio.playSplash();
    particles.addRipple(this.bobber.x, this.bobber.y, 12);
    return { type: 'hooked', fish };
  }

  cancel() {
    this.state = 'idle';
    this.currentFish = null;
    this.holding = false;
  }

  update(dt, holdingButton, player, inventory, weatherTime, story, audio, particles, onCaught) {
    if (this.state === 'idle') return;

    if (this.state === 'charging') {
      this.chargePower += this.chargeDir * dt * 1.15;
      if (this.chargePower >= 1) {
        this.chargePower = 1;
        this.chargeDir = -1;
      } else if (this.chargePower <= 0.08) {
        this.chargePower = 0.08;
        this.chargeDir = 1;
      }
      return;
    }

    if (this.state === 'waiting') {
      this.waitTimer -= dt;
      this.rippleTimer -= dt;
      if (this.rippleTimer <= 0) {
        this.rippleTimer = 0.9 + Math.random() * 0.7;
        particles.addRipple(this.bobber.x, this.bobber.y, 6);
      }
      if (this.waitTimer <= 0) {
        this.state = 'bite';
        this.biteWindow = 1.65;
        audio.playBite();
        particles.addRipple(this.bobber.x, this.bobber.y, 11);
        particles.burst(this.bobber.x, this.bobber.y, ['#d4faff', '#7be3ed'], 6, { speed: 24, upBias: 24 });
      }
      return;
    }

    if (this.state === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) {
        this.cancel();
        particles.addFloatText(this.bobber.x, this.bobber.y - 8, 'Cá chạy mất rồi!', '#f2a472');
      }
      return;
    }

    if (this.state === 'minigame' && this.currentFish) {
      this.holding = holdingButton;
      const accel = holdingButton ? 2.6 : -2.2;
      this.barVel = this.barVel * Math.pow(0.18, dt) + accel * dt;
      this.barVel = Math.max(-0.95, Math.min(0.95, this.barVel));
      this.barPos += this.barVel * dt;
      if (this.barPos < 0) {
        this.barPos = 0;
        this.barVel *= -0.25;
      } else if (this.barPos + this.barSize > 1) {
        this.barPos = 1 - this.barSize;
        this.barVel *= -0.25;
      }

      // Fish AI movement based on behavior pattern & difficulty
      const f = this.currentFish;
      this.fishMoveTimer -= dt;
      if (this.fishMoveTimer <= 0) {
        if (f.behavior === 'smooth' || f.behavior === 'steady') {
          this.fishTarget = Math.max(0.06, Math.min(0.94, this.fishPos + (Math.random() - 0.5) * 0.45));
          this.fishMoveTimer = 0.75 + Math.random() * 0.75;
        } else if (f.behavior === 'playful') {
          this.fishTarget = 0.1 + Math.random() * 0.8;
          this.fishMoveTimer = 0.5 + Math.random() * 0.55;
        } else if (f.behavior === 'heavy') {
          this.fishTarget = Math.random() < 0.65 ? (0.08 + Math.random() * 0.35) : (0.55 + Math.random() * 0.38);
          this.fishMoveTimer = 0.65 + Math.random() * 0.7;
        } else {
          // 'dart' & 'wild' — sudden energetic leaps!
          this.fishTarget = 0.06 + Math.random() * 0.88;
          this.fishMoveTimer = 0.32 + Math.random() * (0.55 - f.difficulty * 0.2);
        }
      }
      const speed = 0.55 + f.difficulty * 1.15;
      const diff = this.fishTarget - this.fishPos;
      this.fishPos += Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);

      const inZone = this.fishPos >= this.barPos - 0.03 && this.fishPos <= this.barPos + this.barSize + 0.03;
      if (inZone) {
        this.progress += dt * 0.31;
      } else {
        this.progress -= dt * (0.14 + f.difficulty * 0.10);
      }

      if (Math.random() < dt * 4) particles.addRipple(this.bobber.x, this.bobber.y, 8);

      if (this.progress >= 1) {
        const caught = this.currentFish;
        const sizeBias = 0.4 + this.bobber.castDist * 0.6;
        const cm = Math.round(caught.minCm + (caught.maxCm - caught.minCm) * Math.min(1, Math.random() * sizeBias + 0.18));
        const rec = this.journal[caught.id] || { count: 0, maxCm: 0, firstDay: weatherTime.day };
        const isNewSpecies = rec.count === 0;
        const isNewRecord = cm > rec.maxCm;
        rec.count += 1;
        if (cm > rec.maxCm) rec.maxCm = cm;
        this.journal[caught.id] = rec;

        const quality = cm >= caught.minCm + (caught.maxCm - caught.minCm) * 0.78 ? 'gold' : 'normal';
        inventory.addItem(`fish_${caught.id}`, 1, quality);
        audio.playSuccess();
        particles.burst(this.bobber.x, this.bobber.y, ['#d4faff', '#ffe066', '#66d9e8'], 12, { speed: 42, upBias: 32 });
        particles.addFloatText(player.x, player.y - 18, `${caught.name} (${cm}cm)${quality === 'gold' ? ' ★' : ''}`, '#ffe878');
        this.cancel();
        if (onCaught) onCaught({ fish: caught, cm, quality, isNewSpecies, isNewRecord });
      } else if (this.progress <= 0) {
        this.cancel();
        particles.addFloatText(player.x, player.y - 16, 'Dây tuột mất cá rồi!', '#f29472');
      }
    }
  }

  _rollFish(zone, weatherTime, castDist, bait) {
    const tod = weatherTime.getTimeOfDay();
    const weather = weatherTime.weather;
    const candidates = FISH_SPECIES.filter(f => {
      if (!f.zones.includes(zone)) return false;
      if (!f.times.includes(tod)) return false;
      if (!f.weather.includes('any') && !f.weather.includes(weather)) return false;
      return true;
    });
    const pool = candidates.length > 0 ? candidates : FISH_SPECIES.filter(f => f.zones.includes(zone));

    const rareBoost = (bait?.rareBonus || 0) + castDist * 0.18;
    const weights = pool.map(f => {
      if (f.rarity === 'common') return 55;
      if (f.rarity === 'uncommon') return 28 + rareBoost * 35;
      return 11 + rareBoost * 55;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[0];
  }

  _rollTreasure(story) {
    const hasUnread = story && story.getUnreadCount() > 0;
    const pool = FISHING_JUNK_TREASURE.filter(t => !t.onlyIfUnreadLetters || hasUnread);
    const total = pool.reduce((a, b) => a + b.weight, 0);
    let r = Math.random() * total;
    for (const item of pool) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return pool[0];
  }

  getDiscoveredCount() {
    return Object.keys(this.journal).length;
  }

  renderWorldLine(ctx, player, assets, timeSec) {
    if (this.state === 'idle') return;
    if (this.state === 'charging') {
      // Cast power bar above player
      const bx = Math.round(player.x - 10);
      const by = Math.round(player.y - 24);
      ctx.fillStyle = '#2b1a14';
      ctx.fillRect(bx - 1, by - 1, 22, 5);
      ctx.fillStyle = '#5c3b22';
      ctx.fillRect(bx, by, 20, 3);
      ctx.fillStyle = this.chargePower > 0.72 ? '#f5b83d' : '#73c754';
      ctx.fillRect(bx, by, Math.round(20 * this.chargePower), 3);
      return;
    }

    // Draw taut fishing line from rod tip to bobber
    const dir = player.getFacingVector();
    const tipX = Math.round(player.x + dir.x * 8);
    const tipY = Math.round(player.y - 10 + dir.y * 4);
    const bobY = this.bobber.y + Math.sin(timeSec * (this.state === 'bite' ? 24 : 4)) * (this.state === 'bite' ? 2 : 0.8);

    ctx.strokeStyle = 'rgba(240, 248, 255, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(Math.round(this.bobber.x), Math.round(bobY));
    ctx.stroke();

    // Red-white pixel bobber
    ctx.fillStyle = '#2b1a14';
    ctx.fillRect(Math.round(this.bobber.x - 2), Math.round(bobY - 2), 5, 5);
    ctx.fillStyle = '#e34234';
    ctx.fillRect(Math.round(this.bobber.x - 1), Math.round(bobY - 1), 3, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(this.bobber.x - 1), Math.round(bobY + 1), 3, 1);

    if (this.state === 'bite') {
      assets.drawUIIcon(ctx, 9, Math.round(this.bobber.x - 6), Math.round(bobY - 18), 12);
    }
  }

  serialize() {
    return { journal: this.journal };
  }

  deserialize(data) {
    if (!data) return;
    this.journal = data.journal || {};
  }
}
