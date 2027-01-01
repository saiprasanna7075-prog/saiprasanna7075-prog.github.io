/**
 * Procedural Web Audio synthesizer for studio room ambience, soft rain, and subtle UI cues.
 * Muted by default and requires explicit user interaction to unmute.
 */
class UniverseAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private rainGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private lastStepTime = 0;
  private enabled = false;
  private volume = 0.06;
  private isRaining = false;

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

  public setVolume(v: number): void {
    this.volume = Math.max(0.01, Math.min(0.18, v));
    if (this.enabled && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.15);
    }
  }

  public setRainMode(active: boolean): void {
    this.isRaining = active;
    if (this.ctx && this.rainGain) {
      this.rainGain.gain.setTargetAtTime(active && this.enabled ? 0.35 : 0.0, this.ctx.currentTime, 0.4);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      filter.frequency.value = 260;
      filter.connect(this.masterGain);

      this.osc1 = ctx.createOscillator();
      this.osc1.type = 'sine';
      this.osc1.frequency.value = 55;

      this.osc2 = ctx.createOscillator();
      this.osc2.type = 'triangle';
      this.osc2.frequency.value = 110.2;

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.24;

      this.osc1.connect(filter);
      this.osc2.connect(osc2Gain);
      osc2Gain.connect(filter);

      this.osc1.start();
      this.osc2.start();

      // Subtle filtered rain noise buffer
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.25;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 950;
      rainFilter.Q.value = 0.7;

      this.rainGain = ctx.createGain();
      this.rainGain.gain.value = this.isRaining ? 0.35 : 0.0;

      noise.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.masterGain);
      noise.start();

      // Drone rotor hum oscillator (gain driven by live rotor RPM)
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'bandpass';
      droneFilter.frequency.value = 185;
      droneFilter.Q.value = 1.8;

      this.droneGain = ctx.createGain();
      this.droneGain.gain.value = 0.0;

      this.droneOsc = ctx.createOscillator();
      this.droneOsc.type = 'sawtooth';
      this.droneOsc.frequency.value = 92;
      this.droneOsc.connect(droneFilter);
      droneFilter.connect(this.droneGain);
      this.droneGain.connect(ctx.destination);
      this.droneOsc.start();
    }

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + 0.6);
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(this.isRaining ? 0.35 : 0.0, ctx.currentTime, 0.3);
    }
    this.enabled = true;
  }

  public stop(): void {
    if (!this.ctx || !this.masterGain) {
      this.enabled = false;
      return;
    }
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.35);
    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.08);
    }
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

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.34);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  }

  public playCue(type: 'switch' | 'drone' | 'cnc' | 'robot' | 'drawer'): void {
    if (!this.enabled) return;
    const map: Record<typeof type, number> = {
      switch: 740,
      drone: 440,
      cnc: 220,
      robot: 587,
      drawer: 330
    };
    this.playChime(map[type]);
  }

  public playFootstep(trot = false): void {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - this.lastStepTime < 0.09) return;
    this.lastStepTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(trot ? 155 : 118, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.045);

    gain.gain.setValueAtTime(trot ? 0.032 : 0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public setDroneAudio(rpmRatio: number, distanceFromCam: number): void {
    if (!this.ctx || !this.droneGain || !this.droneOsc) return;
    const now = this.ctx.currentTime;
    if (!this.enabled || rpmRatio <= 0.04) {
      this.droneGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }
    const distAtten = Math.max(0.2, Math.min(1, 5.5 / Math.max(2, distanceFromCam)));
    this.droneOsc.frequency.setTargetAtTime(75 + rpmRatio * 95, now, 0.08);
    this.droneGain.gain.setTargetAtTime(0.022 * rpmRatio * distAtten, now, 0.08);
  }
}

export const universeAudio = new UniverseAudioEngine();
