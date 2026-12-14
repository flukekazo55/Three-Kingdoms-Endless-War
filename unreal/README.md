# Three Kingdoms · Endless War

The C++ campaign lives under `Source/EndlessWar`. Unreal and the local browser preview run the same rules, progression and HUD. The original Web application remains independent. Its characters, scenery, content and music supply this edition's source material.

## Play the local preview

On this Mac, open `Play.command` after the preview build. It serves only the built game on [localhost](http://127.0.0.1:4177/) and uses a separate browser profile key. Closing the server does not erase completed runs. This preview uses a standalone WebAssembly build of the C++ game and the repository's Three.js models. It cannot establish Unreal performance or packaging compatibility.

- Select a portrait or use the left and right arrow keys. Drag the large 3D model horizontally to rotate it. Selecting another general resets the view. Press Return to deploy.
- Use WASD, arrow keys or drag to move. Attacks fire automatically. Space activates the general's ultimate. Use 1–3 to pick a blessing.
- Stand in a green inn circle to heal. Combat stops there. Protect the inn or wait for it to reopen.
- Survive ten minutes and defeat Zhang Jiao. Press P to pause and adjust audio. A completed run records kills, time, victories and run count. Abandoning a run discards its progress.

## SD generals

[View all seven generals](Models/roster.webp) after running the exporter. Open the individual `Models/char-*.glb` files in Blender to inspect the meshes, embedded face texture and **Idle**, **Run** and **Attack** clips. Each model uses animated rigid joints with a metre-scale root. The GLBs retain each general’s neutral expression and rest folds. The browser adds moving hair, cloth and contour shading. The other six generals switch between open and smiling faces. Unreal loads the runtime meshes directly.

`Preview/sd-head.js` sculpts the hair, headpieces and beards. `Preview/sd-face.js` shapes the cheeks and paints the expressions. The Vite configuration selects these builders for this edition only. The rigs, clothing and motion come from the original project. The SD designs use no downloaded game art. Rerun the export before rebuilding the browser preview to refresh the selection thumbnails. The `Models` and `Content/Runtime` directories are generated locally and ignored by Git.

### Guan Yu

The uploaded front view defines the silhouette, costume and resting expression. The new mesh and motion live in `Preview/guan`. The rear, thickness, moving folds and joint placement are interpretations of that single view. The other six generals use the shared builders. Run `node unreal/Tools/guan-preview.mjs` to render [front](Models/guan-yu-front.png), [three-quarter](Models/guan-yu-turn.png) and [back](Models/guan-yu-back.png) views. The browser uses a studio shader. The [portable model](Models/char-guan-yu.glb) and native meshes use vertex colours with baked shadows, so lighting varies with the viewer.

After geometry changes run the asset exporter before building the browser preview. It recalculates `guan-ao.bin` from the assembled pose. The preview reads the cached shadows at load time.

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

While the preview is running use `node unreal/Tests/preview.mjs` from a second shell. The native and WASM replay tests use seed 7 and the [recorded gameplay checkpoints](../docs/GAME_ENGINE_MIGRATION_ASSESSMENT.md#reproducible-gameplay-checkpoints). Libraries and floating-point contraction can affect later crowd positions across targets. Recheck after changing compiler, engine version or content.
