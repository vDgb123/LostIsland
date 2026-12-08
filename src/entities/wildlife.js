import { TILE } from '../world/mapGen.js';

export class WildlifeSystem {
  constructor(world) {
    this.animals = [];
    this.fishShadows = [];
    this.critters = [];
    this.parrot = null;
    this.nextId = 1;
    this._spawnInitialEcosystem(world);
  }

  _spawnInitialEcosystem(world) {
    // Beach Crabs (scuttle sideways on South Beach)
    const crabSpots = [[40, 60], [50, 61], [56, 61], [23, 53], [67, 57]];
    for (const [tx, ty] of crabSpots) {
      this._addAnimal('crab', tx * 16 + 8, ty * 16 + 8);
    }

    // Seagulls perched on beach wooden pilings!
    const pilings = world.props.filter(p => p.kind === 'piling');
    for (const p of pilings) {
      this._addAnimal('seagull', p.tx * 16 + 8, p.ty * 16 - 2, {
        homeX: p.tx * 16 + 8,
        homeY: p.ty * 16 - 2,
        perched: true
      });
    }

    // Sea Turtles crawling gently on sunny beaches
    this._addAnimal('turtle', 45 * 16, 61 * 16);
    this._addAnimal('turtle', 63 * 16, 58 * 16);

    // Island Parrot companion candidate in Coconut Jungle (and occasionally visits near beach edge!)
    this.parrot = this._addAnimal('parrot', 51 * 16, 51 * 16, {
      friendship: 0,
      befriended: false,
      giftCooldown: 25,
      perched: false,
      alertTarget: null
    });

    // Jungle Chickens & Island Rabbits
    for (const [tx, ty] of [[49, 43], [54, 38], [32, 46]]) this._addAnimal('chicken', tx * 16, ty * 16);
    for (const [tx, ty] of [[30, 35], [47, 34], [58, 32]]) this._addAnimal('rabbit', tx * 16, ty * 16);

    // Wild Boars (neutral; may wander toward unprotected valley crops!)
    this._addAnimal('boar', 46 * 16, 30 * 16, { hp: 4, aggroTimer: 0, attackCd: 0 });
    this._addAnimal('boar', 58 * 16, 26 * 16, { hp: 4, aggroTimer: 0, attackCd: 0 });

    // Underwater Swimming Fish Shadows in Shallow Bay, Reef Cape, and Valley Pond!
    const waterPools = [
      { cx: 48 * 16, cy: 65 * 16, rx: 140, ry: 22, count: 6, size: 7 },
      { cx: 85 * 16, cy: 46 * 16, rx: 52, ry: 52, count: 6, size: 11 },
      { cx: 39 * 16, cy: 40 * 16, rx: 42, ry: 28, count: 5, size: 8 }
    ];
    for (const pool of waterPools) {
      for (let i = 0; i < pool.count; i++) {
        this.fishShadows.push({
          x: pool.cx + (Math.random() - 0.5) * pool.rx * 1.4,
          y: pool.cy + (Math.random() - 0.5) * pool.ry * 1.4,
          homeX: pool.cx,
          homeY: pool.cy,
          rx: pool.rx,
          ry: pool.ry,
          angle: Math.random() * Math.PI * 2,
          speed: 8 + Math.random() * 10,
          size: pool.size + Math.random() * 3,
          turnTimer: 1 + Math.random() * 2.5
        });
      }
    }

    // Day Butterflies & Night Fireflies
    for (let i = 0; i < 12; i++) {
      this.critters.push({
        kind: 'butterfly',
        x: (28 + Math.random() * 34) * 16,
        y: (24 + Math.random() * 28) * 16,
        phase: Math.random() * Math.PI * 2,
        vx: 0, vy: 0, timer: Math.random() * 2
      });
    }
    for (let i = 0; i < 16; i++) {
      this.critters.push({
        kind: 'firefly',
        x: (26 + Math.random() * 38) * 16,
        y: (22 + Math.random() * 32) * 16,
        phase: Math.random() * Math.PI * 2,
        vx: 0, vy: 0, timer: Math.random() * 2
      });
    }
  }

  _addAnimal(kind, x, y, extra = {}) {
    const a = {
      id: this.nextId++,
      kind,
      x,
      y,
      homeX: x,
      homeY: y,
      vx: 0,
      vy: 0,
      facingLeft: false,
      state: 'idle',
      stateTimer: 1 + Math.random() * 2,
      animTimer: Math.random() * 4,
      hiddenTimer: 0,
      petCooldown: 0,
      ...extra
    };
    this.animals.push(a);
    return a;
  }

