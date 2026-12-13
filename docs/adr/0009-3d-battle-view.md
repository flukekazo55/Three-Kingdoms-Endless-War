# 0009. Three.js for the battle view

**Status** Accepted (2026-12-13)

## Context

The battle needs continuous heading, independently animated joints and building occlusion.
Pre-rendered directional animations multiply texture memory across the roster and limit
turns to the baked angles.

## Decision

Use Three.js in `game-engine` for the 3D battle layer. Phaser retains the scene lifecycle,
clock, camera follow, combat effects, menu and sprite fallback. WebGL2 draws into a separate
canvas below Phaser. Both layers use the same camera centre, zoom and ground projection,
including camera shake. The roster previews the selected model with the same pose code.
It releases its WebGL2 context before battle or on return to the title. The reduced-motion
roster and fallback view use transparent stills exported from the preview camera. The HUD
and character cards share a sheet of painted faces.

Each costume uses one shared skeleton with instanced geometry per joint. Previous positions
and gait are stored per simulation slot. The render fraction between fixed ticks drives
interpolation. Building footprints live in stage content and the pure simulation resolves
movement for both views.

## Consequences

The browser loads Three.js and a separate vertex-coloured landmark kit. The second WebGL
context adds GPU memory overhead. Static shadows are cached. No 3D types enter simulation,
input or save data. A missing kit, unavailable WebGL2 context or unsupported costume selects
the sprite view for the run. Both views share the same HUD and portrait art.
