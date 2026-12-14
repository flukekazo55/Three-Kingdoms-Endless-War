# Asset Pipeline

## Today

Texture keys (`char-guan-yu`, `weapon-green-dragon-blade`, `enemy-yt-soldier`, `fx-skills`, …) are the
contract between content and art. Three sources fill them.

1. **Real art**: PNGs in `packages/game-assets/assets/**`. The file name is the key. They are found by
   `import.meta.glob` (`src/art.ts`) and loaded in `BootScene.preload()`.
2. **Placeholders**: drawn at boot by `generatePlaceholderTextures()` for any key without real art
   (enemies, boss, effects and ground).
3. **Combat artwork** uses named regions in a single texture painted by `createSkillAtlas()` at boot.

`BootScene` warns in the console when content references a missing texture.

### 3D weapons and UI icons (`pnpm icons`)

`tools/icons/icons.py` builds original meshes and materials in Blender. All eight base weapons and eight
evolutions have editable source scenes in `assets/models/<id>.blend` and transparent, tip-right weapon textures
in `assets/weapons/weapon-<id>.png`. Zhao Yun's base texture keeps the existing `weapon-silver-dragon-spear` key.
Evolutions change the model geometry and materials so they remain recognizable as upgrades to the base weapons.

The 192 px transparent icons in `assets/icons/icon-<id>.png` cover weapons, passives, Field Rations, Smoke Bomb,
each general's ultimate, and HUD, audio and result symbols. The DOM loads these icons on demand through
`ART`. Editable scenes for these icons are also in `assets/models`. The `lacquer` materials use
surface normals to place bands of colour across folds and metal. The icon camera frames the
crest on long items. The export camera keeps the whole silhouette for the standalone textures.

- `pnpm icons` renders every icon. Append IDs (for example, `pnpm icons serpent-spear thunder-serpent`) to render a subset.
- `pnpm icons export` saves the editable scenes and renders the standalone weapon textures. Append IDs to export a subset.
- Both commands require Blender on `PATH`.

### Taoyuan Valley map (`pnpm terrain`)

`tools/maps/taoyuan.py` builds the stage as a 3D Blender scene and saves an editable
`assets/models/taoyuan-valley.blend`. The same script produces the world-aligned WebP terrain tiles,
the seamless meadow, and the transparent landmark sprites from a 29° oblique view. `taoyuan-layout.json` provides the authored
coordinates to Blender, stage content and both renderers. The 3D view loads the collection meshes from `assets/models/taoyuan-city.glb`. See [the environment layout](ENVIRONMENT_CONCEPT.md).

### Menu illustrations

The menu backgrounds and portraits in `assets/ui/` are [documented with their prompts](MENU_ART.md).
They stay in the DOM-only set in `textures.ts` to avoid duplicating them in Phaser texture memory.

### Shared props and healing effects (`pnpm props`)

`tools/icons/props.py` (Blender, reusing the primitives in `icons.py`) builds the village props and renders them to
`assets/props/<key>.png`. One camera and one scale for all, so the layout spacing in `decor-plan.ts` still fits,
and the prop's front base edge lands `PROP_FOOT` above the bottom of the image, centred. A model must not stand in
front of y = 0 (the script warns when something would be cut off). Decals (`decal-flowers`, `decal-stones`, `decal-path`) are framed around their own bounds instead, because they use the (0.5, 0.5) origin. The healing circle (`decal-heal`, `decal-heal-runes`) is rendered from straight above at 256 px with its edge 120 px from the centre, the `PAD_EDGE` that `TavernView` scales to the heal radius. `pnpm props prop-inn` re-renders one key.
Precedence per key: `pnpm art` from `three_kingdoms_assets/map/` overwrites the same file, and any file beats the
canvas placeholder in `props.ts`.

### Battle models

`packages/game-engine/src/render/city/model.ts` builds a joint hierarchy for each entry in
`COSTUMES`. Use the same sprite key as the content definition. In `general.ts`, each playable
general has a palette, crest, stance and resting arm angles. `visage.ts` and `regalia.ts` use
the geometry helpers in `sculpt.ts` to build hair, headwear and signature props.
`face-paint.ts` draws the eyes, brows and expression once per model onto an sRGB canvas
texture. The curved face has its own UVs and material. All instances of a given enemy type
share the texture, and switching costumes releases it. Meshes on the
same joint are merged by material and motion. The model test checks every shipped unit.
`motion.ts` interpolates position and solves leg angles, and `pose.ts` coordinates
the remaining joints. For Guan Yu and Zhang Fei, `grip.ts` finds the two hand positions on a
shared pole and solves each elbow in torso space. Keep both grips within the combined arm length.
The menu uses the same model and pose functions for the selected general.
It releases its WebGL2 context on exit, before the battle creates the city.