  getNearestInteractable(px, py, maxDist = 28) {
    let best = null;
    let bestD = maxDist;
    for (const a of this.animals) {
      if (a.hiddenTimer > 0) continue;
      if (a.kind === 'seagull' && !a.perched) continue;
      const d = Math.hypot(px - a.x, py - a.y);
      if (d < bestD) {
        bestD = d;
        best = a;
      }
    }
    return best;
  }

  interactAnimal(animal, heldItem, inventory, particles, audio, story) {
    if (!animal) return null;
    if (animal.kind === 'boar') {
      particles.addFloatText(animal.x, animal.y - 12, 'Lợn rừng hơi cảnh giác...', '#f0c888');
      return 'boar_warn';
    }

    const canFeed = heldItem && (
      heldItem.id === 'forest_berry' || heldItem.id === 'banana' || heldItem.id === 'coconut' ||
      heldItem.id === 'pineapple' || heldItem.id.startsWith('seed_') || heldItem.id.startsWith('fish_')
    );

    if (canFeed) {
      inventory.removeFromSlot(inventory.selectedHotbar, 1);
      particles.addHeart(animal.x, animal.y - 10);
      if (animal.kind === 'parrot') {
        audio.playParrot();
        animal.friendship = Math.min(5, (animal.friendship || 0) + 1);
        if (animal.friendship >= 3 && !animal.befriended) {
          animal.befriended = true;
          particles.addFloatText(animal.x, animal.y - 18, 'Chú Vẹt đã kết bạn!', '#ffe473');
          story.triggerMilestone('parrot_befriended');
        } else {
          particles.addFloatText(animal.x, animal.y - 16, `Thân thiết ${animal.friendship}/3`, '#ffd6e3');
        }
        return 'fed_parrot';
      }
      audio.playSuccess();
      particles.addFloatText(animal.x, animal.y - 14, 'Ngon quá!', '#ffd6e3');
      if (animal.kind === 'chicken' && Math.random() < 0.5) {
        inventory.addItem('seed_wild_wheat', 1);
        particles.addFloatText(animal.x, animal.y - 22, '+1 Hạt lúa mì dại', '#ffe888');
      }
      return 'fed';
    }

    // Pet friendly animal!
    if (animal.petCooldown <= 0) {
      animal.petCooldown = 6;
      particles.addHeart(animal.x, animal.y - 10);
      if (animal.kind === 'parrot') {
        audio.playParrot();
        animal.friendship = Math.min(5, (animal.friendship || 0) + 1);
        if (animal.friendship >= 3 && !animal.befriended) {
          animal.befriended = true;
          story.triggerMilestone('parrot_befriended');
        } else {
          particles.addFloatText(animal.x, animal.y - 16, 'Chíp chíp!', '#ffe680');
        }
      } else {
        audio.playUiClick();
        particles.addFloatText(animal.x, animal.y - 14, 'Thân thiện!', '#ffd6e3');
      }
      return 'pet';
    }
    return null;
  }

  hitBoar(boar, player, particles, audio) {
    boar.hp -= 1;
    boar.aggroTimer = 7.5;
    particles.burst(boar.x, boar.y - 4, ['#d47d5a', '#ffffff'], 7);
    audio.playChop();
    if (boar.hp <= 0) {
      boar.aggroTimer = 0;
      boar.hp = 4;
      // Gently scare off & relocate back to forest instead of gory death
      boar.x = boar.homeX;
      boar.y = boar.homeY;
      particles.addFloatText(player.x, player.y - 16, 'Lợn rừng bỏ chạy vào rừng!', '#ffe29c');
    }
  }

