# Environment Concept: Peach Blossom Village Fields

The first stage (Yellow Turban Uprising) takes place in **Taoyuan Fields**: a sunny farming village on rolling
green grassland under soft blue mountains. It should feel cute and welcoming, the place every player starts
in. Rules for style, light and palette are in [ART_DIRECTION.md](ART_DIRECTION.md); this page covers the
world itself and how it serves combat.

## The one constraint that shapes everything

The battlefield is **endless**: the camera follows the player across a tiled ground (`battle-scene.ts`), and
the simulation has no walls or collisions. The environment is therefore built from:

1. a **seamless ground tile** that is always there,
2. **decoration** scattered procedurally per world chunk, purely visual, and
3. later, optionally, a few **solid obstacles**, which need a collision feature in `game-core` first (see Phasing).

Combat readability wins every conflict with decoration.

## Mood board (written)

- Rolling grass in two greens, with small white and pink wildflowers and clover patches.
- Sandy stone paths with rounded flagstones, winding between clusters of buildings.
- Small timber houses: honey-coloured wood, white plaster, red-tile roofs with curled eaves, round windows and a lantern by the door.
- Decorative **paifang gates** (red pillars, gold-trimmed green-tile roof), marking village entrances.
- Tall **red and gold banners** on poles, with simple original glyphs (cloud, peach, star) and no real logos.
- Peach-blossom trees (pink), round pines, bamboo clumps, hay bales, wooden carts, well, fences, clay jars.
- Background: soft blue-green mountains with mist bands, only on the menu or title screen (the battle camera looks down).

Everything is chunky and rounded like the characters: thick posts, puffy tree crowns, roofs with soft bevels.

## Gameplay-space rules

| Rule                        | Spec                                                                                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Open space                  | At least 85 % of any screen is unobstructed ground. Enemies come from every side, so there are no corridors.                                  |
| Ground contrast             | Ground value range is kept within 20 %, and saturation below that of the units.                                                               |
| Decoration height           | Flat decals (flowers, paths, puddles) anywhere. Tall props (houses, trees, gates) only in **clusters**, with gaps of 3 or more screen-widths. |
| Tall props never hide units | Tall props render with 40 % alpha when the player is behind them (`DecorLayer` fades them to 45 %).                                           |
| Colour reservations         | No yellow props near ground level (yellow = enemy faction), no blue sparkles (blue = XP gems).                                                |
| Animation                   | Only subtle loops: banners waving, blossom petals drifting, lantern glow. Nothing that looks like a pickup or an enemy.                       |
| Mobile                      | Each prop must read at a 360 px-wide viewport; no fine detail under 4 px.                                                                     |

### Chunk layout sketch

Each 1024×1024 world chunk picks one template by seeded random, so a run is reproducible from its seed:

```
 Open field (70%)     Village edge (18%)      Gate crossing (12%)
 ┌──────────────┐     ┌──────────────┐        ┌──────────────┐
 │ ·  ✿     ·   │     │ ⌂⌂   ·   ✿   │        │      ║       │
 │     ·    ✿   │     │ ⌂ ♣   ·      │        │  ✿   ║   ·   │
 │  ✿      ·    │     │ ♣  ═══path══ │        │ ═══ ⛩ ═══    │
 │    ·  ✿    · │     │   ·     ✿    │        │   ·  ║    ✿  │
 └──────────────┘     └──────────────┘        └──────────────┘
 ✿ flowers  · pebbles/clover  ⌂ house  ♣ tree  ═ path  ⛩ gate  ║ banner row
```

## Asset list

| Asset                                   | Size (1×)   | Priority | Notes                                                                                |
| --------------------------------------- | ----------- | -------- | ------------------------------------------------------------------------------------ |
| `ground-grass` tile                     | 256×256     | 1        | Seamless, low contrast, two greens, tiny flowers. Replaces the placeholder `ground`. |
| Flower / clover decals (×4)             | 32–48       | 1        | Flat, no shadow.                                                                     |
| Stone path pieces (straight, bend, end) | 128         | 2        | Flat decals that tile along a curve.                                                 |
| Peach tree, pine, bamboo clump          | 96–160 tall | 2        | Baked soft shadow, pivot at the trunk base.                                          |
| Banner pole (red/gold)                  | 40×140      | 2        | Two-frame wave loop.                                                                 |
| Timber house (×2 variants)              | 200–260     | 3        | Front 3/4, same light as the characters.                                             |
| Paifang gate                            | 260×220     | 3        | Centrepiece of the gate template.                                                    |
| Hay bale, cart, jar, fence, well        | 32–96       | 3        | Filler props for clusters.                                                           |
| Menu backdrop (mountains, mist)         | 1920×1080   | 4        | Layered for slow parallax.                                                           |

Put the files in `three_kingdoms_assets/map/` and run `pnpm art`. The file names are the keys: `ground.png`,
`prop-house.png`, `prop-house-jade.png`, `prop-gate.png`, `prop-inn.png` (the healing inn), `prop-banner.png`, `prop-tree-peach.png`,
`prop-tree-round.png`, `prop-pine.png`, `prop-bamboo.png`, `prop-hay.png`, `prop-jar.png`, `prop-fence.png`,
`decal-flowers.png`, `decal-stones.png`, `decal-path.png`. Each one is optional: a missing file keeps the
placeholder. Props are PNGs on plain white (or transparent), front 3/4 view, lit from the top-left; the script
removes the white, trims, and scales each to its placeholder's width. `ground.png` is opaque: the script mirrors it
2×2 into a 1024 px tile (512 px on screen) so it never shows a seam, even if the picture isn't seamless.

### Prompt templates

For the slightly 3D look, keep every prop in the same camera (3/4 from about 35° above) and light (top-left, soft
shadow toward bottom-right) as the characters, so the world and the generals read as one scene.

> **Ground tile:** seamless tileable top-down texture of cute stylized grass field, two soft greens, tiny white
> and pink wildflowers, clover patches, low contrast, soft even lighting, clean painted 3D style, no shadows,
> no objects, square game texture. Original design.

> **Prop:** original cute stylized 3D {prop} for an ancient Chinese fantasy village, chunky rounded shapes,
> {materials}, red and gold accents, soft top-left lighting with gentle rim light, clean polished vinyl-toy
> render, front 3/4 view from slightly above, plain white background, game asset. Original design.

## Phasing

1. **Done:** the chunk-based decoration layer (`game-engine/src/render/decor-plan.ts` is the pure, tested planner; `decor-layer.ts` holds the pooled images). Every prop and the ground tile are painted as placeholders in `game-assets/src/props.ts`: Canvas 2D at 2x with gradients, rim light and soft contact shadows, so they read as cute 3D toys lit from the top-left like the generals. The 3×3 chunks around spawn are always open fields.
2. **Next (art):** drop PNGs named after the prop keys (`prop-house`, `prop-gate`, `decal-flowers`, …) or `ground` into `three_kingdoms_assets/map/` and run `pnpm art`. They replace the placeholders with no code change.
3. **Later, if design wants it:** solid obstacles (houses, gates) as circles in `game-core`, pushed out of in `Simulation.step` and validated as stage data. That needs its own ADR, because it changes horde pathing.
