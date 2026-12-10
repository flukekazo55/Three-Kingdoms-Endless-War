# Art Direction

## Vision

**A cheerful storybook Three Kingdoms.** Legendary generals as cute, polished 3D chibi heroes in a sunny
ancient-Chinese fantasy world of green fields, banner-lined villages, temples and misty mountains. It should
feel cozy and adventurous, and friendly enough for casual players. The warmth of classic East Asian online
RPGs is the reference point, rendered to 2D sprites for a top-down 3/4 action roguelite. It is built for web
first and must still read on a phone.

### Pillars

1. **Cute first.** Rounded, soft, toy-like. Nothing grimdark, gory or realistic.
2. **Readable at speed.** With 500 units on screen, every silhouette, colour and effect must say "who" and "what" at a glance.
3. **Legend, our way.** Use traditional iconography (Guan Yu's red face, long beard, green robe and crescent
   glaive), always interpreted in our own designs.
4. **Original only.** No character, costume, logo, model, texture or UI is copied or traced from any existing
   game. Capture the _feeling_, never the specifics.

## Characters

| Trait       | Rule                                                                                                                                                                        |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Proportions | 2.5–3 heads tall: oversized head, compact body, short limbs. Same across the cast. (The current set is a little more extreme, at about 2 heads, and is due for a redesign.) |
| Face        | Large expressive eyes with two highlights, small nose, simple mouth. Confident and friendly, never scary.                                                                   |
| Shapes      | Rounded volumes, soft bevels, chunky readable armour plates. Detail is simplified, not removed.                                                                             |
| Costume     | Elegant Chinese fantasy: layered robes, lamellar armour, cloud and dragon motifs, gold trim.                                                                                |
| Materials   | Smooth painted plastic/vinyl look; metal as warm gold with soft speculars; cloth with gentle folds.                                                                         |
| Pose        | Front 3/4 view, standing, feet apart, weight centred. Feet must sit on the sprite pivot.                                                                                    |

**Signature colour per general**, which is also their faction read:

| General     | Main colour           | Accent       | Signature weapon            |
| ----------- | --------------------- | ------------ | --------------------------- |
| Guan Yu     | Jade green            | Gold, red    | Green Dragon Crescent Blade |
| Zhang Fei   | Charcoal/black        | Bronze       | Serpent Spear               |
| Liu Bei     | Imperial yellow-green | Gold         | Phoenix Twin Swords         |
| Zhao Yun    | Silver-white          | Sky blue     | Silver Dragon Spear         |
| Ma Chao     | White                 | Silver, red  | White Lion Spear            |
| Huang Zhong | Amber                 | Bronze       | Heavenly Falcon Bow         |
| Zhuge Liang | White, navy           | Feather grey | White Feather Fan           |

**Enemies** have simpler silhouettes, less trim and fewer colours, and are smaller than heroes (72 px versus
100 px body height):

- **Yellow Turbans:** yellow headbands, earth-brown cloth, rough wooden or iron weapons. Goofy, not menacing.
- **Elites:** grey or iron armour plus one faction accent.
- **Bosses:** about 2× scale, with a unique silhouette element (Zhang Jiao: tall hat, taiji staff, yellow aura).

## Weapons

Fantasy weapons with soft, readable shapes: oversized heads, thick hafts, rounded tips and gold fittings. Each
must read as a silhouette at 64 px. Gemstones and dragon or phoenix ornaments are welcome, but not at the cost
of shape clarity.

## World

Full stage concept: [ENVIRONMENT_CONCEPT.md](ENVIRONMENT_CONCEPT.md).

| Biome             | Look                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| Fields (stage 1)  | Lush rolling grass, wildflowers, dirt paths, scattered rocks and stumps. |
| Villages          | Terracotta and red-tile roofs, white walls, lanterns, banners, carts.    |
| Temples           | Red pillars, gold eaves, stone stairs, incense, cherry or plum blossom.  |
| Bamboo and rivers | Fresh greens, arched bridges, lily pads.                                 |
| Mountains         | Soft blue-green peaks, mist layers, pine trees, waterfalls.              |

- **Ground** tiles are seamless, low in contrast and slightly desaturated compared with units, so heroes and
  enemies pop.
- **Props** are chunky and rounded like the characters. Tall props sit at the edges of the play area, never
  across the player's path.
- **Banners** carry faction colours and simple original glyphs. Never use real logos.

## Lighting and rendering

- Soft key light from the top-left, warm sun tone, cool sky fill and a gentle rim light on characters.
- Ambient occlusion in creases. No hard cast shadows; instead, every unit gets a baked soft ellipse shadow.
- Clean, polished finish: smooth gradients, no noise, no grunge, no outlines (separation comes from the rim light and the shadow).

## Camera

Top-down 3/4, about 35–45° from vertical. Characters are drawn front-facing 3/4 and flipped horizontally
for left/right. Units are depth-sorted by their feet (y).

## Palette

