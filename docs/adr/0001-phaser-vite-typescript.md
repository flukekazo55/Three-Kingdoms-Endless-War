# 0001: Phaser 4 + Vite + TypeScript for Phase 1

**Status:** Accepted (2026-12-09)

## Context

We need a 2D WebGL engine with a mature ecosystem that can handle hundreds of sprites, run in mobile
browsers, and be wrapped by Capacitor later. A solo developer works with AI assistants, so a well-known API helps.

## Decision

Phaser 4.2 (stable since April 2026) with WebGL (`Phaser.AUTO` falls back to Canvas), bundled by Vite 8, in strict TypeScript.
We use a deliberately small part of Phaser: scenes, images, tile sprites, camera, `Graphics.generateTexture`, and the scale manager.
Phaser input, audio and physics are **disabled**. Those come from our own packages.

## Consequences

- The small API surface keeps an engine swap (e.g. PixiJS) or a Phaser 3 fallback (3.90) cheap.
- Phaser is about 1.37 MB minified (357 KB gzip), split into its own chunk for caching.
- Arcade Physics isn't used. Collisions live in `game-core` (see 0003).
