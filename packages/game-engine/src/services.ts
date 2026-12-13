import type { ContentDB, SaveData, Simulation } from '@tks/game-core';
import type { GameUI } from '@tks/game-ui';
import type { AudioManager, CombinedInput, PlatformInfo, StorageProvider } from '@tks/platform-adapter';
import type { CityKit } from './render/city/city-kit';
import type { Motion } from './render/city/motion';
import type { GameSettings } from './settings';

export const SAVE_KEY = 'save';

/** Everything scenes need, injected once at startup (no globals, easy to fake in tests). */
export interface GameServices {
  content: ContentDB;
  settings: GameSettings;
  platform: PlatformInfo;
  storage: StorageProvider;
  audio: AudioManager;
  input: CombinedInput;
  ui: GameUI;
  save: SaveData;
  /** The running simulation, exposed for the debug hook. */
  currentSim?: Simulation;
  cityKit?: CityKit;
  currentMotion?: Motion;
}

export function persistSave(s: GameServices): void {
  s.storage.set(SAVE_KEY, s.save).catch((err) => console.error('Failed to save progress', err));
}
