export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.initialized = false;
    this.buffers = {};
    this.ambientGain = null;
    this.waveGain = null;
    this.rainGain = null;
    this.fireGain = null;
    this.sfxFiles = {
      step0: 'assets/audio/footstep00.ogg',
      step1: 'assets/audio/footstep01.ogg',
      step2: 'assets/audio/footstep02.ogg',
      step3: 'assets/audio/footstep03.ogg',
      chop: 'assets/audio/chop.ogg',
      bookFlip: 'assets/audio/bookFlip1.ogg',
      bookOpen: 'assets/audio/bookOpen.ogg',
      bookClose: 'assets/audio/bookClose.ogg',
      pot: 'assets/audio/metalPot1.ogg',
      metal: 'assets/audio/metalClick.ogg',
      cloth: 'assets/audio/cloth1.ogg',
      leather: 'assets/audio/handleSmallLeather.ogg',
      creak: 'assets/audio/creak1.ogg',
      door: 'assets/audio/doorOpen_1.ogg'
    };
  }

  unlock() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.initialized = true;
    this._setupAmbient();
    this._preloadBuffers();
  }

  async _preloadBuffers() {
    if (!this.ctx) return;
    for (const [key, url] of Object.entries(this.sfxFiles)) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        this.buffers[key] = await this.ctx.decodeAudioData(arr);
      } catch {
        // Fallback synthesis handles missing decode cleanly
      }
    }
  }

  _setupAmbient() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const len = sr * 4;
    const noiseBuf = this.ctx.createBuffer(1, len, sr);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.8;
    }

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.muted ? 0 : 0.7;
    this.ambientGain.connect(this.ctx.destination);

    // Gentle ocean surf
    const waveSrc = this.ctx.createBufferSource();
    waveSrc.buffer = noiseBuf;
    waveSrc.loop = true;
    const waveFilter = this.ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.value = 340;
    this.waveGain = this.ctx.createGain();
    this.waveGain.gain.value = 0.055;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.028;
    lfo.connect(lfoGain).connect(this.waveGain.gain);
    waveSrc.connect(waveFilter).connect(this.waveGain).connect(this.ambientGain);
    waveSrc.start();
    lfo.start();

    // Tropical rain
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = noiseBuf;
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1350;
    rainFilter.Q.value = 0.7;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0001;
    rainSrc.connect(rainFilter).connect(this.rainGain).connect(this.ambientGain);
    rainSrc.start();

    // Warm campfire crackle bed
    const fireSrc = this.ctx.createBufferSource();
    fireSrc.buffer = noiseBuf;
    fireSrc.loop = true;
    const fireFilter = this.ctx.createBiquadFilter();
    fireFilter.type = 'highpass';
    fireFilter.frequency.value = 900;
    this.fireGain = this.ctx.createGain();
    this.fireGain.gain.value = 0.0001;
    fireSrc.connect(fireFilter).connect(this.fireGain).connect(this.ambientGain);
    fireSrc.start();
  }

  updateAmbient(isRaining, nearFireFactor, nearCoastFactor) {
    if (!this.ctx || !this.waveGain) return;
    const now = this.ctx.currentTime;
    const targetWave = this.muted ? 0 : 0.03 + 0.05 * nearCoastFactor;
    const targetRain = this.muted ? 0 : (isRaining ? 0.095 : 0.0001);
    const targetFire = this.muted ? 0 : 0.045 * nearFireFactor;
    this.waveGain.gain.setTargetAtTime(targetWave, now, 0.35);
    this.rainGain.gain.setTargetAtTime(targetRain, now, 0.45);
    this.fireGain.gain.setTargetAtTime(targetFire, now, 0.25);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.1);
    }
    return this.muted;
  }

  _playBuffer(key, volume = 0.35, rate = 1.0) {
    if (!this.ctx || this.muted || !this.buffers[key]) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = this.buffers[key];
    src.playbackRate.value = rate;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain).connect(this.ctx.destination);
    src.start();
    return true;
  }

  _tone(freq, endFreq, dur, type = 'sine', vol = 0.12) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playFootstep(surface = 'grass') {
    const idx = Math.floor(Math.random() * 4);
    const rate = surface === 'sand' ? 0.78 : (surface === 'wood' ? 1.18 : 0.96);
    const vol = surface === 'sand' ? 0.14 : 0.18;
    if (!this._playBuffer(`step${idx}`, vol, rate + (Math.random() - 0.5) * 0.12)) {
      this._tone(surface === 'wood' ? 170 : 110, 60, 0.06, 'triangle', 0.05);
    }
  }

  playChop() {
    if (!this._playBuffer('chop', 0.38, 0.9 + Math.random() * 0.2)) {
      this._tone(190, 75, 0.1, 'square', 0.08);
    }
  }

  playMine() {
    if (!this._playBuffer('metal', 0.32, 0.85 + Math.random() * 0.3)) {
      this._tone(520, 260, 0.09, 'triangle', 0.08);
    }
  }

  playHoe() {
    if (!this._playBuffer('leather', 0.32, 0.8 + Math.random() * 0.2)) {
      this._tone(160, 80, 0.09, 'triangle', 0.07);
    }
  }

  playWater() {
    this._tone(420, 780, 0.14, 'sine', 0.08);
    setTimeout(() => this._tone(580, 320, 0.12, 'sine', 0.06), 65);
  }

  playSplash() {
    this._tone(320, 140, 0.18, 'triangle', 0.1);
    setTimeout(() => this._tone(640, 280, 0.12, 'sine', 0.06), 40);
  }

  playCast() {
    this._tone(240, 620, 0.14, 'sine', 0.07);
  }

  playBite() {
    this._tone(660, 880, 0.09, 'triangle', 0.14);
    setTimeout(() => this._tone(990, 1180, 0.11, 'triangle', 0.14), 85);
  }

  playSuccess() {
    this._tone(523, 523, 0.11, 'triangle', 0.12);
    setTimeout(() => this._tone(659, 659, 0.11, 'triangle', 0.12), 90);
    setTimeout(() => this._tone(784, 784, 0.18, 'triangle', 0.13), 180);
  }

  playCook() {
    this._playBuffer('pot', 0.3, 1.0);
    this._tone(440, 660, 0.18, 'sine', 0.08);
  }

  playPage() {
    if (!this._playBuffer('bookFlip', 0.34, 0.95 + Math.random() * 0.1)) {
      this._tone(480, 320, 0.06, 'sine', 0.05);
    }
  }

  playOpenBook() {
    this._playBuffer('bookOpen', 0.32, 1.0);
  }

  playUiClick() {
    this._tone(520, 420, 0.04, 'triangle', 0.06);
  }

  playTypeTick() {
    this._tone(420 + Math.random() * 90, 380, 0.025, 'triangle', 0.035);
  }

  playParrot() {
    this._tone(920, 1380, 0.09, 'sine', 0.09);
    setTimeout(() => this._tone(1180, 880, 0.1, 'sine', 0.08), 95);
  }

  playBuild() {
    this._playBuffer('creak', 0.32, 1.0);
    this._tone(240, 360, 0.12, 'triangle', 0.09);
  }
}
