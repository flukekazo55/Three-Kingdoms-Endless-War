# Environment concept: Taoyuan Fields

Yellow Turban Rebellion opens at the inn courtyard in **Taoyuan Fields**, a farming village in a
Three Kingdoms valley. Olive-green grass, light irregular paving with moss in the joints, charcoal-tiled roofs and
whitewashed walls frame the colorful generals and enemies.
See [ART_DIRECTION.md](ART_DIRECTION.md) for the wider game palette.

## Layout

- **Inn courtyard.** A broad mossed fieldstone plaza frames the spawn. Angled shopfronts, a stone
  guardian and stalls line the edges, with the curved-roof healing inn at the north end.
- **East road.** A paifang gate and banners mark the road through terraced crop plots toward the
  southeastern inn.
- **West road.** A peach orchard, a stone well and farmsteads lead toward the southwestern inn.
- **North passes.** Two roads wind past pine and bamboo outcrops to the northern inns. A smaller
  southern road runs past the fields.
- **Outskirts.** Seeded meadow, orchard, hamlet and gate chunks extend indefinitely beyond the
  authored roads. Landmarks around the village stay in the same place across seeds.

The simulation stays collision-free. The roads and fields are part of the ground, tall scenery sits
away from the middle of the courtyard, and foreground buildings fade when the player passes behind
them. The five inns and healing circles take their positions and rules from stage data.

## Asset pipeline

- `pnpm terrain` bakes the roads, courtyard, field rows and verge tones from
  `tools/maps/taoyuan.mjs` into 512 px transparent terrain tiles. Each is aligned with one 1024 px
  world chunk. The game streams them below the existing flowers, stones and props.
- `pnpm props prop-house prop-house-jade prop-inn prop-stone-guardian` rebuilds the courtyard landmarks
  from `tools/icons/props.py`. The same pipeline produces the buildings, gates, trees and inn pads
  on a shared camera and scale. Prop foot anchors keep their shadows and depth order aligned.
- `decor-plan.ts` owns landmark placement and seeded scenery. `decor-layer.ts` reuses pooled images
  and culls off-camera decoration. The seamless meadow in `game-assets/src/props.ts` is drawn once
  at boot and fills the ground under the terrain tiles and beyond the authored district.
