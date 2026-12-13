# Environment concept: Taoyuan Valley

The Yellow Turban Rebellion stage starts at Brook Inn in **Taoyuan Valley**. Its scenery is authored
as an original 3D Blender scene. A blue stone square and gold lotus medallion anchor the spawn, with
indigo roofs, cedar doors and hanging lanterns around the edges. Peach trees, terraced barley
gardens, field shrines and a stone crossing over the Jade Brook mark the routes out of the village.

- **Main square.** The inn and rows of houses surround a paved square. Market stalls, lanterns and
  the lotus inlay mark the open fighting area. Three rebels approach from the east, west and
  south streets at the start of a run so the first encounter is independent of screen size.
- **East road.** A timber gate and stone bridge frame the route downstream to the far inn.
- **North and west.** Smaller paths climb through pines and gardens toward the remaining inns.
- **Outskirts.** Seeded meadows, orchards, hamlets and gate clearings extend beyond the authored
  valley using geometry from the same prop kit.

The stage defines circular foundations for the authored houses, halls and inns. Players slide
along the walls and pursuers take a tangent to get around them. The healing circle stays accessible
at each inn. Stalls, trees, waterways, railings and distant procedural hamlets remain passable.

## Battle camera and characters

On WebGL2 the orthographic camera looks down at 46.8° from the horizontal. World X and Y map
to Three.js X and Z. The ground projects at full width and `sin(elevation)` height. Phaser uses
the same transform for gems, combat effects and labels. Scenery fades when it covers the hero.

The seven generals, three rebel types and Zhang Jiao use articulated models. Travel distance
advances the step cycle. A two-bone solve bends the knees and plants the boots. Shoulders,
elbows, wrists, head and cloak respond to movement and attacks. Separate joints let the cloak
hem and helmet plume follow through after the torso turns. The sprite view remains available
if the browser cannot create the 3D layer. See [ADR 0009](adr/0009-3d-battle-view.md).

## Source and export

- Open `packages/game-assets/assets/models/taoyuan-valley.blend` for the assembled world. Landmark
  geometry is organized into instanced collections so variations share a source.
- Edit roads, waterways, fields and landmark anchors in
  `packages/game-content/src/taoyuan-layout.json`. A test keeps the source inn anchors aligned
  with the simulation's healing circles.
- Run `pnpm terrain` to build the Blender model and export the map. Optional arguments `terrain`,
  `scene`, and `props` build those parts separately. Blender must be on `PATH`.
- Run `blender -b --factory-startup --python-exit-code 1 -P tools/maps/export-city.py` after editing
  the landmark kit. It exports each Blender collection as a single mesh in `taoyuan-city.glb`.
  The exporter records local lantern and window positions in the glTF node extras. The 3D view
  places these meshes using the live layout, paints the courtyard at startup and batches the
  light halos and ground reflections. Mirrored buildings also mirror their light sources.
- Terrain is rendered to 16 world-aligned WebP tiles and one seamless meadow tile. The four central
  tiles use higher resolution. The terrain bake includes soft model-aligned shadows. Buildings,
  trees and landmarks are rendered separately as transparent PNGs from the same camera angle.
- The fallback view streams and reuses Phaser images near the camera. The depth-sorted props
  can fade independently while the floor stays beneath the simulation and UI.
