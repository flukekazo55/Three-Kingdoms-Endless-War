# Technical Design

## Simulation (`@tks/game-core`)

`Simulation` owns one run. Construct it with content, a character id, a stage id, and optional seed,
duration override, pool capacities and a stress target. `step(dt, input)` order:

1. `updatePlayer`: move, facing, invulnerability timer, regen
2. `spawn`: wave accumulators, stress top-up, boss at `elapsed >= duration`
3. `hash.build`: spatial hash over enemies (counting sort, typed arrays)
4. `updateEnemies`: chase, knockback decay, separation via hash, contact damage
5. `updateWeapons`: cooldowns, then `fireArc` (hash query plus angle test) or `fireProjectiles` (nearest target)
6. `updateProjectiles`: move, lifetime, hash query, pierce bookkeeping (`hits` Int32Array per projectile)
7. `updateGems`: magnet and collect
8. `compact` pools; resolve defeat, victory or level-up

Dead entities are flagged (`alive = false`) during the step and only removed in `compact()`, so the
hash's indices stay valid for the whole step.

**Status machine**: `running ⇄ paused`, `running → levelup → running`, `running → victory | defeat`.
`step()` is a no-op unless `running`.

**Fixed timestep**: `BattleScene` accumulates frame time and steps at 1/60 s, at most 5 steps per frame.
After that it drops the leftover time so a slow device doesn't spiral. Rendering isn't interpolated yet.
That is fine at 60 Hz and visible as slight judder on 120 Hz screens. Add interpolation if it matters.

**Determinism**: all randomness comes from a seeded `Rng` (mulberry32). Same seed + same inputs = same run.

## Content contracts

Types live in `game-core/src/types.ts` and data in `game-content`. `validateContent()` checks ids and
cross-references, and runs in unit tests. Wave windows are fractions (0–1) of stage duration, so test
durations keep the whole wave structure.

Weapon stats = `base` + the sum of `levels[0..level-2]` deltas, then scaled by player multipliers (`might`, `area`, `cooldown`).
Damage = `max(1, base × might − armor)`.

## Events

`Simulation.events` is a typed `Emitter`. Only low-frequency events are emitted. Per-kill and per-hit
effects are derived by the renderer from state (`hitFlash`, pool contents), so the hot loop stays allocation-free.

## Rendering (`@tks/game-engine`)

- `EntityRenderer` keeps one `Image` per pool slot, created lazily and reused. Each frame it positions
  visible entities, culls those outside `camera.worldView` plus a margin, sets `depth = y` for 2.5D
  overlap, and hides slots that weren't touched.
- Ground: a screen-sized `TileSprite` with scroll factor 0, whose tile offset follows the camera (infinite field).
- Slash effects: a small fixed ring of additive images faded by hand (no tweens in the hot path).

## UI (`@tks/game-ui`)

DOM over the canvas. Menus, level-up, pause and end screens are built with a tiny `h()` helper (text
nodes only, so no HTML injection). The HUD writes to the DOM only when its value key changes. Safe-area
insets come from `env(safe-area-inset-*)`.

## Platform (`@tks/platform-adapter`)

| Concern     | Interface / function | Web implementation                            | Capacitor plan                                 |
| ----------- | -------------------- | --------------------------------------------- | ---------------------------------------------- |
| Movement    | `InputSource`        | `KeyboardInput`, `VirtualJoystick`            | same (WebView) + gamepad source                |
| Persistence | `StorageProvider`    | `IndexedDBStorage` (fallback `MemoryStorage`) | IndexedDB works; optionally Preferences/SQLite |
| Audio       | `AudioManager`       | `WebAudioManager` (placeholder tones)         | same, or native audio plugin                   |
| Lifecycle   | `watchLifecycle`     | `visibilitychange`, `blur`, `pagehide`        | `@capacitor/app` pause/resume                  |
| Platform    | `detectPlatform`     | touch / coarse pointer / Capacitor flag       | same                                           |

The virtual joystick captures the active pointer and clears its movement on release, cancellation,
or loss of capture. The battle scene resets movement input on pause, level-up, run end and shutdown.

## Persistence

Key `save` in IndexedDB DB `three-kingdoms-survivors`. Stored data is untrusted: `normalizeSave()` validates
every field. `SaveData.version` exists for future migrations. Writes are fire-and-forget after each run;
failures are logged, not fatal.

## Settings and debug

`readSettings(location.search)` takes `debug`, `duration`, `stress`, `seed` and `quality`. With `debug`
on, the game shows an overlay (FPS, step ms, entity counts, drawn sprites, renderer) and installs
`window.__TKS__` (`state()`, `grantXp(n)`, `save()`) for e2e tests and console poking.
