# Art Direction

## Vision

**Lanterns at dusk.** The journey begins above Taoyuan at sunset. By the time the player reaches
Brook Inn, the lanterns are lit. The camera looks down on chibi generals, indigo roof tiles, pools
of amber light and a blue stone courtyard. The warm highlights on the generals and the jade ring
at the player's feet keep their movement readable in a crowd.

### Pillars

1. **Cute first.** Rounded, soft, toy-like. Nothing grimdark, gory or realistic.
2. **Readable at speed.** With 500 units on screen, every silhouette, colour and effect must say "who" and "what" at a glance.
3. **Legend, our way.** Use traditional iconography (Guan Yu's red face, long beard, green robe and crescent
   glaive), always interpreted in our own designs.
4. **Original only.** No character, costume, logo, model, texture or UI is copied or traced from any existing
   game. Capture the _feeling_, never the specifics.

## Characters

| Trait       | Rule                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------- |
| Proportions | About 2.5 heads tall with a large face, compact torso and short limbs.                            |
| Face        | Paint tapered brows, shaded irises, catchlights and expression lines on the rounded head. |
| Shapes      | Curved crests, flowing plumes and overlapping plates that stay legible from above.                |
| Costume     | Layered robes, lamellar armour, coloured gems and gilt cloud motifs.                              |
| Materials   | Warm edge light catches metal trim, hair strands and folds in the cloth.                          |
| Pose        | Turn each general toward the viewer enough to show the eyes and the full prop silhouette.   |

**Signature colour per general**, which is also their faction read:

| General     | Main colour           | Accent       | Signature weapon            |
| ----------- | --------------------- | ------------ | --------------------------- |
| Guan Yu     | Jade green            | Gold, red    | Green Dragon Crescent Blade |
| Zhang Fei   | Deep teal             | Crimson       | Serpent Spear               |
| Liu Bei     | Emerald green         | Gold         | Phoenix Twin Swords         |
| Zhao Yun    | Azure blue            | Aqua     | Silver Dragon Spear         |
| Ma Chao     | Ivory                 | Gold, red    | White Lion Spear            |
| Huang Zhong | Amber                 | Bronze       | Heavenly Falcon Bow         |
| Zhuge Liang | Ivory, navy           | Jade | White Feather Fan           |

**Yellow Turban rebels** are human bandits. Bright, layered yellow turbans cover the crown
of the head so the faction is clear from above, even when facing away. The soldier has a scar,
a broken tooth and a sabre. The faster zealot wears a face covering and carries paired short blades.
The armoured captain wears blue plates and has a moustache, a jewelled headband and a broad axe.

**Zhang Jiao** wears a garnet crown, ochre robes and prayer beads. A rotating gold wheel with
paper seals frames his head. The open centre keeps the ground effects visible.

## Weapons

Fantasy weapons with soft, readable shapes: oversized heads, thick hafts, rounded tips and gold fittings. Each
must read as a silhouette at 64 px. Gemstones and dragon or phoenix ornaments are welcome, but not at the cost
of shape clarity. Guan Yu and Zhang Fei carry their long props diagonally across the chest.
Zhao Yun rests his spear point down to distinguish his silhouette from Ma Chao's upright pose.

## World

Full stage concept: [ENVIRONMENT_CONCEPT.md](ENVIRONMENT_CONCEPT.md).

| Biome             | Look                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| Fields (stage 1)  | Lush rolling grass, wildflowers, dirt paths, scattered rocks and stumps. |
| Villages          | Indigo and red-tile roofs, glowing windows, lanterns and market stalls.  |
| Temples           | Red pillars, gold eaves, stone stairs, incense, cherry or plum blossom.  |
| Bamboo and rivers | Fresh greens, arched bridges, lily pads.                                 |
| Mountains         | Soft blue-green peaks, mist layers, pine trees, waterfalls.              |

- **Ground** tiles are seamless, low in contrast and slightly desaturated compared with units, so heroes and
  enemies pop.
- **Props** are chunky and rounded like the characters. Tall props sit at the edges of the play area, never
  across the player's path.
- **Banners** carry faction colours and simple original glyphs. Never use real logos.

## Lighting and rendering

A warm directional key and cool sky fill light the scene. Static architecture casts cached shadows.
Moving units use soft contact shadows. The building kit carries anchors for the window and lantern
glows. Keep the centres bright and the outer light soft enough to see enemies approaching.

## Camera

The orthographic camera looks down at 46.8° from the horizontal. Characters turn continuously in
the 3D view. The sprite fallback flips the characters horizontally and sorts them by their feet.

## Palette

| Use             | Hex       | Note                                       |
| --------------- | --------- | ------------------------------------------ |
| Stone           | `#586474` | Courtyard paving                           |
| Jade            | `#7CE3C4` | Stat bars and bundled XP                   |
| Sky / mist      | `#BFE3F5` |                                            |
| Roof terracotta | `#C8553D` |                                            |
| Gold / UI       | `#F1CB84` | Trim, rare drops, UI borders               |
| Cinnabar        | `#B8322A` | Buttons, danger                            |
| Ink             | `#081724` | UI panels                                  |
| Shu green       | `#2F8F5B` | Player faction                             |
| Yellow Turban   | `#E8B923` | Enemy faction, so never used on the player |
| XP blue         | `#3FA9F5` | Common XP crystals and the XP bar          |

## Effects (VFX)

The base attack establishes a colour and motion. Evolution adds a second motif. Reserve the
largest silhouettes for ultimates and keep the hit numbers readable over them. Use a short local
spark on impact and avoid full-screen flashes.