  update(dt, player, world, farmingSystem, weatherTime, inventory, particles, audio, camera) {
    const isNight = weatherTime.isNight();

    // Update Swimming Fish Shadows
    for (const f of this.fishShadows) {
      f.turnTimer -= dt;
      if (f.turnTimer <= 0) {
        f.turnTimer = 1.5 + Math.random() * 2.5;
        const toHome = Math.atan2(f.homeY - f.y, f.homeX - f.x);
        const dist = Math.hypot(f.x - f.homeX, f.y - f.homeY);
        f.angle = dist > f.rx * 0.7 ? toHome + (Math.random() - 0.5) * 0.8 : f.angle + (Math.random() - 0.5) * 1.4;
      }
      const nx = f.x + Math.cos(f.angle) * f.speed * dt;
      const ny = f.y + Math.sin(f.angle) * f.speed * dt;
      if (world.isWaterTile(Math.floor(nx / 16), Math.floor(ny / 16))) {
        f.x = nx;
        f.y = ny;
      } else {
        f.angle += Math.PI * 0.8;
      }
    }

    // Update Day Butterflies & Night Fireflies
    for (const c of this.critters) {
      c.phase += dt * 4.5;
      c.timer -= dt;
      if (c.timer <= 0) {
        c.timer = 1.2 + Math.random() * 2.0;
        const ang = Math.random() * Math.PI * 2;
        c.vx = Math.cos(ang) * (c.kind === 'butterfly' ? 14 : 9);
        c.vy = Math.sin(ang) * (c.kind === 'butterfly' ? 14 : 9);
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
    }

    // Update Animals AI
    for (const a of this.animals) {
      a.animTimer += dt * 5;
      if (a.petCooldown > 0) a.petCooldown = Math.max(0, a.petCooldown - dt);

      if (a.hiddenTimer > 0) {
        a.hiddenTimer -= dt;
        continue;
      }

      const distToPlayer = Math.hypot(player.x - a.x, player.y - a.y);

      if (a.kind === 'crab') {
        if (distToPlayer < 46) {
          // Startled! Scuttle sideways fast & dive into sand burrow
          const dirX = a.x >= player.x ? 1 : -1;
          a.vx = dirX * 52;
          a.vy = (a.y >= player.y ? 1 : -1) * 16;
          a.state = 'flee';
          if (distToPlayer < 16) {
            particles.burst(a.x, a.y, ['#e8c682', '#d2a868'], 6, { speed: 18 });
            a.hiddenTimer = 7;
            a.x = a.homeX + (Math.random() - 0.5) * 40;
            a.y = a.homeY;
            continue;
          }
        } else {
          a.stateTimer -= dt;
          if (a.stateTimer <= 0) {
            a.stateTimer = 1.2 + Math.random() * 2.0;
            a.vx = (Math.random() < 0.45 ? 0 : (Math.random() < 0.5 ? -18 : 18));
            a.vy = (Math.random() - 0.5) * 6;
          }
        }
        this._moveWalkable(a, dt, world, [TILE.SAND, TILE.WET_SAND]);
      } else if (a.kind === 'seagull') {
        if (a.perched) {
          if (distToPlayer < 52) {
            a.perched = false;
            a.state = 'fly';
            a.stateTimer = 5.0;
            const ang = Math.atan2(a.y - player.y, a.x - player.x) + (Math.random() - 0.5) * 0.5;
            a.vx = Math.cos(ang) * 58;
            a.vy = Math.sin(ang) * 48 - 18;
            a.facingLeft = a.vx < 0;
          }
        } else {
          a.stateTimer -= dt;
          a.x += a.vx * dt;
          a.y += a.vy * dt;
          if (a.stateTimer <= 0 && Math.hypot(player.x - a.homeX, player.y - a.homeY) > 75) {
            const ang = Math.atan2(a.homeY - a.y, a.homeX - a.x);
            a.vx = Math.cos(ang) * 46;
            a.vy = Math.sin(ang) * 46;
            a.facingLeft = a.vx < 0;
            if (Math.hypot(a.homeX - a.x, a.homeY - a.y) < 6) {
              a.x = a.homeX;
              a.y = a.homeY;
              a.vx = 0; a.vy = 0;
              a.perched = true;
            }
          }
        }
      } else if (a.kind === 'parrot') {
        if (a.befriended) {
          // Loyal companion flies smoothly alongside player, occasionally finds treasures or gifts seeds!
          const targetX = player.x + (player.dir === 2 ? 16 : -16);
          const targetY = player.y - 14 + Math.sin(a.animTimer * 0.8) * 3;
          const dx = targetX - a.x;
          const dy = targetY - a.y;
          const d = Math.hypot(dx, dy);
          if (d > 5) {
            const spd = Math.min(95, d * 3.2);
            a.x += (dx / d) * spd * dt;
            a.y += (dy / d) * spd * dt;
            a.facingLeft = dx < 0;
          }
          a.giftCooldown -= dt;
          if (a.giftCooldown <= 0) {
            a.giftCooldown = 48 + Math.random() * 35;
            const nearbyDig = world.props.find(p => p.kind === 'dig_spot' && Math.hypot(p.tx * 16 - player.x, p.ty * 16 - player.y) < 160);
            audio.playParrot();
            if (nearbyDig) {
              particles.addFloatText(a.x, a.y - 12, 'Chíp! Có kho báu gần đây!', '#ffe46e');
              particles.burst(nearbyDig.tx * 16 + 8, nearbyDig.ty * 16 + 6, ['#ffe46e', '#ffffff'], 8, { speed: 22 });
            } else {
              const giftSeeds = ['seed_pineapple', 'seed_watermelon', 'seed_island_coffee', 'seed_aloe_herb', 'seed_forest_berry'];
              const pick = giftSeeds[Math.floor(Math.random() * giftSeeds.length)];
              inventory.addItem(pick, 1);
              particles.addFloatText(a.x, a.y - 12, 'Vẹt tặng hạt giống!', '#ffe46e');
              particles.addHeart(a.x, a.y - 6);
            }
          }
        } else {
          a.stateTimer -= dt;
          if (a.stateTimer <= 0) {
            a.stateTimer = 2 + Math.random() * 2.5;
            const ang = Math.random() * Math.PI * 2;
            const dHome = Math.hypot(a.x - a.homeX, a.y - a.homeY);
            const moveAng = dHome > 80 ? Math.atan2(a.homeY - a.y, a.homeX - a.x) : ang;
            a.vx = Math.cos(moveAng) * 20;
            a.vy = Math.sin(moveAng) * 20;
            a.facingLeft = a.vx < 0;
          }
          a.x += a.vx * dt;
          a.y += a.vy * dt;
        }
      } else if (a.kind === 'boar') {
        if (a.attackCd > 0) a.attackCd -= dt;
        if (a.aggroTimer > 0) {
          a.aggroTimer -= dt;
          const dx = player.x - a.x;
          const dy = player.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d > 1) {
            a.vx = (dx / d) * 44;
            a.vy = (dy / d) * 44;
            a.facingLeft = a.vx < 0;
          }
          if (d < 14 && a.attackCd <= 0) {
            a.attackCd = 1.4;
            player.takeDamage(10, particles, camera);
          }
          this._moveWalkable(a, dt, world);
        } else {
          // Neutral boar: occasionally sneaks toward unprotected crops if any exist!
          a.stateTimer -= dt;
          const targetPlot = (!isNight && farmingSystem) ? farmingSystem.findUnprotectedCrop(world) : null;
          if (targetPlot && Math.hypot(targetPlot.tx * 16 - a.x, targetPlot.ty * 16 - a.y) < 220) {
            const tx = targetPlot.tx * 16 + 8;
            const ty = targetPlot.ty * 16 + 8;
            const dx = tx - a.x;
            const dy = ty - a.y;
            const d = Math.hypot(dx, dy);
            if (d < 10) {
              farmingSystem.raidCropAt(targetPlot.tx, targetPlot.ty);
              particles.burst(tx, ty, ['#78b352', '#a67449'], 8);
              particles.addFloatText(tx, ty - 12, 'Lợn rừng ăn mất cây! Hãy dựng rào/bù nhìn!', '#ffaa78');
              a.stateTimer = 4;
              a.vx = -dx; a.vy = -dy;
            } else {
              a.vx = (dx / d) * 24;
              a.vy = (dy / d) * 24;
              a.facingLeft = a.vx < 0;
            }
          } else if (a.stateTimer <= 0) {
            a.stateTimer = 1.8 + Math.random() * 2.4;
            if (Math.random() < 0.4) {
              a.vx = 0; a.vy = 0;
            } else {
              const ang = Math.random() * Math.PI * 2;
              a.vx = Math.cos(ang) * 16;
              a.vy = Math.sin(ang) * 16;
              a.facingLeft = a.vx < 0;
            }
          }
          this._moveWalkable(a, dt, world);
        }
      } else {
        // Gentle wandering for Turtle, Chicken, Rabbit
        a.stateTimer -= dt;
        if (a.stateTimer <= 0) {
          a.stateTimer = 1.5 + Math.random() * 2.8;
          if (Math.random() < 0.45) {
            a.vx = 0; a.vy = 0;
          } else {
            const dHome = Math.hypot(a.x - a.homeX, a.y - a.homeY);
            const ang = dHome > 75 ? Math.atan2(a.homeY - a.y, a.homeX - a.x) : Math.random() * Math.PI * 2;
            const spd = a.kind === 'turtle' ? 8 : (a.kind === 'rabbit' ? 22 : 14);
            a.vx = Math.cos(ang) * spd;
            a.vy = Math.sin(ang) * spd;
            a.facingLeft = a.vx < 0;
          }
        }
        const allowed = a.kind === 'turtle' ? [TILE.SAND, TILE.WET_SAND] : null;
        this._moveWalkable(a, dt, world, allowed);
      }
    }
  }

