# Development Guide

## Setup

```bash
nvm install 24 && nvm use      # or any Node >= 22.12
corepack enable pnpm
pnpm install
pnpm exec playwright install chromium   # once, for e2e
```

## Daily loop

```bash
pnpm dev                 # http://localhost:5173 (F3 toggles the debug overlay)
pnpm test:watch          # Vitest watch mode
```

Before pushing: `pnpm format && pnpm lint && pnpm typecheck && pnpm test && pnpm build` (CI runs the same commands plus e2e).

Useful URLs: `/?duration=60` (short run), `/?stress=500` (horde test), `/?seed=1` (repeatable).

## Recipes

**Add an enemy.** Add an `EnemyDef` in `game-content/src/enemies.ts`, add a chibi spec with the same `sprite`
key in `game-assets/src/textures.ts`, and reference it from a wave in `stages.ts`. `pnpm test` validates the references.

**Add a passive.** Add an entry to `passives.ts`. It joins the upgrade pool automatically.

**Add a weapon that fits an existing kind.** Add a `WeaponDef` to `weapons.ts` and a texture for its `sprite`.

**Add a new weapon behaviour.** Extend `WeaponKind` in `game-core/src/types.ts`, add a `fireX` method in
`Simulation.updateWeapons`, then a headless test. Keep it allocation-free.

**Add a playable general.** Set `playable: true` on the `CharacterDef` once its weapon kind works. Unlock
rules are data.

**Add a platform capability.** Add an interface + web implementation in `platform-adapter`, inject it through
`GameServices` in `create-game.ts`. Scenes never touch `window` APIs directly except for keyboard shortcuts.

## Conventions

See [AGENTS.md](../AGENTS.md). In short: strict TS, data before code, no allocations in hot loops, seeded
randomness, ADR for each new dependency or boundary change.

## Troubleshooting

- `Vitest requires Node ^22.12` → wrong Node. Run `nvm use`.
- e2e "browser not found" → `pnpm exec playwright install chromium`.
- Port 4173 in use during e2e → stop the other `pnpm preview` (locally the running one is reused).
