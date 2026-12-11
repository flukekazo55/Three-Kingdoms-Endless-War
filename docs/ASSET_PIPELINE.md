# Asset Pipeline

## Today

Texture keys (`char-guan-yu`, `weapon-green-dragon-blade`, `enemy-yt-soldier`, `fx-slash`, `gem`, …) are the
contract between content and art. Two sources fill them:

1. **Real art**: PNGs in `packages/game-assets/assets/**`. The file name is the key. They are found by
   `import.meta.glob` (`src/art.ts`) and loaded in `BootScene.preload()`.
2. **Placeholders**: drawn at boot by `generatePlaceholderTextures()` for any key without real art
   (enemies, boss, effects, ground, gems).

`BootScene` warns in the console when content references a key that has neither.

### 3D weapons and UI icons (`pnpm icons`)

`tools/icons/icons.py` builds original meshes and materials in Blender. All eight base weapons and eight
evolutions have editable source scenes in `assets/models/<id>.blend` and transparent, tip-right weapon textures
in `assets/weapons/weapon-<id>.png`. Zhao Yun's base texture keeps the existing `weapon-silver-dragon-spear` key.
Evolutions change the model geometry and materials so they remain recognizable as upgrades to the base weapons.

The 160 px transparent icons in `assets/icons/icon-<id>.png` cover weapons, passives, Field Rations, Smoke Bomb,
each general's ultimate, and HUD, audio and result symbols. The DOM loads these icons on demand through
`ART`. Editable scenes for these icons are also in `assets/models`.

- `pnpm icons` renders every icon. Append IDs (for example, `pnpm icons serpent-spear thunder-serpent`) to render a subset.
- `pnpm icons export` saves the editable scenes and renders the standalone weapon textures. Append IDs to export a subset.
- Both commands require Blender on `PATH`.

### Taoyuan Valley map (`pnpm terrain`)

`tools/maps/taoyuan.py` builds the stage as a 3D Blender scene and saves an editable
`assets/models/taoyuan-valley.blend`. The same script produces the world-aligned WebP terrain tiles,
the seamless meadow, and the transparent landmark sprites from a 29° oblique view. `taoyuan-layout.json` provides the authored
coordinates to both Blender and the Phaser decoration planner. See [the environment layout](ENVIRONMENT_CONCEPT.md).

### Shared menu props and healing effects (`pnpm props`)

`tools/icons/props.py` (Blender, reusing the primitives in `icons.py`) builds the village props and renders them to
`assets/props/<key>.png`. One camera and one scale for all, so the layout spacing in `decor-plan.ts` still fits,
and the prop's front base edge lands `PROP_FOOT` above the bottom of the image, centred. A model must not stand in
front of y = 0 (the script warns when something would be cut off). Decals (`decal-flowers`, `decal-stones`, `decal-path`) are framed around their own bounds instead, because they use the (0.5, 0.5) origin. The healing circle (`decal-heal`, `decal-heal-runes`) is rendered from straight above at 256 px with its edge 120 px from the centre, the `PAD_EDGE` that `TavernView` scales to the heal radius. `pnpm props prop-inn` re-renders one key.
Precedence per key: `pnpm art` from `three_kingdoms_assets/map/` overwrites the same file, and any file beats the
canvas placeholder in `props.ts`.

### Character art (`pnpm art`)

Source art is opaque PNGs on a white background in `three_kingdoms_assets/<NNN_name>/` (gitignored).
`tools/sprites/process-art.mjs` clears the background by flood fill from the image border, defringes the edges,
and scales characters to a 200 px body. It bakes a soft ground shadow and pads the bottom so the feet sit at
the (0.5, 0.9) pivot. `textureScale(key)` draws the assets at 0.5.
Enemies use the same flow with a smaller `height` (soldier: 72 px). An optional `hold` file composites a weapon
into an enemy's fist.

To add a general, put `NNN_name/character.png` in the source folder, map it in the script's `characters` table,
run `pnpm art`, and use the key as `sprite` in content. Equipment drawn into a general's animation frames comes
from those source animations. The new Blender weapon artwork supplies the standalone weapon sprites and UI icons.

**Animated characters:** drop `idle.gif` and/or `attack.gif` into a character's source folder, for example
`002_guan_yu/`. `pnpm art` picks them up with no table edit. A GIF may be transparent or on white. The first
frame of `idle.gif` sets the scale and the feet position, and is also written as the static sprite (portraits,
HUD). Both strips keep the feet at the (0.5, 0.9) pivot so they line up, and older strips of the same key are
deleted. In game, idle loops (on the title, the menu card via CSS, and in battle) and attack plays once per swing
of the general's own weapon; that weapon's separate spinning sprite is then hidden. The GIF frames are shown
as they are, at the GIF's own timing: no added bob, lean or cross-fade. The sprite only flips to face the move
(never mid-swing).

