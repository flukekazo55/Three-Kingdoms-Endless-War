# Three Kingdoms · Endless War

The C++ campaign lives under `Source/EndlessWar`. Unreal and the local browser preview run the same rules, progression and HUD. The original Web application remains independent. Its characters, scenery, content and music supply this edition's source material.

## Play the local preview

On this Mac, open `Play.command` after the preview build. It serves only the built game on [localhost](http://127.0.0.1:4177/) and uses a separate browser profile key. Closing the server does not erase completed runs. This preview uses a standalone WebAssembly build of the C++ game and the repository's Three.js models. It cannot establish Unreal performance or packaging compatibility.

- Choose a stage, then a faction, then a general. Tap a card or use the left and right arrows and Enter. Number keys select from the current screen, starting with 1 on the left. Escape or the on-screen Back button returns one step.
- Peach Garden is available immediately. Defeat Zhang Jiao to unlock Luoyang Keep. Earlier saves with a victory already qualify. Page Up and Page Down highlight an available stage on the first screen.
- Shu has Guan Yu, Zhang Fei, Liu Bei, Zhao Yun and Zhuge Liang. Wei has Cao Cao, Wu has Sun Jian and Independent has Lu Bu. Even with one general, you can review the skills and try an attack before starting.
- Select a portrait or use the left and right arrows within the chosen faction. Drag the model horizontally to rotate it. Selecting another general resets the view. Use **Try attack** or Space to preview the attack.
- Choose **Skills**, **Evolution** or **Records** with a click, tap or Tab. Records combine completed runs across all generals on this device. Choose **Enter Battle** or press Return to deploy.
- Use WASD, arrow keys or drag to move. Attacks fire automatically. Space activates the general's ultimate. Use 1–3 to pick a blessing.
- EXP crystals are blue for 1 XP, jade for 2–5 XP and violet for 6 XP or more. The three sprites use 36, 42 and 50 pixels including the glow on the 1280 × 720 canvas. Crystals bob until they enter pickup range. Their size has no effect on collection or XP.
- Smoke triggers automatically when eight enemies come within 145 units outside a safe zone. A flash and a short sound mark the knockback. The cloud stays at the trigger point and disperses over 1.35 seconds. Protection lasts 2 seconds and the cooldown is 45 seconds. The Effects setting controls the sound.
- Stand in a green inn circle to heal. Combat stops there. Protect the inn or wait for it to reopen.
- Survive ten minutes in Peach Garden and defeat Zhang Jiao. **Next stage** takes the same general to Luoyang Keep at level 1 with fresh equipment and cooldowns. Each stage counts as a separate run.
- **Change general** returns to the current faction. Back out to switch factions or stages. Reloading opens stage selection with Peach Garden highlighted.
- Press P to pause and adjust audio. A completed run records kills, time, victories and run count. Abandoning a run discards its progress.

## Ultimate effects

Press **Space** or tap **Ultimate** during battle. Sun Jian's tigers hit enemies as they travel. Lu Bu's aura travels with him for eight seconds. The other six skills apply their effects immediately and animate at the cast location for 1.25 seconds. Pausing freezes both projectiles and effects.

| General     | Ultimate                | Visual                                                                       |
| ----------- | ----------------------- | ---------------------------------------------------------------------------- |
| Guan Yu     | Azure Dragon Judgment   | Twin jade dragons sweep outward along gold-edged arcs.                       |
| Zhang Fei   | Roar of Changban        | A guardian mask rises over fiery cracks and erupting flames.                 |
| Liu Bei     | Peach Garden Oath       | A peach blossom opens with jade leaves, floating petals and shafts of light. |
| Zhao Yun    | Sevenfold Dragon Thrust | Seven blue lances fan out along the original 68-degree cone.                 |
| Zhuge Liang | Eight Gates Tempest     | Eight trigram seals open as jade gusts rise and leaves spiral inward.        |
| Cao Cao     | Glacial Crown           | Seven ice spires erupt as dropped EXP crystals rush toward Cao Cao.          |
| Sun Jian    | Five Tigers Charge      | Five red tigers leap forward, spreading symmetrically around his facing.     |
| Lu Bu       | Crimson Storm           | Red and black lightning follows the player while speed and damage increase.  |

The seven lances illustrate a single hit. The animation uses the original cast heading even if the player turns. Both renderers use the same effect timing in `Campaign.cpp` and the same sprites baked during asset export.

## SD generals

`roster.mjs` sets the campaign selection order for the C++ tables, portrait buttons and asset export. The internal roster order is Guan Yu, Zhang Fei, Liu Bei, Zhao Yun, Zhuge Liang, Cao Cao, Sun Jian and Lu Bu. Ma Chao and Huang Zhong are temporarily out of rotation. Their existing files and the original web game are preserved. To restore a general, return the corresponding ID to the list, regenerate the content and assets, then rebuild the preview.

The generator keeps the equipment indices stable and disables the starting equipment of inactive generals in the level-up pool. White Lion Spear and Heavenly Falcon Bow cannot be acquired, so their evolutions are also unavailable. Shared stat boosts remain available. Each run still has four equipment slots.

When a general's own starting weapon evolves, the model and battle portrait gain [golden hair](Models/Golden-Hair.webp) for the rest of that run. Guan Yu, Zhang Fei, Cao Cao and Sun Jian also gain golden facial hair. Reaching the weapon's level cap alone or evolving another weapon keeps the original colours. The selection screen and each new run use the original look.

In battle the hero is drawn at 62% of the original scale. `battleHeroScale` in `Campaign.h` is shared by the preview, native scene and fallback stills. The selection model, enemies, movement speed, collision and damage radius are unchanged. Returning to the garden restores the full-size portrait.

[View the eight active generals](Models/roster.webp) after running the exporter. Open the individual `Models/char-*.glb` files in Blender to inspect the meshes, embedded face texture and **Idle**, **Run** and **Attack** clips. Guan Yu, Zhang Fei, Liu Bei, Zhao Yun, Zhuge Liang, Cao Cao, Sun Jian and Lu Bu each have a glTF skin and a single skeleton in metres. Each GLB embeds the resting face texture. The browser adds moving hair, cloth and contour shading. Zhang Fei, Liu Bei, Zhao Yun, Zhuge Liang, Cao Cao, Sun Jian and Lu Bu blink in the browser. Unreal loads the runtime meshes directly.

`Preview/sd-head.js` sculpts the hair, headpieces and beards. `Preview/sd-face.js` shapes the cheeks and paints the expressions. The Vite configuration selects these builders for this edition only. The eight custom rigs use the same runtime conventions. The SD designs use no downloaded game art. Rerun the export before rebuilding the browser preview to refresh the selection thumbnails. The `Models` and `Content/Runtime` directories are generated locally and ignored by Git.

### Editable armatures

After exporting the runtime assets, use Blender 5.3 in background mode to build the editable files. The command opens a fresh scene for each model, checks each action against deformed vertices and verifies an isolated head turn.

```sh
blender -b --factory-startup --python-exit-code 1 -P unreal/Tools/armatures.py
```

Open [Guan Yu](Models/char-guan-yu.blend), [Zhang Fei](Models/char-zhang-fei.blend), [Liu Bei](Models/char-liu-bei.blend), [Zhao Yun](Models/char-zhao-yun.blend), [Zhuge Liang](Models/char-zhuge-liang.blend), [Cao Cao](Models/char-cao-cao.blend), [Sun Jian](Models/char-sun-jian.blend) or [Lu Bu](Models/char-lu-bu.blend) in Blender. The files open in Pose Mode. Play the timeline at 30 fps. Frames 1–60 show Idle, 61–128 show four Run cycles and 129–160 show two Attack cycles. The clips remain separate actions. Mute the **Movement** track in the NLA Editor to pose the rig by hand. Unmute it for playback.

Guan Yu and Zhang Fei each have 33 bones. Both generals keep both wrists attached to **pole** for Idle, Run and Attack. The dragon uses **dragon_head** and eleven **dragon_coil** bones. The red and black serpent uses **imugi_head** and **imugi_coil_1** through **imugi_coil_11**. Liu Bei has 23 bones. **sword_R** and **sword_L** follow their respective wrists, and **phoenix_cross** controls the travelling light in the portable model. Zhao Yun has 20 bones. His right wrist follows his elbow while **pole** follows the root so it can move independently. Move **cape** and **hem** to adjust the cloth or Liu Bei’s front sash. The hem has blended weights. Solid ornaments and armour use single-bone weights. These four rigs have wrist controls. Lu Bu, Sun Jian, Cao Cao and Zhuge Liang also have finger controls.

In the general screen, press **Space** to preview the selected Attack clip. The base clip lasts 0.52 seconds. In battle these eight heroes play the clip on their primary attack. Upgrades can speed up playback to fit the cooldown. Guan Yu and Zhang Fei release their spirits at sample 7 of 16. Liu Bei, Zhuge Liang, Cao Cao, Sun Jian and Lu Bu release their waves at sample 8. Zhao Yun releases his spear at sample 6.

Equipment chosen at level-up adds the same projectile as its owner, including after evolution. Guan Yu's blade sends a green dragon, Zhang Fei's spear sends the red and black Imugi, Liu Bei's swords send the X wave, Zhao Yun's spear launches a spear volley, Zhuge Liang's fan sends piercing green gusts, Cao Cao's sword sends piercing ice waves, Sun Jian's saber sends out a red tiger and Lu Bu's halberd fires red and black lightning. Each secondary item aims at the closest enemy in range and fires on its own cooldown. The selected general keeps their own attack animation, movement, ultimate and gold hair requirements. A secondary attack can launch during the primary wind-up without interrupting it.

The game uses its existing joint transforms and sampled runtime meshes. The GLB exporter in `Preview/skeleton.js` converts them to one skinned mesh with separate face and body materials and an additional transparent effect material for Liu Bei, Zhuge Liang, Cao Cao, Sun Jian and Lu Bu, adds flexible hem motion and compensates for the game camera angle. Blender files are generated outputs. Save manual edits under a separate name before running the exporter again.

### Guan Yu

Choose the first portrait or press **1** and then **Space** to preview the two-handed swing and green dragon. Both wrists stay on the **pole** bone. The sleeves follow the cuffs as the torso turns. In Blender the wind-up peaks at frame 133, the low finish at 138 and the recovery at 142. The beard and cape settle as the grip returns to its starting pose.

His starting weapon and its evolution now send a piercing green dragon forward. Walking sets its direction. When stationary, Guan Yu aims at the nearest enemy in range at the start of the swing. The dragon leaves on Blender frame 136 and travels straight after release. The campaign uses the existing damage, crowd bonus, cooldown and knockback. The head travels at 620 units per second for 0.9 seconds. Its hit radius is 36% of the scaled area, and each cast hits up to 16 enemies once each. The tail is decorative.

The exporter builds the dragon from `Preview/guan/dragon.js`. It embeds the articulated model in the portable skin and renders eight head directions and one coil for the two campaign clients. The game animates the coils along the path of the projectile. The inspection clip compresses the flight to keep it visible beside the hero.

The uploaded front view defines the silhouette, costume and resting expression. The new mesh and motion live in `Preview/guan`. The rear, thickness, moving folds and joint placement are interpretations of that single view. Run `node unreal/Tools/guan-preview.mjs` to render [front](Models/guan-yu-front.png), [three-quarter](Models/guan-yu-turn.png) and [back](Models/guan-yu-back.png) views. The browser uses a studio shader. The [portable model](Models/char-guan-yu.glb) and native meshes use vertex colours with baked shadows, so lighting varies with the viewer.

### Zhang Fei

Choose the second portrait or press **2**, then **Space** to preview the [Imugi attack](Models/Zhang-Fei.gif). The [editable model](Models/char-zhang-fei.blend) and [GLB](Models/char-zhang-fei.glb) use Guan Yu’s swing and release timing. The sculpt in `Preview/zhang` follows the supplied front view, including the swept topknot, pointed moustache, gold beast on one shoulder, braided red cord and diagonal green panel. The rear view and depth are inferred. The **cape** and **hem** bones move the front panel. Zhang Fei carries the [Serpent Spear](Models/serpent-spear.glb) throughout all three clips. The standalone model has its origin at the grip. The two generals share the same swing, with translations scaled to each body. Run `node unreal/Tools/guan-preview.mjs zhang-fei` to render the [front](Models/zhang-fei-front.png), [three-quarter](Models/zhang-fei-turn.png) and [back](Models/zhang-fei-back.png) views.

In battle, Serpent Spear and Thunder Serpent Spear launch a red and black Imugi. The cast uses Guan Yu’s aiming, speed, flight time and piercing rules with Zhang Fei’s own damage, area and cooldown. Last Stand and Roar of Changban are unchanged. The exporter embeds the articulated serpent from `Preview/zhang/imugi.js` in the attack clip and renders the eight head directions and body segment for the game. In Blender, scrub frames 136–143 to inspect the first flight.

### Liu Bei

Choose the third portrait or press **3**. The [Liu Bei model](Models/char-liu-bei.glb) uses the uploaded front view for the red hair, dragon crown, jade clasp and flared green robe. The back of the crown, rear embroidery and movement are interpretations of that view. He holds one jade sword in each hand. Both swords rise and cross in front of him at sample 6. The wave leaves the X at sample 8. In Blender, look at frames 135 and 137 and turn to a three-quarter view to see the wave travel forward. The side ponytail, fringe, hanging sash and sleeves move independently.

In the campaign, both sets of swords turn Liu Bei toward the closest enemy within wave range, even while he runs away. He tracks that enemy until the swords release the X. If the target dies or moves out of range during the wind-up, he picks the closest remaining target in range. With no target, he attacks along his movement heading. The released wave continues straight even if Liu Bei turns.

Damage, knockback and cooldown use the current sword level. The wave moves at 560 units per second for 0.52 seconds, with a radius of 40% of the scaled area stat. It can hit up to 16 enemies once each. The ultimate retains its original effect.

The mesh, face maps and joint motion live in `Preview/liu`. The exporter draws `ui-phoenix-cross.png` from `Preview/liu/wave.js` for the game and embeds the same texture in the GLB. Run `node unreal/Tools/guan-preview.mjs liu-bei` to render the [front](Models/liu-bei-front.png), [three-quarter](Models/liu-bei-turn.png) and [back](Models/liu-bei-back.png) views from the live mesh. The portable GLB keeps the smiling, open-eyed expression.

### Zhao Yun

The [proportion comparison](Models/zhao-yun-comparison.webp) uses the same camera and floor for both renders. The head and hair scale together at the neck. The cloak narrows at the shoulders and the prop scales around the grip. The assembled figure stands about 1.24 m tall and spans 0.80 m across the cloak in the GLB, before the shared battlefield scale.

Choose the fourth portrait or press **4**. The [Zhao Yun model](Models/char-zhao-yun.glb) uses a separate rig in `Preview/zhao`. The uploaded front view guides the chestnut hair, green eyes, jade diadem, silver and blue armour and embroidered cloak. His left arm rests beside his hip with relaxed fingers during Idle, Run and Attack. The rear hair, cape folds and motion are inferred. The garden and Blender previews animate the spear on the rig. View frames 135–144 from the side in Blender.

In battle Zhao Yun faces the selected enemy through the wind-up. At sample 6 of 16 the hand releases the spear. Each projectile uses the held mesh at its own simulated position and keeps its launch direction as Zhao Yun turns. The hand starts recovering at sample 13. The same mesh is used for the upgraded and evolved volleys. The 2D fallback uses the spear sprite. Run `node unreal/Tools/export.mjs` to refresh the native assets before packaging.

Run `node unreal/Tools/guan-preview.mjs zhao-yun` to render the [front](Models/zhao-yun-front.png), [three-quarter](Models/zhao-yun-turn.png) and [back](Models/zhao-yun-back.png) views from the live mesh. To refresh the GLB, menu portrait and Unreal runtime files, run the asset exporter below and rebuild the preview. The GLB stores the open-eyed face and baked shadows. Its lighting depends on the viewer.

### Lu Bu

Choose **Independent** for [Lu Bu](Models/char-lu-bu.glb). The [unarmed T-pose](Models/char-lu-bu-tpose.blend) follows the supplied front view. The back of the helmet, cape embroidery and movement are interpretations. The playable rig has 31 bones. **halberd_R** follows the right wrist, **plume** moves the two red streamers and **crimson_bolt** carries the preview effect in the portable clip. Run `node unreal/Tools/guan-preview.mjs lu-bu` to render the studio views.

**Sky Halberd** targets the closest enemy in range and releases a piercing bolt on sample 8 of the thrust. Level 8 plus **Swift Horse** evolves it into **Thunder Halberd**, which fires three bolts. Lu Bu's hair turns gold for the rest of the run. Other generals can equip either form through normal progression.

**Unrivaled** adds 30% to all weapon damage. **Crimson Storm** grants 45% extra movement speed and multiplies weapon damage by 1.6 for 8 seconds, with a 28-second cooldown from activation. Together these bonuses give 2.08 times the usual damage. The game checks the aura when a projectile launches, including during a wind-up. Existing projectiles keep their launch damage. Pausing or choosing a blessing freezes the timer. When the aura ends, permanent upgrades still apply.

`Tools/lu.mjs` holds the numbers. The model and eight-phase lightning and aura artwork live in `Preview/lu/`.

### Sun Jian (Wu)

Choose **Wu** for Sun Jian. The [model](Models/char-sun-jian.glb) has chestnut hair, a gold tiger crown, a striped mantle and a matching [Tiger Saber](Models/tiger-saber.glb) in the right hand. The front follows the supplied reference. The back and side views are interpretations. The [open-hand T-pose](Models/char-sun-jian-tpose.glb) has 29 bones. The playable version adds **sword_R** and **red_tiger**. The shared rig in `Preview/saber.js` gives Sun Jian and Cao Cao identical wrist motion. Sun Jian has a separate grip offset so the curved tip and silver edge face forward in both the [side view](Models/sun-jian-side.png) and the [release pose](Models/sun-jian-release.png).

The normal swing tracks the nearest enemy and sends one piercing red tiger at sample 8. **Tiger of Jiangdong** grants 25% extra weapon damage while moving. Upgrade Tiger Saber to level 8 and obtain **War Drum** to evolve it into **Blazing Tiger Saber**. It fires a larger, stronger tiger more often. Sun Jian's hair, goatee and portrait turn gold until the run ends.

**Five Tigers Charge** locks the current facing when activated. A swing already winding up becomes the ultimate. Five tigers charge down separate lanes at 16-degree intervals, covering a 64-degree fan. Each travels up to 500 units in 0.95 seconds, deals 85 base damage once per target and can pierce up to 16 enemies. The cooldown is 26 seconds. The next automatic saber swing waits for the charge to finish. Equipment borrowed from other generals stays on its own timer.

The Wu data lives in `Tools/wu.mjs` and the sculpt and eight-frame tiger cycle in `Preview/sun/`. Run `node unreal/Tools/guan-preview.mjs sun-jian` to render the studio views.

### Cao Cao (Wei)

Choose **Wei** for Cao Cao. The [3D model](Models/char-cao-cao.glb) follows the supplied front view, with swept hair, a gold crown, a white feather mantle and purple court robes. The sides, back, sword and poses are original interpretations. The [unarmed T-pose](Models/char-cao-cao-tpose.blend) has 29 bones. The [playable rig](Models/char-cao-cao.blend) has 31 including **sword_R** on the right wrist and **ice_wave** for the portable attack clip.

The Seven-Star Sword aims at a nearby enemy. Cao Cao flicks his sword and releases a piercing ice wave at sample 8 of the swing. Wei Command adds 25% weapon damage while stationary. Level 8 plus Jade Seal evolves the sword into the Glacial Star Blade. Each swing now fires three ice waves. Cao Cao gains [golden hair](Models/char-cao-cao-gold.glb) and a brief burst of ice marks the evolution. This burst deals no damage, attracts no crystals and leaves the ultimate ready if it was available. Other generals can use and evolve the weapon while keeping their own ultimate and hair rules.

**Glacial Crown** raises seven ice spires around the cast point. It deals 96 base damage once within 260 units, knocks enemies away and draws in every EXP crystal on the map, including drops from that hit. The crystals follow Cao Cao until collected. Later drops use his usual pickup radius. The cooldown is 30 seconds.

The campaign data lives in `Tools/wei.mjs`. Both the game and the exported attack clip use the ice artwork in `Preview/cao/ice.js`. After changing that artwork, run `node unreal/Tools/export.mjs` before rebuilding the preview. Run `node unreal/Tools/guan-preview.mjs cao-cao` to render six views.

### Zhuge Liang

Choose the fifth portrait or press **5**. The [model](Models/char-zhuge-liang.glb) adapts the supplied front view with jade hair, a topknot, crossed collar, feathered shoulders, a yin-yang chest panel and embroidered robes. The side and rear views and movements are inferred. Run `node unreal/Tools/guan-preview.mjs zhuge-liang` to render the [front](Models/zhuge-liang-front.png), [turn](Models/zhuge-liang-turn.png), [back](Models/zhuge-liang-back.png), [attack](Models/zhuge-liang-cast.png), [gold](Models/zhuge-liang-gold.png) and T-pose views.

For a direct comparison with the supplied T-pose, open the [front render with empty hands](Models/zhuge-liang-tpose.png). The [unarmed GLB](Models/char-zhuge-liang-tpose.glb) and [editable Blender file](Models/char-zhuge-liang-tpose.blend) use the same geometry in a horizontal rest pose. Their 28 bones include palms, thumbs and two finger joints per hand. The feathered mantle stays on the shoulders while the cuffs turn with the forearms. The unarmed files contain no animation clips.

The [playable rig](Models/char-zhuge-liang.blend) and [gold variant](Models/char-zhuge-liang-gold.glb) have 30 bones. The rig uses **fan_R** on the right wrist, **ribbons** on the head and **cape** and **hem** on the front sash. The portable **jade_gust** bone shows the release at frame 137 in Blender. In battle the fan follows a nearby target through the wind-up, then releases at 0.26 seconds of clip time. Wind Mastery increases weapon knockback by 50%. Level 8 Celestial White Feather Fan plus Art of War evolves into Eight Gates Fan with five gusts. The hair and HUD portrait turn gold only when Zhuge Liang evolves his own fan.

Eight Gates Tempest deals 60 base damage and knocks enemies away in a 280-unit radius. It pulls all existing XP crystals toward the player, including those beyond that radius. Its cooldown is 32 seconds.

### Zhang Jiao

The boss enters at ten minutes. At 50% HP or above, he extends his left arm and releases seven red talismans in an 80° fan, 0.26 seconds into the throw. Each travels at 340 units per second and deals 18 damage before armour. A new attack starts every 2.2 seconds while in range. Moving close no longer triggers a slam, a warning circle or contact damage to the player.

Below 50% HP his hair, brows, moustache, beard and health bar turn gold. The left hand now throws seven golden talismans. The right hand aims again and throws seven more 0.52 seconds later. Each deals 27 damage before armour. The left release locks the colour and number of volleys for that attack. An earlier red volley stays red in flight.

The [normal model](Models/boss-zhang-jiao.glb) and [gold model](Models/boss-zhang-jiao-gold.glb) share a 30-bone rig. The supplied front view guided the design. Side and rear views and motions are inferred. In the [Blender file](Models/boss-zhang-jiao.blend), frames 1–60 show Idle, 61–128 Run, 129–144 ThrowLeft and 145–160 ThrowRight. Both hands have wrist, thumb and finger controls. Run `node unreal/Tools/guan-preview.mjs zhang-jiao` to render the [front](Models/zhang-jiao-front.png), [back](Models/zhang-jiao-back.png), [left cast](Models/zhang-jiao-left.png), [right cast](Models/zhang-jiao-right.png) and [gold phase](Models/zhang-jiao-gold.png). The [combat preview](Models/Zhang-Jiao.gif) uses a test encounter with an accelerated phase change.

### Luoyang Keep and Dong Zhuo

The second stage is a walled courtyard with five healing inns. Seven overlapping waves bring purple guards, fast red raiders and horned shield sentinels. The stage uses its own patrols, buildings and spawn positions. The source for both clients is [luoyang.mjs](luoyang.mjs). Rebuild the content, assets and preview after changing the layout.

Dong Zhuo arrives at ten minutes. He approaches until within 211 units, then plants his feet and locks the red sector in place. Both swings last 1.2 seconds. The moving white edge reaches the boundary at 0.9 seconds, when the hit is resolved once. The physical slam sound honours the Effects setting.

| Attack     | Area                             | Damage before armour | Trigger                                                           |
| ---------- | -------------------------------- | -------------------- | ----------------------------------------------------------------- |
| FrontSlam  | 160° ahead, radius 315           | 70                   | First swing of every attack, at least 3.65 seconds between starts |
| Aftershock | 360° around the boss, radius 258 | 56                   | Only if HP is strictly below half at the end of FrontSlam         |

Dodge behind him or leave the red sector. Below half health, keep moving out of the purple circle. Neither swing tracks the player once the first warning appears. The [combat clip](Models/Dong-Zhuo.gif) uses a staged encounter at 45% HP and a high-health hero to show both hits.

The [30-bone GLB](Models/boss-dong-zhuo.glb) and [Blender scene](Models/boss-dong-zhuo.blend) use the supplied front view as a reference. The side, back and animation are original interpretations. The [club](Models/oni-club.glb) follows the right wrist. In Blender, Idle spans frames 1–60, Run 61–128, FrontSlam 129–164 and Aftershock 165–200. Run `node unreal/Tools/guan-preview.mjs dong-zhuo` for [front](Models/dong-zhuo-front.png), [turn](Models/dong-zhuo-turn.png), [back](Models/dong-zhuo-back.png), [windup](Models/dong-zhuo-windup.png), [slam](Models/dong-zhuo-slam.png) and [aftershock](Models/dong-zhuo-radial.png) views.

### Garden and interface

The level-up cards use a rendered view of the 3D feather fan and 13 illustrations from `Art/blessings.png`. The first row holds the four weapons, the middle rows hold eight passives and the last row supplies the healing peach and ornaments. `Tools/blessings.mjs` maps the cells by item ID and bakes the gold-framed badges during the interface export. Purple marks equipment, jade marks passives and the peach has a pair of blossoms. These colours identify the item type. Level, stats and evolution requirements still come from the campaign data.

Hair surfaces are marked in each general's model builder. The browser recolours only those vertices, preserving the original lighting and streaks. The exporter writes a matching `.rgb` palette for each affected Unreal mesh, plus the evolved portrait and sprite. Regenerate the assets after changing these markings.

The asset exporter bakes contact shadows for the eight active generals and both bosses and renders the hero portraits. It then runs `Tools/interface.mjs` to generate the portrait buttons, scrolls, panels and HUD from local artwork, including `Art/peach-garden.png`. The browser loads the shadow maps separately at startup. Rerun the full exporter after changing geometry. The stage illustrations and faction standards come from `Tools/selection.mjs`. For interface art changes alone, run `node unreal/Tools/interface.mjs` after the first export and rebuild the preview.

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

Allow the bundled Python and Editor Scripting plugins to initialize. [Unreal Editor startup scripting](https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python) runs `Content/Python/init_unreal.py` to create the instanced material and import missing sounds. Check `/Game/Generated` for M_EW and all seven sounds, including `smoke` and `slam`, before Play or packaging. If audio changes, reimport the affected generated sound. The included GameMode uses the Engine Entry map, a fixed orthographic camera and the C++ HUD. Use a standalone game window for Escape and focus testing. The HUD exposes Blueprint callable actions and level-up and run-end events. No external MCP service is needed at runtime.

Native editor compilation, material creation, packaged rendering and input still need a machine with UE5. Validate orientation, character poses, tile seams, 500 visible enemies, repeated runs, profile persistence and frame timing there. The native art uses simplified lighting, crowd motion, effects and outer scenery. Native saves use slot `EndlessWarProfileV1`. They never write to the original IndexedDB profile. Confirm the battle music license in [credits](../docs/CREDITS.md) before distribution.

## Rebuild and test

For a fresh browser build, point WASI_SDK_PATH to an extracted [WASI SDK](https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-25) installation. The SDK is a build tool only.

```sh
export WASI_SDK_PATH=/path/to/wasi-sdk
# Refresh the selection art for an existing Runtime directory after the first asset export.
node unreal/Tools/interface.mjs
sh unreal/Tools/build-preview.sh
node unreal/Tests/wasm.mjs
clang++ -std=c++20 -O2 -ffp-contract=off -Wall -Wextra -Werror unreal/Source/EndlessWar/War.cpp unreal/Source/EndlessWar/Campaign.cpp unreal/Tests/smoke.cpp -o /tmp/ew-check
/tmp/ew-check
corepack pnpm exec vite preview --config unreal/Tools/vite.config.mjs --host 127.0.0.1 --port 4177 --strictPort
```

The native tests check the unlock, the exact half-health boundary, the hit timing and movement behind the locked sector. A full seed 7 replay starts Liu Bei in Luoyang at level 1 and wins after facing both swings. The WASM replay takes **Next stage** after victory and checks the level and kill reset.

While the preview is running use `node unreal/Tests/preview.mjs` from a second shell. The native and WASM tests replay seed 7 with Guan Yu stationary and Liu Bei moving. Both Liu Bei runs use the same stick inputs. The first replay leaves the swords unevolved and ends in defeat at tick 38,115 with 4,114 kills. The run prioritizing sword upgrades evolves the swords and wins at tick 38,510 with 4,115 kills. Both Zhuge Liang WASM replays evolve the fan and encounter both golden throws. Continuing the same circular path results in defeat at tick 37,428. Widening the turn and casting Eight Gates Tempest during the boss fight wins at tick 40,051. Additional replays use seed 5 for Cao Cao, seed 22 for Sun Jian and seed 1 for Lu Bu. All three level the weapon through blessing choices, check the golden portrait and evolved gear, and start a fresh run to verify the reset. A separate seed 1 replay checks that choosing Serpent Spear at level 2 adds the Imugi to Liu Bei’s X wave. Recheck these results after changing compilers or content because floating-point differences can affect late crowd positions.
