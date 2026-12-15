# Three Kingdoms · Endless War

The C++ campaign lives under `Source/EndlessWar`. Unreal and the local browser preview run the same rules, progression and HUD. The original Web application remains independent. Its characters, scenery, content and music supply this edition's source material.

## Play the local preview

On this Mac, open `Play.command` after the preview build. It serves only the built game on [localhost](http://127.0.0.1:4177/) and uses a separate browser profile key. Closing the server does not erase completed runs. This preview uses a standalone WebAssembly build of the C++ game and the repository's Three.js models. It cannot establish Unreal performance or packaging compatibility.

- In the Peach Garden, select a portrait, use the left and right arrows or press 1–4. Drag the model horizontally to rotate it. Selecting another general resets the view. Use **Try attack** or Space to preview the attack.
- Choose **Skills**, **Evolution** or **Records** with a click, tap or Tab. Records combine completed runs across all generals on this device. Choose **Enter Battle** or press Return to deploy.
- Use WASD, arrow keys or drag to move. Attacks fire automatically. Space activates the general's ultimate. Use 1–3 to pick a blessing.
- Stand in a green inn circle to heal. Combat stops there. Protect the inn or wait for it to reopen.
- Survive ten minutes and defeat Zhang Jiao. Press P to pause and adjust audio. A completed run records kills, time, victories and run count. Abandoning a run discards its progress.

## SD generals

`roster.mjs` sets the campaign selection order for the C++ tables, portrait buttons and asset export. Slots 1–4 are Guan Yu, Zhang Fei, Liu Bei and Zhao Yun. Ma Chao, Huang Zhong and Zhuge Liang are temporarily out of rotation. Their existing files and the original web game are preserved. To restore a general, return the corresponding ID to the list, regenerate the content and assets, then rebuild the preview.

The generator keeps the equipment indices stable and disables the starting equipment of inactive generals in the level-up pool. White Lion Spear, Heavenly Falcon Bow and Celestial White Feather Fan cannot be acquired, so their evolutions are also unavailable. Shared stat boosts remain available.

In battle the hero is drawn at 62% of the original scale. `battleHeroScale` in `Campaign.h` is shared by the preview, native scene and fallback stills. The selection model, enemies, movement speed, collision and damage radius are unchanged. Returning to the garden restores the full-size portrait.

[View the four active generals](Models/roster.webp) after running the exporter. Open the individual `Models/char-*.glb` files in Blender to inspect the meshes, embedded face texture and **Idle**, **Run** and **Attack** clips. Guan Yu, Zhang Fei, Liu Bei and Zhao Yun each have a glTF skin and a single skeleton in metres. Each GLB embeds the resting face texture. The browser adds moving hair, cloth and contour shading. Zhang Fei, Liu Bei and Zhao Yun blink in the browser. Unreal loads the runtime meshes directly.

`Preview/sd-head.js` sculpts the hair, headpieces and beards. `Preview/sd-face.js` shapes the cheeks and paints the expressions. The Vite configuration selects these builders for this edition only. The four custom rigs use the same runtime conventions. The SD designs use no downloaded game art. Rerun the export before rebuilding the browser preview to refresh the selection thumbnails. The `Models` and `Content/Runtime` directories are generated locally and ignored by Git.

### Editable armatures

After exporting the runtime assets, use Blender 5.3 in background mode to build the editable files. The command opens a fresh scene for each model, checks all three actions against deformed vertices and verifies an isolated head turn.

```sh
blender -b --factory-startup --python-exit-code 1 -P unreal/Tools/armatures.py
```

Open [Guan Yu](Models/char-guan-yu.blend), [Zhang Fei](Models/char-zhang-fei.blend), [Liu Bei](Models/char-liu-bei.blend) or [Zhao Yun](Models/char-zhao-yun.blend) in Blender. The files open in Pose Mode. Play the timeline at 30 fps. Frames 1–60 show Idle, 61–128 show four Run cycles and 129–160 show two Attack cycles. The clips remain separate actions. Mute the **Movement** track in the NLA Editor to pose the rig by hand. Unmute it for playback.

Guan Yu and Zhang Fei each have 33 bones. Both generals keep both wrists attached to **pole** for Idle, Run and Attack. The dragon uses **dragon_head** and eleven **dragon_coil** bones. The red and black serpent uses **imugi_head** and **imugi_coil_1** through **imugi_coil_11**. Liu Bei has 23 bones. **sword_R** and **sword_L** follow their respective wrists, and **phoenix_cross** controls the travelling light in the portable model. Zhao Yun has 20 bones. His right wrist follows his elbow while **pole** follows the root so it can move independently. Move **cape** and **hem** to adjust the cloth or Liu Bei’s front sash. The hem has blended weights. Solid ornaments and armour use single-bone weights. The rig has wrist controls and no individual finger controls.

Press **1**, **2**, **3** or **4** in the garden, then **Space** to preview the selected Attack clip. The base clip lasts 0.52 seconds. In battle these four heroes play the clip on their primary attack. Upgrades can speed up playback to fit the cooldown. Other gear fires independently. Guan Yu and Zhang Fei release their spirits at sample 7 of 16. Liu Bei releases his wave at sample 8. Other projectile attacks keep their existing timing.

The game uses its existing joint transforms and sampled runtime meshes. The GLB exporter in `Preview/skeleton.js` converts them to one skinned mesh with separate face and body materials and an additional transparent effect material for Liu Bei, adds flexible hem motion and compensates for the game camera angle. Blender files are generated outputs. Save manual edits under a separate name before running the exporter again.

### Guan Yu

Choose the first portrait or press **1** and then **Space** to preview the two-handed swing and green dragon. Both wrists stay on the **pole** bone. The sleeves follow the cuffs as the torso turns. In Blender the wind-up peaks at frame 133, the low finish at 138 and the recovery at 142. The beard and cape settle as the grip returns to its starting pose.

His starting weapon and its evolution now send a piercing green dragon forward. Walking sets its direction. When stationary, Guan Yu aims at the nearest enemy in range at the start of the swing. The dragon leaves on Blender frame 136 and travels straight after release. The campaign uses the existing damage, crowd bonus, cooldown and knockback. The head travels at 620 units per second for 0.9 seconds. Its hit radius is 36% of the scaled area, and each cast hits up to 16 enemies once each. The tail is decorative. The ultimate keeps its circular effect. Other heroes using this item retain the original attack.

The exporter builds the dragon from `Preview/guan/dragon.js`. It embeds the articulated model in the portable skin and renders eight head directions and one coil for the two campaign clients. The game animates the coils along the path of the projectile. The inspection clip compresses the flight to keep it visible beside the hero.

The uploaded front view defines the silhouette, costume and resting expression. The new mesh and motion live in `Preview/guan`. The rear, thickness, moving folds and joint placement are interpretations of that single view. Run `node unreal/Tools/guan-preview.mjs` to render [front](Models/guan-yu-front.png), [three-quarter](Models/guan-yu-turn.png) and [back](Models/guan-yu-back.png) views. The browser uses a studio shader. The [portable model](Models/char-guan-yu.glb) and native meshes use vertex colours with baked shadows, so lighting varies with the viewer.

### Zhang Fei

Choose the second portrait or press **2**, then **Space** to preview the [Imugi attack](Models/Zhang-Fei.gif). The [editable model](Models/char-zhang-fei.blend) and [GLB](Models/char-zhang-fei.glb) use Guan Yu’s swing and release timing. The sculpt in `Preview/zhang` follows the supplied front view, including the swept topknot, pointed moustache, gold beast on one shoulder, braided red cord and diagonal green panel. The rear view and depth are inferred. The **cape** and **hem** bones move the front panel. Zhang Fei carries the [Serpent Spear](Models/serpent-spear.glb) throughout all three clips. The standalone model has its origin at the grip. The two generals share the same swing, with translations scaled to each body. Run `node unreal/Tools/guan-preview.mjs zhang-fei` to render the [front](Models/zhang-fei-front.png), [three-quarter](Models/zhang-fei-turn.png) and [back](Models/zhang-fei-back.png) views.

In battle, Serpent Spear and Thunder Serpent Spear launch a red and black Imugi. The cast uses Guan Yu’s aiming, speed, flight time and piercing rules with Zhang Fei’s own damage, area and cooldown. Last Stand and Roar of Changban are unchanged. The exporter embeds the articulated serpent from `Preview/zhang/imugi.js` in the attack clip and renders the eight head directions and body segment for the game. In Blender, scrub frames 136–143 to inspect the first flight.

### Liu Bei

Choose the third portrait or press **3**. The [Liu Bei model](Models/char-liu-bei.glb) uses the uploaded front view for the red hair, dragon crown, jade clasp and flared green robe. The back of the crown, rear embroidery and movement are interpretations of that view. He holds one jade sword in each hand. Both swords rise and cross in front of him at sample 6. The wave leaves the X at sample 8. In Blender, look at frames 135 and 137 and turn to a three-quarter view to see the wave travel forward. The side ponytail, fringe, hanging sash and sleeves move independently.

In the campaign, his starting swords and their evolution fire a single piercing wave along his facing at release. Steering afterwards leaves the wave on its original course. Damage, knockback and cooldown use the current sword level. The wave moves at 560 units per second for 0.52 seconds, with a radius of 40% of the scaled area stat. It can hit up to 16 enemies once each. The ultimate and swords collected by other heroes retain their original effects.

The mesh, face maps and joint motion live in `Preview/liu`. The exporter draws `ui-phoenix-cross.png` from `Preview/liu/wave.js` for the game and embeds the same texture in the GLB. Run `node unreal/Tools/guan-preview.mjs liu-bei` to render the [front](Models/liu-bei-front.png), [three-quarter](Models/liu-bei-turn.png) and [back](Models/liu-bei-back.png) views from the live mesh. The portable GLB keeps the smiling, open-eyed expression.

### Zhao Yun

The [proportion comparison](Models/zhao-yun-comparison.webp) uses the same camera and floor for both renders. The head and hair scale together at the neck. The cloak narrows at the shoulders and the prop scales around the grip. The assembled figure stands about 1.24 m tall and spans 0.80 m across the cloak in the GLB, before the shared battlefield scale.

Choose the fourth portrait or press **4**. The [Zhao Yun model](Models/char-zhao-yun.glb) uses a separate rig in `Preview/zhao`. The uploaded front view guides the chestnut hair, green eyes, jade diadem, silver and blue armour and embroidered cloak. His left arm rests beside his hip with relaxed fingers during Idle, Run and Attack. The rear hair, cape folds and motion are inferred. At sample 6 the spear leaves his right hand and travels along the character’s forward axis. Its scale drops near zero before it returns to his grip for the next cycle. View frames 135–144 from the side in Blender. In battle the throw faces the primary shot’s target even while Zhao Yun moves in another direction.

Run `node unreal/Tools/guan-preview.mjs zhao-yun` to render the [front](Models/zhao-yun-front.png), [three-quarter](Models/zhao-yun-turn.png) and [back](Models/zhao-yun-back.png) views from the live mesh. To refresh the GLB, menu portrait and Unreal runtime files, run the asset exporter below and rebuild the preview. The GLB stores the open-eyed face and baked shadows. Its lighting depends on the viewer.

### Garden and interface

The asset exporter bakes contact shadows for the four active generals and renders their portraits. It then runs `Tools/interface.mjs` to generate the portrait buttons, scrolls, panels and HUD from local artwork, including `Art/peach-garden.png`. The browser loads the shadow maps separately at startup. Rerun the full exporter after changing geometry. For interface art changes alone, run `node unreal/Tools/interface.mjs` after the first export and rebuild the preview.

## Prepare a fresh checkout

Run commands from the repository root with Node 24 and Corepack pnpm. Use an installed Chromium for Playwright. The export uses macOS afconvert or FFmpeg for audio.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm exec playwright install chromium
node unreal/Tools/content.mjs
node unreal/Tools/export.mjs
python3 unreal/Tests/assets.py
```

The first tool validates and evaluates TypeScript data into `Content.inl`. The exporter writes generated, ignored runtime files under `unreal/Content/Runtime`. Re-export after changing the original art. Each character has joint-local geometry, sampled idle/run/attack poses and a painted face. The native renderer uses rigid sampled transforms. The preview retains live procedural cloth and uses a simplified sprite view if the city kit fails to load.

## Open Unreal

The project descriptor targets UE 5.6. Select the installed compatible UE5 version if it differs. Use the full platform development toolchain and build the `EndlessWarEditor` Development target. On macOS with full Xcode and the appropriate Epic installation, for example,

```sh
"/Users/Shared/Epic Games/UE_5.6/Engine/Build/BatchFiles/Mac/Build.sh" EndlessWarEditor Mac Development -Project="$PWD/unreal/EndlessWar.uproject"
open unreal/EndlessWar.uproject
```

Allow the bundled Python and Editor Scripting plugins to initialize. [Unreal Editor startup scripting](https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python) runs `Content/Python/init_unreal.py` to create the instanced material and import missing sounds. Check `/Game/Generated` for M_EW and the five sounds before Play or packaging. If audio changes, reimport the affected generated sound. The included GameMode uses the Engine Entry map, a fixed orthographic camera and the C++ HUD. Use a standalone game window for Escape and focus testing. The HUD exposes Blueprint callable actions and level-up and run-end events. No external MCP service is needed at runtime.

Native editor compilation, material creation, packaged rendering and input still need a machine with UE5. Validate orientation, character poses, tile seams, 500 visible enemies, repeated runs, profile persistence and frame timing there. The native art uses simplified lighting, crowd motion, effects and outer scenery. Native saves use slot `EndlessWarProfileV1`. They never write to the original IndexedDB profile. Confirm the battle music license in [credits](../docs/CREDITS.md) before distribution.

## Rebuild and test

For a fresh browser build, point WASI_SDK_PATH to an extracted [WASI SDK](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-25) installation. The SDK is a build tool only.

```sh
export WASI_SDK_PATH=/path/to/wasi-sdk
sh unreal/Tools/build-preview.sh
node unreal/Tests/wasm.mjs
clang++ -std=c++20 -O2 -ffp-contract=off -Wall -Wextra -Werror unreal/Source/EndlessWar/War.cpp unreal/Source/EndlessWar/Campaign.cpp unreal/Tests/smoke.cpp -o /tmp/ew-check
/tmp/ew-check
corepack pnpm exec vite preview --config unreal/Tools/vite.config.mjs --host 127.0.0.1 --port 4177 --strictPort
```

While the preview is running use `node unreal/Tests/preview.mjs` from a second shell. The native and WASM tests replay seed 7 with Guan Yu stationary and Liu Bei moving. Both tests use the same discrete stick values for Liu Bei. Both builds defeat 4,115 enemies. On this Mac the native release build wins at tick 41,304, the sanitizer build at 41,504 and the WASM build at 41,920. Libraries and floating-point contraction can affect later crowd positions across targets. Recheck after changing compiler, engine version or content.
