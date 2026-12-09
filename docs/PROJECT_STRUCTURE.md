# Project Structure

```
.
├── apps/
│   └── web/                     Vite app: index.html + main.ts → createGame(). The only deployable today.
├── packages/
│   ├── shared/                  Rng, Emitter, Vec2 helpers. Zero deps.
│   ├── game-core/               Pure TS simulation. No DOM, no Phaser.
│   │   └── src/
│   │       ├── types.ts         Content contracts (CharacterDef, WeaponDef, EnemyDef, StageDef, …)
│   │       ├── simulation.ts    Simulation class: state + systems + status machine
│   │       ├── pool.ts          Fixed-capacity object pool with stable slots
│   │       ├── spatial-hash.ts  Typed-array spatial hash for an unbounded world
│   │       ├── rules.ts         XP curve, damage, weapon level stats, passives
│   │       ├── upgrades.ts      Level-up choice rolling
│   │       ├── meta.ts          SaveData, run results, character unlocks
│   │       └── validate.ts      Content reference checks
│   ├── game-content/            Data: characters, weapons, passives, enemies, stages (+ gameplay tests)
│   ├── game-engine/             Phaser 4 adapter
│   │   └── src/
│   │       ├── create-game.ts   Composition root and debug hook
│   │       ├── scenes/          boot, menu, battle
│   │       ├── render/          EntityRenderer (sim → sprites)
│   │       ├── services.ts      GameServices injected into scenes
│   │       └── settings.ts      URL-driven runtime settings
│   ├── game-ui/                 DOM HUD, menus, level-up, pause, end, debug overlay
│   ├── game-assets/             assets/ (processed art PNGs), art manifest, placeholder generation
│   └── platform-adapter/        Input, storage, audio, lifecycle, platform detection
├── tests/
│   └── e2e/                     Playwright specs (desktop + mobile emulation)
├── tools/sprites/              process-art.mjs: source art → game sprites (`pnpm art`)
├── three_kingdoms_assets/       Source art (gitignored)
├── docs/                        Design + engineering docs, adr/ for decisions
├── .github/workflows/           ci.yml (validate + e2e); deploys run on Vercel (vercel.json)
├── AGENTS.md / CLAUDE.md        AI assistant rules
└── package.json, pnpm-workspace.yaml, tsconfig.base.json, eslint.config.js, vitest.config.ts, playwright.config.ts
```

## Package conventions

- Packages are **source-only**: `exports` points at `src/index.ts`, and there's no per-package build. Vite,
  Vitest and `tsc` (bundler resolution) consume TypeScript directly. See [ADR 0002](adr/0002-pnpm-monorepo-source-packages.md).
- Each package has `typecheck: tsc -p tsconfig.json` (noEmit). Pure packages use `lib: ["ES2023"]`.
- Unit tests sit next to the code as `*.test.ts`.

## Planned, intentionally not scaffolded

| Path                      | Phase | Purpose                                                                                |
| ------------------------- | ----- | -------------------------------------------------------------------------------------- |
| `apps/mobile/`            | 2     | Capacitor shell; `webDir` → `../web/dist`. No game code.                               |
| `apps/api/`               | 3     | NestJS service: accounts, cloud save, leaderboards (PostgreSQL; Redis only if needed). |
| `packages/api-contracts/` | 3     | Shared DTO types between client and API.                                               |
| `tools/atlas/`            | 1–2   | Texture-packing script for rendered sprite sheets.                                     |

Create these when their phase starts, not before.
