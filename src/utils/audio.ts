/**
 * Procedural Web Audio synthesizer for futuristic ambient space hum & UI chimes.
 * Muted by default and requires explicit user interaction to unmute.
 */
class UniverseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private enabled = false;

  public toggle(): boolean {
    if (!this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (!this.osc1) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      filter.connect(this.masterGain);

      this.osc1 = ctx.createOscillator();
      this.osc1.type = 'sine';
      this.osc1.frequency.value = 55; // A1 cosmic drone

      this.osc2 = ctx.createOscillator();
      this.osc2.type = 'triangle';
      this.osc2.frequency.value = 110.2;

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.28;

      this.osc1.connect(filter);
      this.osc2.connect(osc2Gain);
      osc2Gain.connect(filter);

      this.osc1.start();
      this.osc2.start();
    }

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.8);
    this.enabled = true;
  }

  public stop(): void {
    if (!this.ctx || !this.masterGain) {
      this.enabled = false;
      return;
    }
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.4);
    this.enabled = false;
  }

  public playChime(freq = 587.33): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  }
}

export const universeAudio = new UniverseAudioEngine();
