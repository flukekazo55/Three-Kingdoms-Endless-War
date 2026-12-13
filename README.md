# Three Kingdoms Survivors

A top-down horde-survival roguelite set in a fantasy take on the Romance of the Three Kingdoms.
You pick a general, survive waves of Yellow Turban rebels while your weapons attack automatically,
collect experience, choose upgrades, and defeat Zhang Jiao.

> Status: **Phase 1 prototype.** Seven playable generals and one stage. WebGL2 enables the 3D city view with a sprite fallback.

## Quick start

```bash
nvm use                 # Node 24 (see .nvmrc)
corepack enable pnpm    # pnpm 10, pinned in package.json
pnpm install
pnpm dev                # http://localhost:5173
```

Choose **Begin Journey**, use **← / →** to preview generals, then press **Enter** to fight.
**Esc** returns to the title from the roster. **How to play** opens the controls guide.

Use **WASD / arrow keys** to move, **Space** for the ultimate, **Esc / P** to pause and **1–3** to pick an upgrade.
On touch screens, drag anywhere to use the floating joystick. **F3** or **`** toggles the performance overlay.

## Commands

| Command          | What it does                                              |
| ---------------- | --------------------------------------------------------- |
| `pnpm dev`       | Vite dev server with hot reload                           |
| `pnpm build`     | Production build to `apps/web/dist`                       |
| `pnpm preview`   | Serve the production build on :4173                       |
| `pnpm lint`      | ESLint, including package-boundary rules                  |
| `pnpm typecheck` | `tsc` for every package                                   |
| `pnpm test`      | Vitest unit and headless gameplay tests                   |
| `pnpm test:e2e`  | Playwright on desktop and mobile emulation (builds first) |
| `pnpm format`    | Prettier                                                  |
| `pnpm portraits` | Render character stills and XP crystals from 3D models    |
| `pnpm art`       | Import optional static PNGs from `three_kingdoms_assets/` |

First e2e run: `pnpm exec playwright install chromium`.

## URL flags (any build)

| Flag           | Effect                                           |
| -------------- | ------------------------------------------------ |
| `?debug`       | Performance overlay + `window.__TKS__` test hook |
| `?duration=60` | Stage lasts 60 s instead of 10 min (waves scale) |
| `?stress=500`  | Keep 500 enemies alive (performance stress test) |
| `?seed=1`      | Deterministic run                                |
| `?quality=low` | Low graphics quality (default on mobile)         |

## Deploy (Vercel)

Settings live in [vercel.json](vercel.json): pnpm install, `pnpm build`, output `apps/web/dist`, and long
cache headers for hashed `/assets/*`.

1. On vercel.com: **Add New → Project →** import `Three-Kingdoms-Endless-War` from GitHub.
2. Keep **Root Directory** as the repo root. Build settings come from `vercel.json`.
3. Under **Settings → Environment Variables**, add `ENABLE_EXPERIMENTAL_COREPACK=1` so Vercel uses the pinned pnpm 10.
   Under **Settings → General → Node.js Version**, choose **24.x**.
4. Deploy. After that, every push to `main` deploys to production and every PR gets a preview URL.
   GitHub Actions CI still runs lint, typecheck, unit tests and e2e.

CLI alternative: `npx vercel` (preview) / `npx vercel --prod`.

## Documentation

- [Game design](docs/GAME_DESIGN.md) · [Art direction](docs/ART_DIRECTION.md) · [Roadmap and backlog](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md) · [Technical design](docs/TECHNICAL_DESIGN.md) · [Project structure](docs/PROJECT_STRUCTURE.md)
- [Development guide](docs/DEVELOPMENT_GUIDE.md) · [Testing strategy](docs/TESTING_STRATEGY.md) · [Performance guide](docs/PERFORMANCE_GUIDE.md) · [Asset pipeline](docs/ASSET_PIPELINE.md)
- [Architecture decision records](docs/adr/README.md)
- AI assistants: [AGENTS.md](AGENTS.md) (Codex) / [CLAUDE.md](CLAUDE.md) (Claude Code)
