# Architecture

## Principle: simulation and presentation are separate

```
             ┌────────────────────── apps/web (Vite entry, index.html) ──────────────────────┐
             │                         createGame({ parent, dev })                            │
             └───────────────────────────────────┬────────────────────────────────────────────┘
                                                 │
┌────────────────────────────────────── @tks/game-engine (Phaser 4) ─────────────────────────────────────┐
│  BootScene → MenuScene → BattleScene         EntityRenderer (3D models + effects)              │
│  composition root: builds GameServices, fixed-timestep loop, wires sim events → UI/audio/camera       │
└──────┬───────────────┬─────────────────┬──────────────────┬───────────────────┬────────────────────────┘
       │               │                 │                  │                   │
 @tks/game-core   @tks/game-content  @tks/game-ui      @tks/platform-adapter  @tks/game-assets
 pure TS sim      data: characters,  DOM HUD, menus,   keyboard, joystick,    placeholder texture
 rules, pools,    weapons, enemies,  level-up, pause,  IndexedDB storage,     generation, texture
 spatial hash,    passives, stages   debug overlay     audio, lifecycle,      keys
 save/unlocks                                          platform detection
       │
 @tks/shared  (Rng, Emitter, Vec2 math)
```

**Data flow per frame**

1. `platform-adapter` input sources → `CombinedInput.read()` → `MoveInput {x, y}` (unit length).
2. `BattleScene.update` runs `Simulation.step(1/60, input)` 0–5 times (fixed timestep accumulator).
3. `Simulation` mutates its state and emits low-frequency events (`levelUp`, `weaponFired`,
   `playerHurt`, `bossSpawned`, `runEnded`).
4. `EntityRenderer.render()` updates pooled effects and visible units. `BattleWorld` samples the rigs,
   then draws the city and crowd when Phaser finishes following the player. Browsers without WebGL2
   use the sprite view. See [ADR 0009](adr/0009-3d-battle-view.md).
5. `GameUI.updateHud()` updates the DOM only when a displayed value changed.

## Why this shape

- **Testable**: the full gameplay loop runs headless in Vitest (see `content.test.ts`), deterministically with a seed.
- **Portable**: `game-core` has no DOM types (`lib: ES2023`). It can run in a Web Worker, on a
  server for validation or replays, or under another renderer.
- **Data-driven**: adding a general, weapon variant, enemy or stage is a data edit checked by `validateContent`.
- **Native-ready**: platform concerns sit behind small interfaces (`InputSource`, `StorageProvider`,
  `AudioManager`, `watchLifecycle`, `detectPlatform`). Capacitor implementations can replace them without touching the game.

## Boundaries

Enforced by two things: ESLint `no-restricted-imports` blocks Phaser and `@tks` presentation
packages in `shared`, `game-core` and `game-content`, and per-package `lib` settings (no DOM in pure packages).
See the table in [AGENTS.md](../AGENTS.md).

## ECS-inspired, not a full ECS

Entities are plain structs in fixed-capacity pools (`Pool<Enemy>`, `Pool<Projectile>`, `Pool<Gem>`).
Systems are private methods on `Simulation` that each run one pass over a pool. That gives the
cache-friendly, allocation-free iteration of an ECS without archetype or component-query machinery that
the current entity count doesn't need. When a system grows past roughly 150 lines, or a second simulation
mode needs a different system order, move systems into `game-core/src/systems/*.ts` as free functions over a `World`.
See [ADR 0003](adr/0003-pure-ts-simulation.md).

## Extension points (designed, not built)

| Feature                                              | Where it plugs in                                                                                                           |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Weapon evolution                                     | `WeaponDef.evolution` (type defined); add data, validate refs, exclude targets from the new-weapon pool, offer at max level |
| New weapon behaviours (chain lightning, orbit, aura) | new `WeaponKind` + one `fireX` method in `Simulation`                                                                       |
| Ranged / special enemy AI (archers)                  | new `EnemyBehavior` + branch in `updateEnemies`; enemy projectiles reuse `Pool<Projectile>` with a `hostile` flag           |
| General recruitment, army summoning, formations      | allied units = a new pool + system; formations = offsets data                                                               |
| Strategist skills                                    | active abilities: a cooldown + effect def, triggered by an input action                                                     |
| Faction bonuses, relationships                       | modifiers applied in `applyPassives` from `CharacterDef.faction` + roster data                                              |
| Equipment, talent trees                              | more `PlayerStats` modifiers from `SaveData`, applied when the run starts                                                   |
| Achievements                                         | subscribe to `Simulation.events` + `RunResult`; persist in `SaveData`                                                       |
| Cloud save (Phase 3)                                 | a `StorageProvider` implementation backed by the API; keep `normalizeSave` at the boundary                                  |