  _moveWalkable(a, dt, world, allowedTiles = null) {
    const nx = a.x + a.vx * dt;
    const ny = a.y + a.vy * dt;
    const tx = Math.floor(nx / 16);
    const ty = Math.floor(ny / 16);
    if (allowedTiles && !allowedTiles.includes(world.getTile(tx, ty))) {
      a.vx *= -1; a.vy *= -1;
      return;
    }
    if (!world.isSolidAtPixel(nx, ny)) {
      a.x = nx;
      a.y = ny;
    } else {
      a.vx *= -0.8;
      a.vy *= -0.8;
    }
  }

  getActiveFireflies(isNight) {
    if (!isNight) return [];
    return this.critters.filter(c => c.kind === 'firefly');
  }

  renderWaterShadows(ctx, camX, camY, viewW, viewH) {
    ctx.fillStyle = 'rgba(12, 42, 58, 0.34)';
    for (const f of this.fishShadows) {
      if (f.x < camX - 20 || f.x > camX + viewW + 20 || f.y < camY - 20 || f.y > camY + viewH + 20) continue;
      ctx.save();
      ctx.translate(Math.round(f.x), Math.round(f.y));
      ctx.rotate(f.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size * 0.55, f.size * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-Math.round(f.size * 0.72), -1, 3, 2);
      ctx.restore();
    }
  }

