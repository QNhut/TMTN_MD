/**
 * Gentle ambient music controller for the graduation invitation.
 * Supports either a user-supplied audio file URL or a built-in warm
 * Web Audio API starry celesta progression (opt-in on user interaction).
 */

const MELODY_FREQS_HZ = [
  293.66, // D4
  369.99, // F#4
  440.0,  // A4
  554.37, // C#5
  440.0,  // A4
  369.99, // F#4
  329.63, // E4
  493.88, // B4
  587.33, // D5
  493.88, // B4
  369.99, // F#4
  329.63, // E4
];

export class AmbientMusicController {
  private audioEl: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private intervalId: number | null = null;
  private stepIndex = 0;
  private playing = false;
  private readonly customAudioUrl: string | null;

  constructor(customAudioUrl: string | null) {
    this.customAudioUrl = customAudioUrl;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public async toggle(): Promise<boolean> {
    if (this.playing) {
      this.pause();
      return false;
    }
    await this.play();
    return this.playing;
  }

  public async play(): Promise<boolean> {
    if (this.playing) return true;

    if (this.customAudioUrl) {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.customAudioUrl);
        this.audioEl.loop = true;
        this.audioEl.preload = 'auto';
        this.audioEl.volume = 0.5;
      }
      try {
        await this.audioEl.play();
        this.playing = true;
        return true;
      } catch (err) {
        // If browser blocked autoplay prior to user gesture, don't fake playing state
        const errorName = err instanceof DOMException ? err.name : '';
        if (errorName === 'NotAllowedError') {
          return false;
        }
        // For actual media load/decode errors, fall through to synthesized chime
      }
    }

    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) {
      return false;
    }

    if (!this.audioCtx) {
      this.audioCtx = new AudioContextCtor();
    }
    if (this.audioCtx.state === 'suspended') {
      try {
        await this.audioCtx.resume();
      } catch {
        return false;
      }
    }
    if (this.audioCtx.state !== 'running') {
      return false;
    }

    this.playing = true;
    this.triggerSoftNote();
    this.intervalId = window.setInterval(() => {
      if (!this.playing) return;
      this.triggerSoftNote();
    }, 1450);
    return true;
  }

  public pause(): void {
    this.playing = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  public dispose(): void {
    this.pause();
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
    }
    this.audioEl = null;
  }

  private triggerSoftNote(): void {
    const ctx = this.audioCtx;
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const freq = MELODY_FREQS_HZ[this.stepIndex % MELODY_FREQS_HZ.length];
    this.stepIndex += 1;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    osc.connect(filter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.2);
    harmonic.stop(now + 2.2);
  }
}
