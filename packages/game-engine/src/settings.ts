export type Quality = 'low' | 'high';

/** Runtime settings, overridable from the URL for testing, e.g. `?debug&duration=60&stress=500`. */
export interface GameSettings {
  debug: boolean;
  /** Stage duration override in seconds (short test runs). */
  durationSec?: number;
  /** Keep this many enemies alive (performance stress test). */
  stressEnemies?: number;
  seed?: number;
  quality: Quality;
}

export function readSettings(search: string, defaults: { debug: boolean; mobile: boolean }): GameSettings {
  const q = new URLSearchParams(search);
  const num = (k: string) => {
    const v = Number(q.get(k));
    return q.has(k) && Number.isFinite(v) && v > 0 ? v : undefined;
  };
  const quality = q.get('quality');
  return {
    debug: defaults.debug || q.has('debug'),
    durationSec: num('duration'),
    stressEnemies: num('stress'),
    seed: num('seed'),
    quality: quality === 'low' || quality === 'high' ? quality : defaults.mobile ? 'low' : 'high',
  };
}
