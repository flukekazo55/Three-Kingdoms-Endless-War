# Performance Guide

Targets (engineering goals, not guarantees): **60 FPS desktop, 30–60 FPS mobile, 300–500 active enemies.**

## What's in place

| Technique                  | Where                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------- |
| Object pooling             | `Pool<T>` for enemies, projectiles, gems; renderer reuses one image per slot          |
| Spatial hashing            | `SpatialHash`: typed arrays, counting-sort rebuild each step, dedup by stamp          |
| Fixed timestep             | 60 Hz, max 5 steps/frame, then drop time                                              |
| No allocation in hot loops | Preallocated scratch arrays; events only for rare things                              |
| Camera culling             | Renderer skips and hides entities outside `worldView` + 96 px                         |
| Batching                   | All unit images share a few textures; WebGL batches them. Real art goes into atlases  |
| Limited effects            | Slash effects: fixed ring of 4 (low) / 12 (high)                                      |
| Quality setting            | `low` (mobile default): fewer effects, no procedural enemy bobbing, boss HP bars only |
| WebGL antialiasing         | Canvas multisampling is off. `high` still uses linear texture filtering.              |
| Animation frame updates    | Enemy and gem sprites update their texture frame only when the frame changes.         |
| DOM HUD diffing            | DOM writes only when a displayed value changes                                        |

## Measured so far (actually run)

| Scenario                                                | Result                                      |
| ------------------------------------------------------- | ------------------------------------------- |
| Vitest, Node 24, 503 enemies, 120 steps (Apple Silicon) | ≈ 0.12 ms per simulation step               |
| Headless Chromium (no GPU), `?stress=500`, 1280×720     | ≈ 40 FPS, step ≈ 0.19 ms, 506 sprites drawn |

A/B on the same production build in headless Chromium at 1280×720, seed 7, low quality, and
515 enemies at the end of each 6-second sample. Two runs per setting changed only WebGL canvas
multisampling. With it on, frame intervals exceeded 25 ms in 69–76 frames per sample and p95
was 33.4 ms. With it off, 1–3 frames exceeded 25 ms and p95 was 16.7–16.8 ms. The debug
overlay showed 0.17–0.19 ms per simulation step in both configurations.

The headless frame rate is bound by software rendering and does not predict real GPUs. **Not yet measured on real desktop GPUs or phones.** Do that next (backlog #13)
and record the numbers here.

## How to measure

1. `pnpm build && pnpm preview`, open `http://localhost:4173/?stress=500&debug`.
2. Read the overlay: FPS, `step` ms (simulation only), drawn sprites, renderer type.
3. If FPS is low but `step` is small, the cost is rendering (fill rate, sprite count, effects).
   If `step` is large, the cost is simulation (profile `Simulation.step` in DevTools).
4. On phones, use remote debugging (Chrome `chrome://inspect`, Safari Web Inspector).

## Rules for new code

- No `new`, array or object literals, closures, `map`/`filter` or string building inside `step()` or `render()`.
- Anything spawned at a high rate gets a pool with a hard cap and a defined overflow behaviour (see gem merge).
- Particles and effects must be quality-gated and capped.
- Prefer one texture atlas per stage. Avoid per-sprite `Graphics` objects at runtime.

## Next levers if needed

Render interpolation (smoothness), a `Blitter` or custom batch for enemies, SoA typed arrays for enemy
positions, a simulation Web Worker, lower `devicePixelRatio` on `low` quality.
