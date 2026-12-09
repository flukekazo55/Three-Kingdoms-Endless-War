# 0006: Procedural placeholder art; no binary assets yet

**Status:** Accepted (2026-12-09). Partly superseded: real art now exists for generals and weapons (see 0008); placeholders remain the fallback.

## Context

Real pre-rendered chibi sprites take time. Gameplay work shouldn't wait, and placeholder art shouldn't
pull in third-party assets with unclear licences.

## Decision

`@tks/game-assets` draws all textures at boot with Phaser `Graphics` (vector shapes: chibi proportions,
baked shadows, highlights) and exposes stable texture keys. There are no image files in the repo yet.

## Consequences

- No licensing risk, an offline-ready build, and a tiny bundle.
- Replacing art means loading an atlas under the same keys (see ASSET_PIPELINE.md). Content and
  rendering code don't change.