For the playable generals and Zhang Jiao, `drapery.ts` bakes four relative morph targets and their lighting
normals per flexible mesh. Two control lift and sideways motion. The other two combine
to carry a wave out to the edge. Use `new Sculpt('strands')` for locks and streamers,
with the first knot at the anchor. The coat, cuffs and cape use local coordinates so
trim follows the surface beneath it. Keep rigid headwear on the solid head mesh.
The game clock drives both the motion weights and the damped response to turns and
stops. Pausing holds the weights steady.
The boss also has an independently rotating solar wheel and eight seals in `oracle.ts`.
The three Yellow Turban bandits in `rebels.ts` share the walk cycle. Tie the loose
ends of the turban to the head with the `headTie` joint. The crowd version of `Sculpt` uses fewer segments on small details.

### Roster portraits and fallback characters

The character cards and battle HUD use the same 4 × 2 sheet in `assets/ui/general-faces.webp`.
The exporter and `avatarFor` use the sprite order in `game-engine/src/face-sheet.ts` to
keep the cells aligned. See [Menu artwork](MENU_ART.md) for the framing and colour settings.

Run `pnpm portraits` after changing a costume or its pose. The exporter bundles the roster
preview in memory with Vite and renders each costume once in Playwright Chromium with WebGL2.
Install the browser with `pnpm exec playwright install chromium` if needed. The exported
transparent PNGs in `assets/characters/` face left with a 10% margin under the feet. Commit them
alongside the model changes to keep the fallback in sync.

The roster uses a still when WebGL2 is unavailable or the user prefers reduced motion.
The sprite battlefield animates the same stills in code, with the origin at (0.5, 0.9).
Optional PNG overrides from `three_kingdoms_assets/` still work through `pnpm art`.
The character and map tables in `tools/sprites/process-art.mjs` determine the output keys.
Missing inputs leave existing renders untouched.

### Combat and pickups

`game-assets/src/skill-textures.ts` paints one 2048 × 1536 atlas of original ribbons,
stroke masks, spirit emblems, missiles and talismans. Phaser draws these
pieces in both the city and sprite views. Their positions, scale and rotation change
with simulation time. A pause freezes them.

The weapon's `effect` field selects the palette and choreography in
`game-engine/src/render/skill-effects.ts`. The evolved weapon inherits that family. Missiles keep
their launch weapon ID throughout their flight. Draw their tips at 90% of the frame width.
The starting weapon selects the general's ultimate. Set its reach and aperture in character data.
The renderer reads these values from the simulation event at cast time.

Enemy contact attacks and boss casts use separate pools. A slam centres on the cast
location and expands to its configured radius. Each hostile bolt carries a red talisman
whose centre lies at 75% of the texture width.

`game-engine/src/render/city/crystals.ts` builds three faceted XP stones. The city batches
visible stones and glints by tier. The renderer selects the tier by current XP value each frame
because the simulation can merge pickups. Rotation and height follow the paused game clock.

After changing a crystal, run `pnpm portraits` to render the same models into the three
128 px `assets/fx/xp-*.png` files. The sprite view uses all three. The HUD uses `xp-sky.png`.

### Audio

**Music:** MP3 or M4A (AAC) files in `packages/game-assets/assets/music/`, streamed with an `<audio>` element
(`WebAudioManager.music`): `battle.mp3` loops during a run and `boss.m4a` (or `boss.mp3`) replaces it when the boss arrives (without a
boss file the battle track simply keeps playing). Music pauses with the pause menu and stops when the run ends; the
pause menu's Music slider sets its volume. Third-party tracks need their license and credit recorded in
`docs/CREDITS.md`.

## Rules

- Only original or properly licensed assets. Record the source and licence in `packages/game-assets/CREDITS.md` when the first real asset lands.
- Keep source files (`.blend`, `.psd`) out of git or in LFS. Commit exported atlases only.
- Never change a texture key without updating content. Tests and the boot check will flag it.
