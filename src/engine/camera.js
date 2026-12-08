export class Camera {
  constructor(scale = 3) {
    this.scale = scale;
    this.x = 0;
    this.y = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.hitstop = 0;
  }

  snapTo(targetX, targetY, viewW, viewH, worldW, worldH) {
    const halfW = viewW / (2 * this.scale);
    const halfH = viewH / (2 * this.scale);
    this.x = Math.max(0, Math.min(worldW - halfW * 2, targetX - halfW));
    this.y = Math.max(0, Math.min(worldH - halfH * 2, targetY - halfH));
  }

  follow(targetX, targetY, viewW, viewH, worldW, worldH, dt) {
    const halfW = viewW / (2 * this.scale);
    const halfH = viewH / (2 * this.scale);
    const desiredX = Math.max(0, Math.min(worldW - halfW * 2, targetX - halfW));
    const desiredY = Math.max(0, Math.min(worldH - halfH * 2, targetY - halfH));
    const lerp = 1 - Math.exp(-9 * dt);
    this.x += (desiredX - this.x) * lerp;
    this.y += (desiredY - this.y) * lerp;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }
  }

  shake(mag = 2.5, duration = 0.14) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  triggerHitstop(duration = 0.045) {
    this.hitstop = Math.max(this.hitstop, duration);
  }

  getOffset() {
    let sx = 0;
    let sy = 0;
    if (this.shakeTime > 0) {
      const k = this.shakeMag * (this.shakeTime / 0.14);
      sx = (Math.random() - 0.5) * 2 * k;
      sy = (Math.random() - 0.5) * 2 * k;
    }
    return {
      x: Math.round(this.x + sx),
      y: Math.round(this.y + sy)
    };
  }

  screenToWorld(mx, my) {
    const off = this.getOffset();
    return {
      x: off.x + mx / this.scale,
      y: off.y + my / this.scale
    };
  }
}
