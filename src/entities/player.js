import { ITEMS } from '../data/items.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.dir = 0; // 0:Down, 1:Up, 2:Left, 3:Right
    this.walkTimer = 0;
    this.isMoving = false;
    this.stepTimer = 0;
    this.footprintTimer = 0;
    this.actionTimer = 0;
    this.sittingOn = null;

    // Balanced survival stats (0..100)
    this.hp = 100;
    this.maxHp = 100;
    this.hunger = 94;
    this.maxHunger = 100;
    this.thirst = 92;
    this.maxThirst = 100;
    this.stamina = 100;
    this.maxStamina = 100;
    this.speedBuffTimer = 0;
    this.hurtFlash = 0;
    this.inventory = null;
  }

  getHeldItem() {
    return this.inventory ? this.inventory.getSelected() : null;
  }

  getFacingVector() {
    if (this.dir === 0) return { x: 0, y: 1 };
    if (this.dir === 1) return { x: 0, y: -1 };
    if (this.dir === 2) return { x: -1, y: 0 };
    return { x: 1, y: 0 };
  }

  getTargetTile() {
    const f = this.getFacingVector();
    return {
      tx: Math.floor((this.x + f.x * 13) / 16),
      ty: Math.floor((this.y - 2 + f.y * 13) / 16)
    };
  }

  faceToward(wx, wy) {
    const dx = wx - this.x;
    const dy = wy - this.y;
    if (Math.abs(dx) > Math.abs(dy)) this.dir = dx < 0 ? 2 : 3;
    else this.dir = dy < 0 ? 1 : 0;
  }

  triggerActionSwing() {
    this.actionTimer = 0.22;
  }

  useStamina(amount) {
    if (this.stamina < amount) return false;
    this.stamina = Math.max(0, this.stamina - amount);
    return true;
  }

  consumeFood(itemDef, quality = 'normal') {
    const mult = quality === 'gold' ? 1.35 : 1.0;
    if (itemDef.hp) this.hp = Math.min(this.maxHp, this.hp + Math.round(itemDef.hp * mult));
    if (itemDef.hunger) this.hunger = Math.min(this.maxHunger, this.hunger + Math.round(itemDef.hunger * mult));
    if (itemDef.thirst) this.thirst = Math.min(this.maxThirst, this.thirst + Math.round(itemDef.thirst * mult));
    if (itemDef.stamina) this.stamina = Math.min(this.maxStamina, this.stamina + Math.round(itemDef.stamina * mult));
    if (itemDef.speedBuff) this.speedBuffTimer = Math.max(this.speedBuffTimer, itemDef.speedBuff);
  }

  takeDamage(amount, particles, camera) {
    this.hp = Math.max(5, this.hp - amount);
    this.hurtFlash = 0.35;
    camera.shake(3.5, 0.18);
    particles.addFloatText(this.x, this.y - 16, `-${amount} HP`, '#ff7a6b');
  }

  restUntilMorning(isHut) {
    this.stamina = this.maxStamina;
    this.hp = Math.min(this.maxHp, this.hp + (isHut ? 60 : 35));
    this.hunger = Math.max(25, this.hunger - 12);
    this.thirst = Math.max(25, this.thirst - 14);
    this.sittingOn = null;
  }

  update(dt, moveVec, world, audio, particles, locked) {
    if (this.actionTimer > 0) this.actionTimer = Math.max(0, this.actionTimer - dt);
    if (this.hurtFlash > 0) this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    if (this.speedBuffTimer > 0) this.speedBuffTimer = Math.max(0, this.speedBuffTimer - dt);

    // Gentle, balanced survival drain (never frustrating!)
    const drainScale = this.sittingOn ? 0.25 : 1.0;
    this.hunger = Math.max(0, this.hunger - dt * 0.14 * drainScale);
    this.thirst = Math.max(0, this.thirst - dt * 0.18 * drainScale);

    if (this.hunger <= 0 || this.thirst <= 0) {
      this.hp = Math.max(10, this.hp - dt * 0.6);
    } else if (this.hunger > 70 && this.thirst > 70 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + dt * 0.45);
    }

    // Stamina gentle natural regen (much faster when sitting on a wooden chair!)
    const nearFire = world.findNearbyBuilding(this.x, this.y, 'campfire', 52);
    if (this.sittingOn) {
      this.stamina = Math.min(this.maxStamina, this.stamina + dt * (nearFire ? 15 : 10));
      this.hp = Math.min(this.maxHp, this.hp + dt * (nearFire ? 3.5 : 1.8));
      if (moveVec.x !== 0 || moveVec.y !== 0) {
        this.sittingOn = null;
      } else {
        this.isMoving = false;
        return;
      }
    } else if (!this.isMoving && this.hunger > 20 && this.thirst > 20) {
      this.stamina = Math.min(this.maxStamina, this.stamina + dt * 3.8);
    }

    if (locked || this.actionTimer > 0.08) {
      this.isMoving = false;
      return;
    }

    const moving = Math.abs(moveVec.x) > 0.01 || Math.abs(moveVec.y) > 0.01;
    this.isMoving = moving;
    if (!moving) {
      this.walkTimer = 0;
      return;
    }

    if (Math.abs(moveVec.x) > Math.abs(moveVec.y)) this.dir = moveVec.x < 0 ? 2 : 3;
    else this.dir = moveVec.y < 0 ? 1 : 0;

    const baseSpeed = 62;
    const speed = baseSpeed * (this.speedBuffTimer > 0 ? 1.28 : 1.0) * (this.stamina < 8 ? 0.72 : 1.0);
    const nx = this.x + moveVec.x * speed * dt;
    const ny = this.y + moveVec.y * speed * dt;

    // Smooth axis-separated collision check around feet box
    const canStand = (px, py) =>
      !world.isSolidAtPixel(px - 4, py) &&
      !world.isSolidAtPixel(px + 4, py) &&
      !world.isSolidAtPixel(px - 4, py - 5) &&
      !world.isSolidAtPixel(px + 4, py - 5);

    if (canStand(nx, this.y)) this.x = nx;
    if (canStand(this.x, ny)) this.y = ny;

    this.walkTimer += dt * (this.speedBuffTimer > 0 ? 9.5 : 7.5);
    this.stepTimer -= dt;
    this.footprintTimer -= dt;

    const tx = Math.floor(this.x / 16);
    const ty = Math.floor(this.y / 16);
    const surface = world.getSurfaceType(tx, ty);

    if (this.stepTimer <= 0) {
      this.stepTimer = this.speedBuffTimer > 0 ? 0.25 : 0.31;
      audio.playFootstep(surface);
    }

    if (surface === 'sand' && this.footprintTimer <= 0) {
      this.footprintTimer = 0.22;
      particles.addFootprint(this.x, this.y);
    }
  }

  render(ctx, assets) {
    const sheet = assets.get('player');
    if (!sheet) return;
    let col = 0;
    if (this.sittingOn) col = 5;
    else if (this.actionTimer > 0) col = 4;
    else if (this.isMoving) col = Math.floor(this.walkTimer) % 4;

    const px = Math.round(this.x - 8);
    const py = Math.round(this.y - 21);

    // Soft grounding shadow
    ctx.fillStyle = 'rgba(22, 16, 10, 0.28)';
    ctx.beginPath();
    ctx.ellipse(Math.round(this.x), Math.round(this.y - 1), 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.hurtFlash > 0 && Math.floor(this.hurtFlash * 20) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }
    ctx.drawImage(sheet, col * 16, this.dir * 24, 16, 24, px, py, 16, 24);
    ctx.globalAlpha = 1;

    // Show active swinging tool in hand during swing
    const held = this.getHeldItem();
    if (this.actionTimer > 0 && held && ITEMS[held.id]?.icon) {
      const f = this.getFacingVector();
      assets.drawItem(ctx, held.id, Math.round(this.x - 6 + f.x * 9), Math.round(this.y - 14 + f.y * 7), 12);
    } else if (held && held.id === 'torch_hand') {
      assets.drawItem(ctx, 'torch_hand', Math.round(this.x + (this.dir === 2 ? -10 : 3)), Math.round(this.y - 14), 10);
    }
  }

  serialize() {
    return {
      x: this.x, y: this.y, dir: this.dir,
      hp: this.hp, hunger: this.hunger, thirst: this.thirst, stamina: this.stamina,
      speedBuffTimer: this.speedBuffTimer
    };
  }

  deserialize(data) {
    if (!data) return;
    this.x = data.x ?? this.x;
    this.y = data.y ?? this.y;
    this.dir = data.dir ?? 0;
    this.hp = data.hp ?? 100;
    this.hunger = data.hunger ?? 94;
    this.thirst = data.thirst ?? 92;
    this.stamina = data.stamina ?? 100;
    this.speedBuffTimer = data.speedBuffTimer ?? 0;
  }
}
