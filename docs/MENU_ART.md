# Menu artwork

Both backgrounds are original 1672 × 941 illustrations generated with the built-in ImageGen tool.
WebP copies live in `packages/game-assets/assets/ui/` and are loaded by the DOM. All lettering,
controls and general previews are separate from the paintings.

## war-at-dusk.webp

```text
Use case: stylized-concept
Asset: a spectacular wide 16:9 landscape key visual for the title screen of an original fantasy Three Kingdoms game. A polished cinematic hand-painted anime adventure game illustration. No typography or logo anywhere. Composition made for a separate UI overlay: the LEFT 42 percent needs to remain dark atmospheric negative space, deep midnight ink-teal shadow of a mountain with swirling mist and a few subtle tiny golden sparks. It transitions organically into the bright scene on the right, no visible division.
On the RIGHT side, a single adorable but formidable stylized chibi Chinese general, Guan Yu, stands on the weathered curved roof ridge on a high overlook, turning three quarters toward the left. His large head and expressive intense dark eyes, dramatic black brows, deep warm copper skin, magnificent flowing black beard, emerald jade helmet with gilded cloud ornament, long sweeping crimson plume, intricately detailed verdant lamellar armor with stunning gold trim and flowing turquoise-green cloak, and jade crescent glaive are iconic. Animated feature film quality illustration with sculptural dimensional forms, about two and a half heads tall, slightly oversized expressive face. He fills much of the right half, helmet and face near 72% across and 35% down. Preserve readable full silhouette with sweeping ribbons. The central distance is an exquisite ancient Chinese town with layered indigo tiled rooftops, a tall pagoda and dozens of glowing red lanterns along a winding river disappearing into misty teal mountains. Giant luminous pale amber setting sun behind his helmet silhouettes the general, coral peach dusk cloud strokes, tiny flock of birds, painterly peach branches near upper right, floating peach petals. Luminous gold rim lighting, rich contrasts, delicate brushwork with crisp contours on the hero, deep indigo shadows. Evocative, heroic, playful, beautiful. Full bleed illustration, no panels, no writing, no graphic symbols, no badge, no frames, no watermark, no other characters, no UI. Original design.
```

## terrace.webp

```text
Use case: stylized-concept
Create the original ultra-polished 16:9 widescreen painted background for a Chinese fantasy adventure game character selection screen. Background ONLY, no characters, no people, no UI, no text. A gorgeous stylized anime landscape with rich brushwork, luxurious cinematic color. The viewer stands on an elevated ancient Chinese stone terrace looking across the lantern-lit roofs of a Three Kingdoms town toward a golden sun at dusk, pale teal misty karst mountains and slender silhouettes of distant pagodas on the horizon. A large horizontal ellipse low round raised stone dais with a delicate gold inlaid geometric circular pattern, jade stone and gold carved trim. Center the dais precisely at 31 percent from the LEFT of the image and 72 percent down the frame. Dais width about 37% of the canvas, height of ellipse about 13%, below it a few steps. The surface of the platform is completely empty for a character to stand on later. Make a bright warm peach sky, cream sun and golden atmosphere only on the left half with contrast against cool midnight blue roof tiles in the middle distance, red lanterns hanging from blossoming peach tree branches framing the far upper left edge. Tiny drifting pink petals. The RIGHT HALF of the image is dominated by the very dark, deep ink-navy silhouettes of a wooden pavilion in soft shadow, almost black, very subtle, low detail, providing quiet negative space for a later interface. Blend naturally toward the center. Strong perspective, dreamy, ornate, magical lighting, painterly, adventure game production art. Full bleed, no watermarks, no border, no writing, no emblems, no typography, no figures or animals.
```

## general-faces.webp

The built-in ImageGen tool used `war-at-dusk.webp` as its reference for this 1774 × 887 WebP.
The roster and battle HUD share the first seven portraits. The eighth cell is reserved for
Zhang Jiao. Keep the four-column layout in sync with `avatarFor` in `game-engine/src/ui-model.ts`.

```text
Use case: stylized-concept. Adapt the provided original game key art into ONE landscape 2:1 portrait sprite atlas for the game's HUD. Replace the full scene with an EXACT four-column by two-row grid. Eight equal square head-and-shoulders portraits, each is edge to edge with sharp straight invisible cuts, no gaps, no border, no captions, no type or logos. Every cell must work as a tiny circular avatar with eyes horizontally centered at 49% height of its own cell. Every character looks slightly left, clear three-quarter view, dynamic close up, very distinct faces, oversized heads as in the reference. Warm sunset rim light, vivid hair, defined eyebrows, brilliant jewel eyes, gilded ornate armor and expressive storybook brushstrokes. Rich fantasy chibi illustrated feature-film rendering faithful to the reference's original Guan Yu with painterly gradients, luminous skin, crisp dark outlines. Gorgeous but simple painterly bokeh background in an accent color specific to each tile. Keep each face, hair and costume inside its own cell. Use the full 2:1 landscape canvas, exactly 4 squares across and 2 down, no empty margins.
Top row from left to right:
1 Guan Yu exactly like the source hero with deep copper cheeks, magnificent black flowing beard and long moustache, fierce brows, emerald green and gold winged warrior cap with round green jewel, crimson plume, green cloak, amber sunset behind.
2 Zhang Fei, broad and boisterous with unruly mane of spiky black hair, thick short curly black beard and turned-up mustache, fierce confident laughing expression, dark red warrior headband and bronze tiger crest, black and bronze armor, red background.
3 Liu Bei, kind handsome warm smile, groomed black hair in high golden royal topknot with jade pin, clean jaw, chartreuse green embroidered imperial robe and gold collar, sunlit spring green background.
4 Zhao Yun, young courageous male with sharp clear blue eyes, no facial hair, windblown raven hair, elegant swept silver and cobalt winged helmet with sapphire and blue plume, ice blue scarf, pale blue background.
Bottom row from left to right:
5 Ma Chao, resolute young prince with thick silvery white mane, formidable white lion headdress with tiny gold ears, gold trim and red ruby, crimson scarf, clean jaw, white and gold plates, coral sunset background.
6 Huang Zhong, stern suntanned elderly archer with flowing silver-white beard, thick white arched eyebrows, gold and oxblood elaborate helmet, orange scale armor, amber background.
7 Zhuge Liang, handsome wise strategist, thoughtful expression, slender moustache and neat short black goatee, tall navy pleated scholar cap with turquoise gem, ivory white and teal robes, edge of white feather fan, teal background.
8 Zhang Jiao, adult mystic antagonist with long pale grey hair and beard, yellow and ocher Taoist crown, gold glowing eyes, dark purple storm background. No other characters.
```
