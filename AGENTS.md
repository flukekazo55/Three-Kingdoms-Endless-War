# Agent Rules (Codex, Claude Code, any AI assistant)

This file is the single source of truth for AI-assisted development. `CLAUDE.md` imports it.

## Project in one paragraph

Three Kingdoms Survivors is a horde-survival roguelite (TypeScript, Phaser 4, Vite, pnpm monorepo).
The whole run is simulated in **pure TypeScript** (`@tks/game-core`). Phaser only draws it. Content
(characters, weapons, enemies, stages) is **data** in `@tks/game-content`. Read
`docs/ARCHITECTURE.md` before changing package boundaries.

## Environment

- Node 24 (`.nvmrc`), pnpm 10 via corepack (`corepack enable pnpm`).
- Before saying a change is done, run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
  Run `pnpm test:e2e` when scenes, UI or input change.
- Never claim a command passed unless you ran it and saw it pass.

## Hard boundaries (lint-enforced where possible)

| Package            | May import                         | Must not import                                             |
| ------------------ | ---------------------------------- | ----------------------------------------------------------- |
| `shared`           | nothing                            | anything                                                    |
| `game-core`        | `shared`                           | Phaser, DOM, `window`, timers, any `@tks/*` except `shared` |
| `game-content`     | `game-core` (types), `shared`      | Phaser, DOM                                                 |
| `platform-adapter` | `shared`, browser APIs             | Phaser, `game-engine`                                       |
| `game-ui`          | `game-core` (types), `shared`, DOM | Phaser                                                      |
| `game-assets`      | Phaser, `shared`                   | gameplay logic                                              |
| `game-engine`      | everything above                   | gameplay rules (put them in `game-core`)                    |
| `apps/web`         | `game-engine`, `platform-adapter`  | game logic                                                  |

`game-core`, `game-content` and `shared` compile with `lib: ["ES2023"]` (no DOM), so browser APIs fail typecheck.

## Coding rules

- TypeScript strict, `noUncheckedIndexedAccess`. No `any` unless at a trust boundary with a comment.
- New gameplay = new **data** first. Add code to `game-core` only when data can't express it
  (e.g. a new `WeaponKind`). Then extend `validateContent` for any new reference.
- Hot loop (`Simulation.step`, `EntityRenderer.render`): no allocations (no closures, array literals,
  spread, `map`/`filter`, template strings). Use pools and preallocated scratch arrays.
- Simulation is deterministic: use the injected `Rng`, never `Math.random()` or `Date.now()` in `game-core`.
- Composition over inheritance. No new abstraction until there is a second user of it.
- No new runtime dependency without an ADR in `docs/adr/`.
- Comments explain _why_, briefly. Known limits get `// shortcut: <limit>, <when to upgrade>`.
- Assets: original work only. Never copy models, textures, logos or designs from TS3 Saga Online or other games.

## Tests

- Rules and systems: Vitest, headless, seeded (`packages/*/src/*.test.ts`).
- Player-visible flows: Playwright (`tests/e2e`) against the production build, through the
  `window.__TKS__` debug hook (`?debug`). Don't assert on pixels.

## Workflow

- Small, reviewable changes. Update the relevant doc in `docs/` in the same change.
- Significant technical decisions get an ADR (`docs/adr/NNNN-title.md`).
- Do not commit or push unless asked.
