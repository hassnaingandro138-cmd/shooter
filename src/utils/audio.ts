import { GameSettings, PowerUpType, SpecialBubbleType } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private nextNoteTime = 0;
  private stepIndex = 0;
  private isPlayingMusic = false;

  private settings: GameSettings = {
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 0.42,
    sfxVolume: 0.72,
    aimAssist: 'full',
    colorblindSymbols: false,
    reducedEffects: false,
  };

  private readonly melodyNotes = [
    523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 783.99,
    587.33, 698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33,
    523.25, 659.25, 783.99, 1174.66, 1046.5, 880.0, 783.99, 659.25,
    698.46, 880.0, 987.77, 1046.5, 783.99, 659.25, 587.33, 523.25,
  ];

  private readonly bassNotes = [
    261.63, 261.63, 196.0, 196.0,
    220.0, 220.0, 174.61, 196.0,
    261.63, 261.63, 220.0, 220.0,
    174.61, 196.0, 261.63, 261.63,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && this.settings.musicEnabled && !this.isPlayingMusic) {
      this.startMusic();
    }
  }

  public updateSettings(next: GameSettings): void {
    const wasMusic = this.settings.musicEnabled;
    this.settings = { ...next };
    if (!next.musicEnabled) {
      this.stopMusic();
    } else if (!wasMusic && next.musicEnabled) {
      this.startMusic();
    }
  }

  public startMusic(): void {
    if (!this.settings.musicEnabled || this.isPlayingMusic) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlayingMusic = true;
    this.nextNoteTime = ctx.currentTime + 0.08;

    const scheduler = () => {
      if (!this.isPlayingMusic || !this.ctx || !this.settings.musicEnabled) return;
      const lookahead = 0.22;
      const stepDuration = 0.28;

      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        this.scheduleMusicStep(this.stepIndex, this.nextNoteTime);
        this.nextNoteTime += stepDuration;
        this.stepIndex = (this.stepIndex + 1) % this.melodyNotes.length;
      }
      this.musicTimer = window.setTimeout(scheduler, 90);
    };

    scheduler();
  }

  public stopMusic(): void {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleMusicStep(step: number, time: number): void {
    const ctx = this.ctx;
    if (!ctx || this.settings.musicVolume <= 0.01) return;

    const vol = this.settings.musicVolume * 0.12;
    const freq = this.melodyNotes[step];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.26);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.28);

    if (step % 2 === 0) {
      const bassFreq = this.bassNotes[Math.floor(step / 2) % this.bassNotes.length];
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(bassFreq, time);

      bGain.gain.setValueAtTime(0.0001, time);
      bGain.gain.exponentialRampToValueAtTime(vol * 0.72, time + 0.03);
      bGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.45);

      bOsc.connect(bGain);
      bGain.connect(ctx.destination);
      bOsc.start(time);
      bOsc.stop(time + 0.48);
    }
  }

  private getSfxGain(): number {
    if (!this.settings.sfxEnabled) return 0;
    return Math.max(0, Math.min(1, this.settings.sfxVolume));
  }

  public playClick(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.055);
    gain.gain.setValueAtTime(vol * 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playSwap(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
    gain.gain.setValueAtTime(vol * 0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playShoot(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.11);
    gain.gain.setValueAtTime(vol * 0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playBounce(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.06);
    gain.gain.setValueAtTime(vol * 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playStick(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);
    gain.gain.setValueAtTime(vol * 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playPop(combo = 1, count = 3): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const basePitch = 480 + Math.min(combo, 8) * 55;
    const pops = Math.min(count, 5);

    for (let i = 0; i < pops; i++) {
      const t = ctx.currentTime + i * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const pitch = basePitch + i * 75;
      osc.frequency.setValueAtTime(pitch * 0.75, t);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, t + 0.065);
      gain.gain.setValueAtTime(vol * 0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  public playCombo(combo: number): void {
    const vol = this.getSfxGain();
    if (vol <= 0 || combo < 2) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const base = 523.25 * (1 + Math.min(combo, 6) * 0.1);
    const now = ctx.currentTime;
    [1, 1.25, 1.5].forEach((mult, idx) => {
      const t = now + idx * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base * mult, t);
      gain.gain.setValueAtTime(vol * 0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playDrop(count: number): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [659.25, 783.99, 987.77, 1174.66, 1318.51];
    const n = Math.min(count, 6);
    for (let i = 0; i < n; i++) {
      const t = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[i % notes.length], t);
      gain.gain.setValueAtTime(vol * 0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    }
  }

  public playCoin(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(vol * 0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playAchievement(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [587.33, 739.99, 880.0, 1174.66].forEach((freq, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(vol * 0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playPowerUp(type: SpecialBubbleType | PowerUpType): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (type === 'bomb') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.35);
      gain.gain.setValueAtTime(vol * 0.34, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'lightning') {
      [1100, 1480, 920, 1760].forEach((freq, idx) => {
        const t = now + idx * 0.035;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + 0.06);
        gain.gain.setValueAtTime(vol * 0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.08);
      });
    } else if (type === 'fire') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.34);
      gain.gain.setValueAtTime(vol * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } else if (type === 'extraShots' || type === 'colorChanger') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol * 0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    } else {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
        const t = now + i * 0.048;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol * 0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
  }

  public playVictory(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const fanfare = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.11, d: 0.14 },
      { f: 783.99, t: 0.22, d: 0.14 },
      { f: 1046.5, t: 0.34, d: 0.45 },
      { f: 987.77, t: 0.56, d: 0.14 },
      { f: 1046.5, t: 0.7, d: 0.55 },
    ];
    const now = ctx.currentTime;
    fanfare.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(vol * 0.25, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    });
  }

  public playGameOver(): void {
    const vol = this.getSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [440, 392, 349.23, 293.66];
    const now = ctx.currentTime;
    notes.forEach((f, i) => {
      const t = now + i * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(vol * 0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }
}

export const soundEngine = new SoundEngine();