| Use             | Hex       | Note                                       |
| --------------- | --------- | ------------------------------------------ |
| Grass           | `#86C86A` | Ground base, kept below unit saturation    |
| Grass shade     | `#5FA552` |                                            |
| Sky / mist      | `#BFE3F5` |                                            |
| Roof terracotta | `#C8553D` |                                            |
| Gold / UI       | `#F2C230` | Trim, rare drops, UI borders               |
| Cinnabar        | `#B8322A` | Buttons, danger                            |
| Lacquer         | `#22150E` | UI panels                                  |
| Shu green       | `#2F8F5B` | Player faction                             |
| Yellow Turban   | `#E8B923` | Enemy faction, so never used on the player |
| XP blue         | `#3FA9F5` | XP gems                                    |

## Effects (VFX)

- Bright, additive, short: under 250 ms for hits, about 300 ms for weapon swings.
- Weapon-coloured arcs and trails (jade for Guan Yu, silver for Zhao Yun), sparkles and soft puffs.
- Never hide enemies. Never flash the whole screen, for accessibility and readability.

## UI

Dark lacquer panels, gold borders and cinnabar primary buttons, with rounded corners and cloud-scroll corner
ornaments. Big touch targets of 44 px or more. Use a friendly rounded typeface for numbers; titles may use a
brush-style display face.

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

### XP gem

The gem is the most common sprite on screen, so it must read at 20 px: bold silhouette, few facets, bright
highlight. It must not be yellow (enemy colour). It ships as `assets/fx/gem.png` (transparent, about 40×48 px at 2×).

> Original cute stylized 3D game pickup icon: a small magical spirit crystal for an ancient Chinese fantasy
> chibi game, chunky rounded teardrop gem shape with 4 to 6 big soft facets, glowing sky-blue to cyan
> gradient, bright white specular highlight on the top left, soft inner glow, tiny sparkle star beside it,
> thin gold cloud-pattern cap on top, polished vinyl-toy render, soft lighting, readable silhouette at very
> small size, centered, front view, single object, plain white background. Original design, no text.

Tier variants, if XP tiers are added later: swap the colour to "jade green" (medium) or "rose red with
gold" (large), keeping the shape.

Environment and UI prompts are in [ENVIRONMENT_CONCEPT.md](ENVIRONMENT_CONCEPT.md) and [UI_DESIGN.md](UI_DESIGN.md).

### Negative prompt

Use this with every generation prompt:

> pixel art, photorealistic, dark horror, gritty realism, ultra realistic skin, western medieval armor,
> sci-fi elements, cyberpunk, modern clothing, low detail, messy composition, dull colors, muted colors,
> horror mood, realistic anatomy, giant muscular proportions, copyrighted logo, copied character design,
> watermark, blurry image, deformed face, broken hands

## Key visual (cover / login screen)

The game's identity image, built from our own character designs.

- **Heroes** (the main cast, as in the group concept above):
  - centre: Guan Yu, the green warrior with the guandao;
  - left: Zhao Yun, the silver lancer;
  - right: the fierce red-armoured halberd warrior, played in game by Zhang Fei for now;
  - front: Zhuge Liang, the strategist with the feather fan.

  They stand in a shallow V, with heads at slightly different heights.

- **Setting:** a village on green hills behind them, with a red paifang gate, red and gold banners, a temple
  roof on the hill, soft blue mountains, a blue sky with puffy clouds, and peach petals in the air.
- **Light:** late-morning sun from the top left, a warm rim light on the heroes and a soft bloom.
- **Composition:** the heroes fill the lower 60 %. Keep the top 25 % calm sky for the logo, and keep the
  edges clear so it crops from 16:9 (web) to 9:16 (mobile login).
- **Logo:** an original wordmark, to be designed separately. Never use existing game or brand logos.

> Key visual, original cute 3D chibi heroes, 2.5 to 3 heads tall: four ancient Chinese fantasy generals
> standing together in a V formation (centre: long-bearded noble warrior in green and jade armour with a
> guandao; left: young lancer in silver-white armour with a spear; right: fierce warrior in red armour with a
> halberd; front: clever strategist in white and navy robes with a feather fan), in front of a colourful Chinese fantasy village on green hills, red paifang gate, red and gold
> banners, temple on a hill, soft blue mountains, blue sky, soft clouds, drifting peach petals, bright
> late-morning light, warm rim light, polished vinyl-toy render, vibrant cheerful adventurous mood, empty sky
> at the top for a logo, game cover art. Original characters, no logos, no text.

## Current art status

- **Real art:** 7 generals (Zhao Yun, Guan Yu, Zhang Fei, Liu Bei, Zhuge Liang, Ma Chao, Huang Zhong) and
  6 signature weapons, from the project's "Master Style V5 – Extreme SD 3D" set. They define the target
  style; new art must match their proportions, lighting and gold-trim detailing.
- **Enemies:** the Yellow Turban Soldier (`999_soldier`, saber composited into his hand) is real art.
- **Still placeholders** (drawn in code at boot): Zealot, Armored Rebel, Zhang Jiao, effects, gems, the ground
  and the village props.
  Next priorities: Zhang Jiao, then the Zealot and Armored Rebel in the soldier's style, then the ground tile and props.
- **Key visual:** the painted cover (`assets/ui/cover.jpg`) is the loading and title screen. The live scene in
  `menu-scene.ts` (real hero art and placeholder props) remains behind character select and as the fallback.
- Huang Zhong's bow is part of his GIFs (`006_huang_zhong/`); there is no separate weapon sprite.
