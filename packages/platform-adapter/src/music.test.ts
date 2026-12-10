import { describe, expect, it } from 'vitest';
import { SONGS, flatten, noteHz } from './music';

describe('songs', () => {
  it('parses note names', () => {
    expect(noteHz('A4')).toBeCloseTo(440);
    expect(noteHz('D2')).toBeCloseTo(73.42, 1);
    expect(noteHz('F#4')).toBeCloseTo(369.99, 1);
  });

  for (const [id, song] of Object.entries(SONGS)) {
    it(`${id}: every section's melody, bass and drums line up`, () => {
      for (const [name, s] of Object.entries(song.sections)) {
        const melody = s.melody.replaceAll(' ', '');
        expect(melody, name).toMatch(/^[0-9.][0-9.-]*$/); // a section never opens on a hold
        expect(melody.length, name).toBe(s.bass.length * 8);
        for (const c of melody) if (c >= '0' && c <= '9') expect(Number(c)).toBeLessThan(song.scale.length);
        for (const n of s.bass) expect(noteHz(n)).toBeGreaterThan(20);
      }
      for (const n of song.scale) expect(noteHz(n)).toBeGreaterThan(20);
      for (const bar of [song.taiko, song.snare, song.block]) expect(bar).toMatch(/^[x.]{8}$/);
    });

    it(`${id}: loops for about two minutes`, () => {
      const bars = flatten(song).bass.length;
      const seconds = (bars * 4 * 60) / song.bpm;
      expect(seconds).toBeGreaterThan(100);
    });
  }
});
