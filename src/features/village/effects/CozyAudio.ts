type Sound = "snow" | "wood" | "glass" | "thud";

class CozyAudioEngine {
  private context: AudioContext | null = null;

  unlock() {
    if (typeof window === "undefined") return;
    try {
      const AudioContextClass = window.AudioContext
        ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      this.context ??= new AudioContextClass();
      if (this.context.state === "suspended") void this.context.resume().catch(() => undefined);
    } catch {
      this.context = null;
    }
  }

  play(sound: Sound) {
    if (!this.context) return;
    const ctx = this.context;
    try {
      if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
      const now = ctx.currentTime;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      const settings: Record<Sound, { frequency: number; duration: number; wave: OscillatorType }> = {
        snow: { frequency: 240, duration: 0.1, wave: "triangle" },
        wood: { frequency: 112, duration: 0.22, wave: "sine" },
        glass: { frequency: 880, duration: 0.35, wave: "sine" },
        thud: { frequency: 76, duration: 0.12, wave: "triangle" },
      };
      const soundSettings = settings[sound];
      oscillator.type = soundSettings.wave;
      oscillator.frequency.setValueAtTime(soundSettings.frequency, now);
      if (sound === "snow") oscillator.frequency.exponentialRampToValueAtTime(90, now + 0.1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(sound === "glass" ? 0.025 : 0.045, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + soundSettings.duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + soundSettings.duration + 0.02);
    } catch {
      this.context = null;
    }
  }

  dispose() {
    if (this.context) void this.context.close().catch(() => undefined);
    this.context = null;
  }
}

export const cozyAudio = new CozyAudioEngine();
export type { Sound };