  collectRenderables(list, assets, camX, camY, viewW, viewH, isNight) {
    const minX = camX - 32;
    const maxX = camX + viewW + 32;
    const minY = camY - 32;
    const maxY = camY + viewH + 32;

    for (const a of this.animals) {
      if (a.hiddenTimer > 0) continue;
      if (a.x < minX || a.x > maxX || a.y < minY || a.y > maxY) continue;
      const img = assets.get(`animal_${a.kind}`);
      if (!img) continue;
      const moving = Math.hypot(a.vx, a.vy) > 2;
      const frame = a.kind === 'seagull'
        ? (a.perched ? 0 : 1)
        : a.kind === 'parrot'
          ? (a.befriended || moving ? (Math.floor(a.animTimer * 1.6) % 2) : 0)
          : (moving ? (Math.floor(a.animTimer) % 2) : 0);

      const flyingLift = (a.kind === 'seagull' && !a.perched) || (a.kind === 'parrot' && a.befriended) ? 6 : 0;

      list.push({
        sortY: a.y + 4,
        draw: (ctx) => {
          ctx.fillStyle = 'rgba(22, 16, 10, 0.22)';
          ctx.beginPath();
          ctx.ellipse(Math.round(a.x), Math.round(a.y + 3), 5, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.translate(Math.round(a.x), Math.round(a.y - 6 - flyingLift));
          if (a.facingLeft) ctx.scale(-1, 1);
          ctx.drawImage(img, frame * 16, 0, 16, 16, -8, -8, 16, 16);
          ctx.restore();
        }
      });
    }

    // Butterflies (day) & Fireflies (night)
    const critImg = assets.get('animal_critters');
    if (critImg) {
      for (const c of this.critters) {
        if (c.kind === 'butterfly' && isNight) continue;
        if (c.kind === 'firefly' && !isNight) continue;
        if (c.x < minX || c.x > maxX || c.y < minY || c.y > maxY) continue;
        list.push({
          sortY: c.y + 20,
          draw: (ctx) => {
            const bob = Math.sin(c.phase) * 2;
            const frame = Math.floor(c.phase) % 2;
            if (c.kind === 'butterfly') {
              ctx.drawImage(critImg, frame * 8, 0, 8, 16, Math.round(c.x - 4), Math.round(c.y - 12 + bob), 8, 16);
            } else {
              ctx.drawImage(critImg, 16 + frame * 8, 0, 8, 16, Math.round(c.x - 4), Math.round(c.y - 10 + bob), 8, 16);
            }
          }
        });
      }
    }
  }

  serialize() {
    return {
      parrot: this.parrot ? {
        x: this.parrot.x, y: this.parrot.y,
        friendship: this.parrot.friendship, befriended: this.parrot.befriended
      } : null
    };
  }

  deserialize(data) {
    if (!data || !data.parrot || !this.parrot) return;
    this.parrot.x = data.parrot.x ?? this.parrot.x;
    this.parrot.y = data.parrot.y ?? this.parrot.y;
    this.parrot.friendship = data.parrot.friendship ?? 0;
    this.parrot.befriended = !!data.parrot.befriended;
  }
}
