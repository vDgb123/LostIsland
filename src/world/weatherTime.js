export class WeatherTimeSystem {
  constructor() {
    this.day = 1;
    // Minutes from 0..1440 (Start at 06:30 gentle sunny morning!)
    this.minutes = 6 * 60 + 30;
    this.realMinutesPerDay = 8; // 1 full in-game day = 8 real minutes (relaxed cozy pace!)
    this.weather = 'clear'; // 'clear' | 'breezy' | 'rain'
    this.weatherTimer = 140;
    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d');
    this.onNewDayCallback = null;
    this.onWeatherChangeCallback = null;
  }

  getTimeOfDay() {
    const h = this.minutes / 60;
    if (h >= 5 && h < 7.5) return 'dawn';
    if (h >= 7.5 && h < 17) return 'day';
    if (h >= 17 && h < 19.5) return 'dusk';
    return 'night';
  }

  getTimeLabel() {
    const h = Math.floor(this.minutes / 60) % 24;
    const m = Math.floor(this.minutes % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  getWeatherLabel() {
    if (this.weather === 'rain') return 'Mưa rào';
    if (this.weather === 'breezy') return 'Gió biển';
    return 'Nắng trong';
  }

  getWindStrength() {
    if (this.weather === 'rain') return 2.2;
    if (this.weather === 'breezy') return 1.8;
    return 0.85;
  }

  isRaining() {
    return this.weather === 'rain';
  }

  isNight() {
    const h = this.minutes / 60;
    return h >= 19.2 || h < 5.2;
  }

  update(dt) {
    const gameMinutesPerSec = 1440 / (this.realMinutesPerDay * 60);
    this.minutes += dt * gameMinutesPerSec;
    if (this.minutes >= 1440) {
      this.minutes -= 1440;
      this.day += 1;
      this._rollWeather();
      if (this.onNewDayCallback) this.onNewDayCallback(this.day, this.isRaining());
    }

    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this._rollWeather();
    }
  }

  sleepUntilMorning() {
    this.day += 1;
    this.minutes = 6 * 60 + 15;
    this._rollWeather();
    if (this.onNewDayCallback) this.onNewDayCallback(this.day, this.isRaining());
  }

  _rollWeather() {
    const prev = this.weather;
    const r = Math.random();
    if (r < 0.28) this.weather = 'rain';
    else if (r < 0.62) this.weather = 'breezy';
    else this.weather = 'clear';
    this.weatherTimer = 110 + Math.random() * 110;
    if (this.weather !== prev && this.onWeatherChangeCallback) {
      this.onWeatherChangeCallback(this.weather);
    }
  }

  _computeAmbientTint() {
    const h = this.minutes / 60;
    // Returns [r, g, b, alpha] for multiply/tint overlay
    let r = 0, g = 0, b = 0, a = 0;

    if (h >= 5 && h < 7.5) {
      // Dawn: soft rosy coral fading into warm sunlit morning
      const t = (h - 5) / 2.5;
      r = 255; g = 145; b = 120;
      a = (1 - t) * 0.24;
      if (t < 0.35) {
        const nt = 1 - t / 0.35;
        r = Math.round(255 * (1 - nt) + 18 * nt);
        g = Math.round(145 * (1 - nt) + 32 * nt);
        b = Math.round(120 * (1 - nt) + 68 * nt);
        a = 0.24 + nt * 0.44;
      }
    } else if (h >= 7.5 && h < 16.8) {
      // Bright tropical day
      r = 255; g = 245; b = 215;
      a = this.weather === 'rain' ? 0.16 : 0.0;
      if (this.weather === 'rain') { r = 42; g = 70; b = 96; a = 0.22; }
    } else if (h >= 16.8 && h < 19.6) {
      // Sunset: warm amber-gold transitioning into deep sea-indigo dusk
      const t = (h - 16.8) / 2.8;
      if (t < 0.55) {
        const k = t / 0.55;
        r = 242; g = 132; b = 52;
        a = k * 0.32;
      } else {
        const k = (t - 0.55) / 0.45;
        r = Math.round(242 * (1 - k) + 16 * k);
        g = Math.round(132 * (1 - k) + 30 * k);
        b = Math.round(52 * (1 - k) + 66 * k);
        a = 0.32 + k * 0.38;
      }
    } else {
      // Deep tropical night
      r = 14; g = 28; b = 62;
      a = 0.68;
    }

    if (this.weather === 'rain' && a > 0 && h >= 17) a = Math.min(0.75, a + 0.08);
    return { r, g, b, a };
  }

  renderLighting(ctx, viewW, viewH, camOff, scale, lights, fireflies, timeSec) {
    const tint = this._computeAmbientTint();
    if (tint.a <= 0.01) return;

    if (this.lightCanvas.width !== viewW || this.lightCanvas.height !== viewH) {
      this.lightCanvas.width = viewW;
      this.lightCanvas.height = viewH;
    }

    const lctx = this.lightCtx;
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, viewW, viewH);
    lctx.fillStyle = `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${tint.a.toFixed(3)})`;
    lctx.fillRect(0, 0, viewW, viewH);

    // Cut out warm glowing halos when evening/night is active
    const nightStrength = Math.max(0, (tint.a - 0.18) / 0.52);
    if (nightStrength > 0.05) {
      lctx.globalCompositeOperation = 'destination-out';
      for (const l of lights) {
        const sx = (l.x - camOff.x) * scale;
        const sy = (l.y - camOff.y) * scale;
        const flick = l.flicker ? (1 + Math.sin(timeSec * 11 + l.x) * 0.05) : 1;
        const rad = l.r * scale * flick;
        if (sx + rad < 0 || sy + rad < 0 || sx - rad > viewW || sy - rad > viewH) continue;
        const grad = lctx.createRadialGradient(sx, sy, rad * 0.08, sx, sy, rad);
        grad.addColorStop(0, `rgba(0,0,0,${Math.min(0.95, nightStrength * 1.15)})`);
        grad.addColorStop(0.55, `rgba(0,0,0,${(nightStrength * 0.55).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = grad;
        lctx.beginPath();
        lctx.arc(sx, sy, rad, 0, Math.PI * 2);
        lctx.fill();
      }
      for (const ff of fireflies) {
        const sx = (ff.x - camOff.x) * scale;
        const sy = (ff.y - camOff.y) * scale;
        const rad = 18 * scale;
        const grad = lctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
        grad.addColorStop(0, 'rgba(0,0,0,0.65)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = grad;
        lctx.beginPath();
        lctx.arc(sx, sy, rad, 0, Math.PI * 2);
        lctx.fill();
      }
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.lightCanvas, 0, 0);

    // Add soft warm amber tint around fires/lanterns at night
    if (nightStrength > 0.15) {
      ctx.globalCompositeOperation = 'lighter';
      for (const l of lights) {
        const sx = (l.x - camOff.x) * scale;
        const sy = (l.y - camOff.y) * scale;
        const flick = l.flicker ? (1 + Math.sin(timeSec * 11 + l.x) * 0.06) : 1;
        const rad = l.r * 0.72 * scale * flick;
        if (sx + rad < 0 || sy + rad < 0 || sx - rad > viewW || sy - rad > viewH) continue;
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
        grad.addColorStop(0, `rgba(255, 178, 72, ${(0.22 * nightStrength).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(255, 120, 30, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const ff of fireflies) {
        const sx = (ff.x - camOff.x) * scale;
        const sy = (ff.y - camOff.y) * scale;
        const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4.5 + ff.phase);
        const rad = 12 * scale;
        const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad);
        grad.addColorStop(0, `rgba(205, 255, 110, ${(0.38 * pulse * nightStrength).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(180, 255, 80, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  serialize() {
    return { day: this.day, minutes: this.minutes, weather: this.weather };
  }

  deserialize(data) {
    if (!data) return;
    this.day = data.day ?? 1;
    this.minutes = data.minutes ?? (6 * 60 + 30);
    this.weather = data.weather ?? 'clear';
  }
}
