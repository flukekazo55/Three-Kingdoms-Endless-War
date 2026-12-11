# Environment concept: Taoyuan Valley

The Yellow Turban Rebellion stage starts at Brook Inn in **Taoyuan Valley**. Its scenery is authored
as an original 3D Blender scene. A warm limestone square and bronze compass anchor the spawn, with
glazed teal roofs, cedar doors and hanging lanterns around the edges. Peach trees, terraced barley
gardens, field shrines and a stone crossing over the Jade Brook mark the routes out of the village.

- **Main square.** The inn and two angled shops face the round courtyard. A market stall and a
  garden pool lead southwest toward the orchard.
- **East road.** A timber gate and stone bridge frame the route downstream to the far inn.
- **North and west.** Smaller paths climb through pines and gardens toward the remaining inns.
- **Outskirts.** Seeded meadows, orchards, hamlets and gate clearings extend beyond the authored
  valley using geometry from the same prop kit.

The bridge, river, and garden beds are visual scenery in this collision-free stage. Props fade when
the player walks behind them. The healing circles and inn durability are driven by stage data.

## 2.5D battle view

Blender renders the terrain and landmark kit from a 29° oblique camera. The inn, shops and gateway
turn independently to reveal their façades and sides. Phaser looks ahead of the hero and sorts
characters, buildings and both bridge railings by foot position. Sprite size is fixed with respect
to camera distance. A near structure fades when it covers the hero. Healing pads and circular
attack effects stay on the ground layer.

## Source and export

- Open `packages/game-assets/assets/models/taoyuan-valley.blend` for the assembled world. Landmark
  geometry is organized into instanced collections so variations share a source.
- Edit roads, waterways, fields and landmark anchors in
  `packages/game-engine/src/render/taoyuan-layout.json`. A test keeps the source inn anchors aligned
  with the simulation's healing circles.
- Run `pnpm terrain` to build the Blender model and export the map. Optional arguments `terrain`,
  `scene`, and `props` build those parts separately. Blender must be on `PATH`.
- Terrain is rendered to 16 world-aligned WebP tiles and one seamless meadow tile. The four central
  tiles use higher resolution. The terrain bake includes soft model-aligned shadows. Buildings,
  trees and landmarks are rendered separately as transparent PNGs from the same camera angle.
- Phaser streams and reuses terrain and scenery images near the camera. The depth-sorted props
  can fade independently while the floor stays beneath the simulation and UI.