| General     | Base attack                       | Evolution                    | Ultimate                                             |
| ----------- | --------------------------------- | ---------------------------- | ---------------------------------------------------- |
| Guan Yu     | Jade crescent                     | Coiling horned dragon        | Two dragons orbit a gold seal                        |
| Zhang Fei   | Vermilion sweep and ground cracks | Violet lightning             | Three expanding shock waves and a guard seal         |
| Liu Bei     | Twin gold and orange arcs         | Paired phoenixes             | Rising phoenix and inward peach petals               |
| Zhao Yun    | Blue thrust                       | Ice shards and silver glints | Seven thrusts and an ice dragon                      |
| Ma Chao     | Ivory and gold sweep              | Lion crest and claw marks    | Three lion spirits in a forward fan and a guard seal |
| Huang Zhong | Amber arrow                       | Fire feathers                | Falcon leading a staggered volley                    |
| Zhuge Liang | Turquoise gust                    | Feather trails               | Eight trigrams and spiralling wind                   |

## UI

Use deep ink panels, gold rules, cut-corner cinnabar buttons and serif display lettering. Use
system sans-serif for instructions and stats. The HUD leaves the battlefield centre unobstructed.
The roster places the animated general on the terrace and uses a seven-portrait strip. On phones
the preview sits above the details and the strip remains within thumb reach.

## Readability rules

1. Every unit has a baked soft shadow, with at least 30 % value contrast against the ground.
2. Visual weight runs player > boss > elite > normal enemy. The player is never yellow.
3. Effects stay brief and additive.
4. Test every new sprite at 1× game zoom on a phone-sized viewport, in a 300-enemy crowd.

## Producing new art

Deliver PNGs on a plain white background, front view, full body, one character per image. Put each in
`three_kingdoms_assets/NNN_name/character.png` and run `pnpm art` (see [ASSET_PIPELINE.md](ASSET_PIPELINE.md)).
The pipeline removes the background, scales the body to game size and adds the shadow, so proportions can change freely.

### Character prompt template

Fill in the brackets.

> Design an original playable character for a cute fantasy Three Kingdoms game. Stylized 3D chibi fantasy
> MMORPG, cute and colorful, large expressive eyes, oversized head, compact body around 2.5 to 3 heads tall,
> polished game-ready concept art, bright colors, soft lighting, rounded forms, appealing and friendly.
> Based on a Three Kingdoms general: ancient Chinese fantasy armor, elegant robe and armor combination, iconic
> silhouette readable from a top-down action game view, heroic but adorable.
> Name: [NAME]. Role: [warrior / lancer / strategist / assassin / tank / support]. Primary weapon: [WEAPON].
> Personality: [brave / calm / clever / fierce / noble]. Dominant colors: [COLORS]. Fantasy motifs:
> [dragon / phoenix / thunder / jade / flame / wind].
> Full body, single character only, front view, clean plain white background, high detail, suitable for 3D
> model creation later. Original design, not a copy of any existing commercial game character.

### Guan Yu

> Design an original cute fantasy Three Kingdoms hero based on Guan Yu. Stylized 3D chibi fantasy MMORPG,
> colorful and charming, polished game concept art, large head, compact body, soft lighting, rounded shapes,
> cute but heroic. Guan Yu inspired warrior, long black beard, confident and noble expression, green and jade
> armor, gold dragon decorations, flowing green robe, fantasy Chinese warrior outfit, carries a large guandao,
> readable silhouette for an action game, powerful but adorable. Full body, single character, front-facing,
> clean plain white background, highly readable, original design for game production.

### Main cast group concept

> Group concept art for a cute fantasy Three Kingdoms game. Stylized 3D chibi fantasy MMORPG, bright,
> colorful, polished, cute and adventurous, soft lighting, cheerful fantasy atmosphere. Four original playable
> heroes standing together as the main cast in a centered composition: a green warrior with a guandao, a
> silver lancer with a spear, a clever strategist with a feather fan, and a fierce red-armored warrior with a
> halberd. Clean fantasy background with an ancient Chinese village and mountains in the distance. Fun and
> friendly online RPG mood. Original designs only, not a copy of any existing game.

### Inventory icons and XP crystals

Frame each item for a 24 px HUD slot. Show the crest on a long weapon in close-up and use the
general's costume colours. Evolved forms add a sweeping pair of light trails around the silhouette.
A round gold seal identifies each ultimate. Keep the centre of the seal readable at phone sizes.

The same faceted crystal appears above the street and beside the XP bar. A gold lotus cup supports
the stone. Keep the central facets visible between the small glints and use these cuts for drops.

| XP value | Colour   | Shape                        |
| -------- | -------- | ---------------------------- |
| 1        | Sky blue | Single six-sided stone       |
| 2–5      | Jade     | Extra prism points           |
| 6+       | Violet   | Larger points and gold crown |

### Negative prompt

Use this with every generation prompt:

> pixel art, photorealistic, dark horror, gritty realism, ultra realistic skin, western medieval armor,
> sci-fi elements, cyberpunk, modern clothing, low detail, messy composition, dull colors, muted colors,
> horror mood, realistic anatomy, giant muscular proportions, copyrighted logo, copied character design,
> watermark, blurry image, deformed face, broken hands

## Key visuals

The loading and title screens share `assets/ui/war-at-dusk.webp`. The wordmark, seal, embers and
controls are live elements so they can move below Guan Yu in portrait mode. The roster uses
`assets/ui/terrace.webp`. Its podium centre lies 31.25% across the image and 68.5% down. Align
the model's feet to the podium. Match the costume colours, headdress and expression across the
live model, the fallback still and the faces in `assets/ui/general-faces.webp`.

See [the artwork prompts](MENU_ART.md) and [the asset pipeline](ASSET_PIPELINE.md).
