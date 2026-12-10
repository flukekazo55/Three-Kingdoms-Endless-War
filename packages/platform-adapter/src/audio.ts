export type SfxId = 'hit' | 'hurt' | 'levelup' | 'pickup' | 'victory' | 'defeat';

/** Sound effects / music facade. Placeholder blips now; real assets plug in behind the same API. */
export interface AudioManager {
  play(id: SfxId): void;
  muted: boolean;
  /** Browsers require a user gesture before audio can start. */
  unlock(): void;
  /** Loops the file at `url` as background music, replacing the current track; `undefined` stops it. */
  music(url: string | undefined): void;
  setMusicPaused(paused: boolean): void;
  /** 0..1, applied live to the playing track and to later ones. */
  setMusicVolume(volume: number): void;
  /** 0..1 for sound effects; 0 silences them. */
  setSfxVolume(volume: number): void;
}

const TONES: Record<SfxId, [freq: number, dur: number]> = {
  hit: [220, 0.04],
  hurt: [110, 0.12],
  levelup: [660, 0.25],
  pickup: [880, 0.03],
  victory: [523, 0.6],
  defeat: [98, 0.6],
};

/** Element volume at the slider's 100 %: music sits under the effects instead of over them. */
const MUSIC_LEVEL = 0.25;

export class WebAudioManager implements AudioManager {
  muted = false;
  private ctx?: AudioContext;
  private lastPlay: Partial<Record<SfxId, number>> = {};
  private track?: HTMLAudioElement;
  private musicVolume = 1;
  private sfxVolume = 1;

  unlock(): void {
    this.ctx ??= new AudioContext();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  music(url: string | undefined): void {
    this.track?.pause();
    this.track = undefined;
    if (!url || this.muted) return;
    // A streamed <audio> element: a multi-minute track would be tens of MB decoded into an AudioBuffer.
    this.track = new Audio(url);
    this.track.loop = true;
    this.track.volume = MUSIC_LEVEL * this.musicVolume;
    this.setMusicPaused(false);
  }

  setMusicPaused(paused: boolean): void {
    if (paused) this.track?.pause();
    else this.track?.play().catch(() => undefined); // refused before a user gesture: the next track change retries
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = volume;
    if (this.track) this.track.volume = MUSIC_LEVEL * volume;
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = volume;
  }

  play(id: SfxId): void {
    const ctx = this.ctx;
    if (this.muted || this.sfxVolume === 0 || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - (this.lastPlay[id] ?? -1) < 0.05) return; // rate-limit spammy sounds
    this.lastPlay[id] = now;
    const [freq, dur] = TONES[id];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }
}
