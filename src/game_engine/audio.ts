/**
 * Lightweight procedural Web Audio synthesizer for arcade sound effects.
 * Zero external MP3 dependencies; respects user mute toggle and browser autoplay policy.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick(): void {
    this.tone(580, 0.055, 'sine', 0.06, 0, 760);
  }

  playStart(): void {
    this.tone(440, 0.14, 'triangle', 0.08, 0);
    this.tone(554, 0.14, 'triangle', 0.08, 0.07);
    this.tone(659, 0.16, 'triangle', 0.09, 0.14);
    this.tone(880, 0.32, 'sine', 0.1, 0.22);
  }

  playSpinLaunch(): void {
    this.tone(240, 0.14, 'triangle', 0.07, 0, 520);
  }

  playReelStop(reelIndex: number): void {
    const base = 175 + reelIndex * 22;
    this.tone(base, 0.08, 'sine', 0.09, 0, 95);
    this.tone(base * 2.2, 0.045, 'triangle', 0.04, 0.01);
  }

  playSmallWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.22, 'triangle', 0.08, i * 0.07);
    });
  }

  playMegaWin(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    fanfare.forEach((n, i) => {
      this.tone(n, 0.28, 'triangle', 0.1, i * 0.085);
      this.tone(n * 0.5, 0.28, 'sine', 0.05, i * 0.085);
    });
  }

  playBonusTrigger(): void {
    const chord = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
    chord.forEach((n, i) => {
      this.tone(n, 0.36, 'sine', 0.09, i * 0.065);
    });
  }

  playFlip(): void {
    this.tone(620, 0.09, 'sine', 0.08, 0, 920);
  }
}

export const soundEngine = new SoundEngine();
