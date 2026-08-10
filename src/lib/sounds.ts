type SoundType = "shuffle" | "lift" | "correct" | "tick" | "tock";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private tickAlternate = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  play(type: SoundType) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    switch (type) {
      case "shuffle":
        this.playShuffle(ctx);
        break;
      case "lift":
        this.playLift(ctx);
        break;
      case "correct":
        this.playCorrect(ctx);
        break;
      case "tick":
        this.playTick(ctx, 880, 0.12);
        break;
      case "tock":
        this.playTick(ctx, 440, 0.16);
        break;
    }
  }

  playTickTock(secondsLeft: number) {
    if (this.muted) return;
    const urgent = secondsLeft <= 2;
    this.play(this.tickAlternate ? "tock" : "tick");
    this.tickAlternate = !this.tickAlternate;
    if (urgent) {
      setTimeout(() => {
        if (!this.muted) this.play(this.tickAlternate ? "tock" : "tick");
      }, 280);
    }
  }

  resetTickTock() {
    this.tickAlternate = false;
  }

  private playShuffle(ctx: AudioContext) {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "square";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.06);

    filter.type = "bandpass";
    filter.frequency.value = 400;
    filter.Q.value = 2;

    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.09);

    const noise = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.3;
    }
    noise.buffer = buffer;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.06, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    noise.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(t);
  }

  private playLift(ctx: AudioContext) {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.18);

    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  private playCorrect(ctx: AudioContext) {
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = t + i * 0.1;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  private playTick(ctx: AudioContext, freq: number, volume: number) {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }
}

export const soundEngine = new SoundEngine();
