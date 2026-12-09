# 0008: sharp for offline art processing

**Status:** Accepted (2026-12-09)

## Context

The first real art (7 generals, 6 weapons) arrived as large opaque PNGs (about 1200 px) on white backgrounds.
The game needs transparent, trimmed sprites at 2× display size, with consistent pivots and shadows.

## Decision

A dev-only script, `tools/sprites/process-art.mjs`, uses **sharp** (libvips) for decoding, trimming, Lanczos
resizing, SVG shadow compositing and PNG encoding. Background removal is our own border flood fill
(about 40 lines), so interior whites are kept. Processed PNGs are committed. Source art is gitignored.

## Consequences

- sharp is a devDependency only. Nothing reaches the game bundle. Prebuilt binaries mean no install scripts.
- Re-running is deterministic and takes about 3 s for the set.
- If art later comes from Blender renders with real alpha, the background step becomes a no-op and the rest still applies.
