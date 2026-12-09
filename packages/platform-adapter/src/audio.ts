export type SfxId = 'hit' | 'hurt' | 'levelup' | 'pickup' | 'victory' | 'defeat';

/** Sound effects / music facade. Placeholder blips now; real assets plug in behind the same API. */
export interface AudioManager {
  play(id: SfxId): void;
  muted: boolean;
  /** Browsers require a user gesture before audio can start. */
  unlock(): void;
}

const TONES: Record<SfxId, [freq: number, dur: number]> = {
  hit: [220, 0.04],
  hurt: [110, 0.12],
  levelup: [660, 0.25],
  pickup: [880, 0.03],
  victory: [523, 0.6],
  defeat: [98, 0.6],
};

export class WebAudioManager implements AudioManager {
  muted = false;
  private ctx?: AudioContext;
  private lastPlay: Partial<Record<SfxId, number>> = {};

  unlock(): void {
    this.ctx ??= new AudioContext();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  play(id: SfxId): void {
    const ctx = this.ctx;
    if (this.muted || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - (this.lastPlay[id] ?? -1) < 0.05) return; // rate-limit spammy sounds
    this.lastPlay[id] = now;
    const [freq, dur] = TONES[id];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }
}