`effect.gif` in the same folder is the swing effect. It is cropped square around the GIF's centre so it stays
centred on the general, and stored as `fx/<key>-effect@<frames>x<ms>.png`. It replaces the procedural light
ring for his own weapon, scaled so the frame spans the weapon's reach (2 × area radius), and plays once per swing.
For a projectile weapon (Zhao Yun's spear, Zhuge Liang's fan, Huang Zhong's bow), draw `effect.gif` pointing right: it replaces the
projectile sprite and flies with it, rotated to its heading, its frames spread over the whole flight. The owner's
own shots also play `attack.gif`. If an effect reads too big or too small, set `effectScale` on the weapon in `game-content/src/weapons.ts` (visual only; the hit area is unchanged). Frames are 192 px (96 at 1x) so the strip stays under 4096 px wide: wider textures break on weak GPUs.

**Animated enemies:** the same three files work for an enemy folder mapped in the `characters` table (for
example `000_monster_soldier/` → `enemy-yt-soldier`, `000_monster_zealot/`, `000_monster_armored_rebel/`). For an enemy, `idle.gif` is its walk loop (enemies never stand
still; each one starts on a different frame), `attack.gif` plays once each time it touches the player, and
`effect.gif` plays around it at that moment, turned toward the player (draw a directional effect pointing right). No procedural hop or tilt is added. Enemies without GIFs keep the
old hop animation. A boss with skills uses `effect.gif` for its slam (drawn over the slam area) and an optional
`effect2.gif`, drawn pointing right, that flies on each bolt of its ranged volley (`000_monster_zhang_jiao/`).

**Evolution and ultimate:** a general's folder may instead name its files `attack-before-evolve.gif` /
`effect-before-evolve.gif` (used like `attack.gif` / `effect.gif`) and add `attack-after-evolve.gif` and
`effect-after-evolve.gif`. Once his signature weapon has evolved, each swing plays the evolved attack, and the
first effect still plays with the evolved one on top: drawn pointing right, it rides out the way he faces; if it is a ring, set `evolvedFx: 'ring'` on the weapon and it plays centred (Liu Bei). `ultimate.gif` plays,
large, when the manual ultimate is used (`002_guan_yu/` has all of these).

Source files are optional. When one is missing, `pnpm art` keeps the sprite already committed in
`packages/game-assets/assets/`, so the source folder may hold only the GIFs being worked on.

Animated pickups and effects come from GIFs (white background) in the script's `sheets` table. Every frame is
cut out with one shared crop and laid side by side as `assets/fx/<key>@<frames>.png`, for example
`gem/gem.gif` → `gem@9.png` (9 frames of 38×44). `ART_FRAMES` splits the strip into frames at boot. The
renderer loops the XP gem at 120 ms a frame, offset per gem.

Current art is a **single front-facing pose** per general. The renderer animates it procedurally: hop and waddle,
breathing, a spin to turn, a lunge, a hit squash and a death puff.

## Target pipeline (pre-rendered 3D → sprite sheets)

```
Blender (original chibi model, rig, animations)
  → render orthographic 3/4 camera, transparent bg, 2× target size
    per animation: idle, walk, attack, hurt, death
    per direction: 4 (S, E, N, W) at first; mirror W from E; 8 later if needed
  → tools/atlas: trim + pack into texture atlases (≤ 2048², power of two), JSON hash format
  → packages/game-assets/assets/<group>.png + .json
  → BootScene: this.load.atlas(group, png, json) instead of placeholders
```

**Frame naming:** `<key>/<anim>/<dir>/<frame>`, e.g. `char-guan-yu/walk/e/03`.
**Sizes:** characters 96–128 px tall at 1×, bosses 2×, gems and projectiles 16–48 px.
**Pivot:** feet at (0.5, 0.9) to match the renderer's origin.
**Atlases by usage:** `characters`, `enemies-stage1`, `fx`, `ui`, so a stage only loads what it uses.
**Formats:** PNG source. Consider WebP/AVIF or KTX2 compression in Phase 2 after measuring.
**Audio:** OGG + M4A (iOS), short SFX < 50 KB, music streamed.

**Music:** MP3 or M4A (AAC) files in `packages/game-assets/assets/music/`, streamed with an `<audio>` element
(`WebAudioManager.music`): `battle.mp3` loops during a run and `boss.m4a` (or `boss.mp3`) replaces it when the boss arrives (without a
boss file the battle track simply keeps playing). Music pauses with the pause menu and stops when the run ends; the
pause menu's Music slider sets its volume. Third-party tracks need their license and credit recorded in
`docs/CREDITS.md`.

## Rules

- Only original or properly licensed assets. Record the source and licence in `packages/game-assets/CREDITS.md` when the first real asset lands.
- Keep source files (`.blend`, `.psd`) out of git or in LFS. Commit exported atlases only.
- Never change a texture key without updating content. Tests and the boot check will flag it.
