# Testing Strategy

## Layers

| Layer              | Tool        | Location                           | What it proves                                                                                                              |
| ------------------ | ----------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Unit               | Vitest      | `packages/*/src/*.test.ts`         | Pool, spatial hash, rules, upgrades, save/unlock logic                                                                      |
| Content validation | Vitest      | `game-content/src/content.test.ts` | All ids and references in shipped data resolve                                                                              |
| Headless gameplay  | Vitest      | `game-content/src/content.test.ts` | Loop works without a renderer: move, spawn, kill, XP, level-up halts sim, pause, boss, defeat, 500-enemy stress             |
| End-to-end         | Playwright  | `tests/e2e/*.spec.ts`              | Real build in Chromium, desktop and Pixel 7 emulation: menu, keyboard/touch movement, kills, level-up UI, pause and restart |
| Static             | tsc, ESLint | all                                | Types, boundary rules (pure packages can't import Phaser or UI)                                                             |

## Principles

- Gameplay rules are tested headlessly with a **seeded** `Simulation`. Never test rules through Phaser.
- E2E checks behaviour through `window.__TKS__` (`?debug`), never pixels. It runs against
  `pnpm build && pnpm preview`, so it tests what ships.
- The stress test asserts correctness only. Timing is printed, not asserted, to avoid flaky CI.
- Each bug fix adds a test at the lowest layer that can reproduce it.

## Commands

```bash
pnpm test            # all Vitest suites
pnpm test:watch
pnpm test:e2e        # builds, serves on :4173, runs desktop + mobile projects
pnpm exec playwright test --project=desktop --headed   # watch it play
```

## Gaps (known)

- `IndexedDBStorage`, `KeyboardInput` and `VirtualJoystick` have no unit tests. They are covered by e2e only.
- No visual regression tests. Add them after real art lands, if needed.
- No real-device runs yet (Phase 2: BrowserStack or devices).
