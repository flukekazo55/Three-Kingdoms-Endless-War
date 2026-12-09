# 0003: Pure-TS deterministic simulation; Phaser is only the renderer

**Status:** Accepted (2026-12-09)

## Context

Gameplay must be testable, platform-independent, fast with 500 enemies, and ready for future
server validation, replays, or a worker thread.

## Decision

`@tks/game-core` holds the entire run as a `Simulation` class with fixed-capacity pools, a typed-array
spatial hash, a fixed 60 Hz `step(dt, input)`, a seeded RNG, and typed events. It has no DOM lib types and
no Phaser. The engine reads its state each frame. Systems are private methods for now ("ECS-inspired"),
not a generic ECS framework.

## Consequences

- The whole loop is covered by fast headless tests, and runs are reproducible from a seed.
- The renderer can't "cheat": visual-only state (flash, bob, effects) stays in the renderer.
- When the number of systems grows, split them into `systems/*.ts` functions. Revisit a real ECS
  (e.g. bitecs) only if profiling or feature count calls for it.
