export type MusicId = 'battle' | 'boss';

/** A run of bars that share a drum level; songs are built by playing sections in `order`. */
export interface Section {
  /** One char per eighth note: a digit starts a note (indexing the song's scale), '-' holds it, '.' rests. Spaces are only for reading. */
  melody: string;
  /** Bass root per bar; the pluck arpeggiates the same root. */
  bass: string[];
  /** 0 = no percussion (breakdown), 1 = downbeat taiko and woodblock, 2 = full kit. */
  drums: 0 | 1 | 2;
  /** Gong on the section's first beat. */
  gong?: boolean;
}

/** An original loop, written as data and synthesized live: no audio files to ship or license. */
export interface Song {
  bpm: number;
  scale: string[];
  sections: Record<string, Section>;
  /** Section letters in play order; the loop restarts after the last. */
  order: string;
  /** One bar of eighths, 'x' = hit, repeated every bar at drum level 2. */
  taiko: string;
  snare: string;
  block: string;
  lead: OscillatorType;
}

const REST4 = '........ ........ ........ ........';

// Chinese pentatonic modes: D gong (bright, heroic) for the battle, A yu (minor) for the boss.
// Each section ends with a taiko roll into the next, and the order mixes the themes so a loop runs ~2 minutes.
export const SONGS: Record<MusicId, Song> = {
  battle: {
    bpm: 112,
    scale: ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5'],
    sections: {
      I: { melody: REST4, bass: ['D2', 'D2', 'B1', 'A1'], drums: 1 },
      A: {
        melody: '5-5-6-7- 8---7-6- 5-6-5-3- 4------- 5-5-6-7- 8---9-8- 7-6-5-6- 5-------',
        bass: ['D2', 'D2', 'B1', 'A1', 'D2', 'D2', 'A1', 'D2'],
        drums: 2,
        gong: true,
      },
      B: {
        melody: '8-8-7-8- 9---8-7- 6-7-8-6- 5---3--- 4-5-6-4- 3---2-3- 4-3-2-1- 0-------',
        bass: ['B1', 'B1', 'A1', 'D2', 'G1', 'A1', 'A1', 'D2'],
        drums: 2,
      },
      C: {
        melody: '3---2-3- 5------- 4---3-2- 3------- 2---3-5- 6---5-4- 3---2-1- 2-------',
        bass: ['B1', 'B1', 'G1', 'A1', 'D2', 'B1', 'A1', 'A1'],
        drums: 1,
      },
      D: {
        melody: '8-9-8-7- 8---5--- 7-8-7-6- 7---3--- 6-7-8-9- 9---8-7- 8-7-6-7- 5-------',
        bass: ['D2', 'D2', 'A1', 'A1', 'B1', 'G1', 'A1', 'D2'],
        drums: 2,
        gong: true,
      },
      E: {
        melody: '5------- ........ 6------- ........ 7---6--- 5---3--- 4------- 3-------',
        bass: ['B1', 'B1', 'G1', 'G1', 'B1', 'A1', 'G1', 'A1'],
        drums: 0,
      },
    },
    order: 'IABCADEBD',
    taiko: 'x...x...',
    snare: '......x.',
    block: '.x.x.x.x',
    lead: 'triangle',
  },
  boss: {
    bpm: 144,
    scale: ['A3', 'C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5'],
    sections: {
      I: { melody: REST4, bass: ['A1', 'A1', 'G1', 'E1'], drums: 2, gong: true }, // the boss walks in on full drums
      A: {
        melody: '5.5.6-5- 4.4.3-2- 3.3.4-5- 6---5--- 8.8.7-6- 7.7.6-5- 4-5-6-7- 5-------',
        bass: ['A1', 'A1', 'G1', 'G1', 'F1', 'F1', 'E1', 'E1'],
        drums: 2,
        gong: true,
      },
      B: {
        melody: '5-6-8-9- 8---7-6- 5-4-3-4- 5---0--- 3-4-5-3- 2-3-4-2- 1-2-3-1- 0-------',
        bass: ['A1', 'A1', 'G1', 'G1', 'F1', 'G1', 'A1', 'A1'],
        drums: 2,
      },
      C: {
        melody: '5.5.5.6. 5.4.3... 5.5.5.7. 6-5-4--- 8.8.8.9. 8.7.6... 7.6.5.4. 3-------',
        bass: ['A1', 'A1', 'A1', 'A1', 'F1', 'F1', 'G1', 'E1'],
        drums: 2,
        gong: true,
      },
      D: {
        melody: '0------- 1------- 2---1--- 0------- 3------- 4---3--- 2---1--- 3-------',
        bass: ['A1', 'A1', 'F1', 'F1', 'C2', 'G1', 'F1', 'E1'],
        drums: 1,
      },
      E: {
        melody: '9-8-7-8- 9---8--- 7-6-5-6- 7---5--- 8-9-8-7- 6-5-6-7- 8---7--- 5-------',
        bass: ['A1', 'G1', 'F1', 'G1', 'A1', 'F1', 'E1', 'A1'],
        drums: 2,
        gong: true,
      },
    },
    order: 'IABCDAECB',
    taiko: 'x..xx.x.',
    snare: '..x...x.',
    block: 'xxxxxxxx',
    lead: 'sawtooth',
  },
};

/** The song unrolled bar by bar, in play order. */
export function flatten(song: Song): { melody: string; bass: string[]; drums: number[]; gong: boolean[]; lastBar: boolean[] } {
  let melody = '';
  const bass: string[] = [];
  const drums: number[] = [];
  const gong: boolean[] = [];
  const lastBar: boolean[] = [];
  for (const id of song.order) {
    const s = song.sections[id];
    if (!s) throw new Error(`unknown section "${id}"`);
    melody += s.melody.replaceAll(' ', '');
    s.bass.forEach((note, i) => {
      bass.push(note);
      drums.push(s.drums);
      gong.push(i === 0 && s.gong === true);
      lastBar.push(i === s.bass.length - 1);
    });
  }
  return { melody, bass, drums, gong, lastBar };
}

const PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function noteHz(name: string): number {
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  if (!m) throw new Error(`bad note "${name}"`);
  const midi = 12 * (Number(m[3]) + 1) + PITCH[m[1]!]! + (m[2] ? 1 : 0);
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Pluck pattern over the bar's root, in semitones: root, fifth and octaves only, so it fits any pentatonic bar. */
const ARP = [0, 7, 12, 7, 0, 7, 12, 19];
const VOLUME = 0.35;
const LOOKAHEAD = 0.2;

/** Schedules a `Song` a little ahead of the audio clock, the usual Web Audio sequencer pattern. */
export class MusicPlayer {
  private readonly out: GainNode;
  private readonly echo: DelayNode;
  private readonly noise: AudioBuffer;
  private readonly melody: string;
  private readonly scale: number[];
  private readonly bass: number[];
  private readonly drums: number[];
  private readonly gongs: boolean[];
  private readonly lastBar: boolean[];
  private timer?: ReturnType<typeof setInterval>;
  private step = 0;
  private volume = 1;
  private nextTime = 0;

  constructor(
    private readonly ctx: BaseAudioContext,
    private readonly song: Song,
    destination: AudioNode,
  ) {
    const flat = flatten(song);
    this.melody = flat.melody;
    this.scale = song.scale.map(noteHz);
    this.bass = flat.bass.map(noteHz);
    this.drums = flat.drums;
    this.gongs = flat.gong;
    this.lastBar = flat.lastBar;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(destination);
    // a short feedback echo gives the lead some hall without a reverb impulse
    this.echo = ctx.createDelay();
    this.echo.delayTime.value = (60 / song.bpm) * 0.75;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    this.echo.connect(feedback).connect(this.echo);
    this.echo.connect(this.out);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  start(): void {
    if (this.timer !== undefined) return;
    const now = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(VOLUME * this.volume, now, 0.05);
    this.nextTime = now + 0.05;
    this.timer = setInterval(() => this.scheduleUntil(this.ctx.currentTime + LOOKAHEAD), 40);
    this.scheduleUntil(now + LOOKAHEAD);
  }

  /** 0..1 on top of the mix level; takes effect at once while playing. */
  setVolume(volume: number): void {
    this.volume = volume;
    if (this.timer !== undefined) this.out.gain.setTargetAtTime(VOLUME * volume, this.ctx.currentTime, 0.03);
  }

  pause(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }

  stop(): void {
    this.pause();
    setTimeout(() => this.out.disconnect(), 500); // let the fade finish
  }

  /** Schedules every step up to `end` (audio-clock seconds); also renders offline previews. */
  scheduleUntil(end: number): void {
    const dt = 30 / this.song.bpm; // one eighth note
    if (this.nextTime < this.ctx.currentTime) this.nextTime = this.ctx.currentTime; // throttled timer: skip, don't burst
    while (this.nextTime < end) {
      this.playStep(this.step, this.nextTime, dt);
      this.step = (this.step + 1) % this.melody.length;
      this.nextTime += dt;
    }
  }

  /** For offline rendering: fade in immediately instead of via `start()`. */
  unmute(): void {
    this.out.gain.value = VOLUME;
  }

  private playStep(i: number, t: number, dt: number): void {
    const { song } = this;
    const bar = Math.floor(i / 8);
    const beat = i % 8;
    const root = this.bass[bar]!;
    const c = this.melody[i]!;
    if (c >= '0' && c <= '9') {
      let len = 1;
      while (this.melody[i + len] === '-') len++;
      this.lead(t, this.scale[Number(c)]!, len * dt);
    }
    if (beat % 2 === 0) this.bassNote(t, root, dt * 1.8);
    this.pluck(t, root * 4 * 2 ** (ARP[beat]! / 12));
    const drums = this.drums[bar]!;
    if (song.taiko[beat] === 'x' && (drums === 2 || (drums === 1 && beat === 0))) this.taiko(t, 1);
    if (drums === 2 && song.snare[beat] === 'x') this.snare(t);
    if (drums >= 1 && song.block[beat] === 'x') this.block(t);
    if (beat === 0 && this.gongs[bar]) this.gong(t);
    if (drums >= 1 && this.lastBar[bar] && beat >= 4) this.taiko(t + dt / 2, 0.6); // roll into the next section
  }

  private gain(t: number, peak: number, attack: number, hold: number, release: number, to: AudioNode = this.out): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    g.connect(to);
    return g;
  }

  private osc(type: OscillatorType, f: number, t: number, dur: number, to: AudioNode): OscillatorNode {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.connect(to);
    o.start(t);
    o.stop(t + dur);
    return o;
  }

  private noiseBurst(t: number, dur: number, filter: BiquadFilterType, freq: number, to: AudioNode): void {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freq;
    src.connect(f).connect(to);
    src.start(t);
    src.stop(t + dur);
  }

  /** Erhu/dizi-like voice: filtered, with a slow vibrato and an echo send. */
  private lead(t: number, f: number, dur: number): void {
    const g = this.gain(t, 0.11, 0.04, Math.max(0, dur - 0.1), 0.18);
    g.connect(this.echo);
    const lp = this.ctx.createBiquadFilter();
    lp.frequency.value = 2400;
    lp.connect(g);
    const o = this.osc(this.song.lead, f, t, dur + 0.3, lp);
    const depth = this.ctx.createGain();
    depth.gain.value = f * 0.007;
    this.osc('sine', 5.5, t, dur + 0.3, depth); // vibrato LFO
    depth.connect(o.frequency);
  }

  private bassNote(t: number, f: number, dur: number): void {
    this.osc('triangle', f, t, dur + 0.1, this.gain(t, 0.3, 0.01, dur * 0.6, dur * 0.4));
  }

  /** Guzheng-like pluck. */
  private pluck(t: number, f: number): void {
    this.osc('triangle', f, t, 0.45, this.gain(t, 0.05, 0.005, 0, 0.4));
  }

  private taiko(t: number, amp: number): void {
    const o = this.osc('sine', 120, t, 0.5, this.gain(t, 0.7 * amp, 0.005, 0, 0.45));
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.3);
    this.noiseBurst(t, 0.06, 'lowpass', 700, this.gain(t, 0.25 * amp, 0.002, 0, 0.05));
  }

  private snare(t: number): void {
    this.noiseBurst(t, 0.15, 'bandpass', 1800, this.gain(t, 0.22, 0.002, 0, 0.12));
    this.osc('triangle', 330, t, 0.08, this.gain(t, 0.08, 0.002, 0, 0.06));
  }

  /** Woodblock tick. */
  private block(t: number): void {
    this.osc('sine', 1250, t, 0.06, this.gain(t, 0.05, 0.001, 0, 0.04));
  }

  /** Inharmonic partials with a long tail. */
  private gong(t: number): void {
    for (const f of [98, 147.3, 211, 288]) this.osc('sine', f, t, 3.6, this.gain(t, 0.05, 0.01, 0, 3.5));
    this.noiseBurst(t, 1.5, 'bandpass', 400, this.gain(t, 0.06, 0.005, 0, 1.4));
  }
}
