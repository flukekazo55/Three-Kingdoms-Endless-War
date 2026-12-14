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

The roster and battle HUD use the same 1024 × 512 WebP. Run `pnpm portraits` to render it
from the 3D rigs with the terrace camera. The exporter adds a coloured sky and small flecks of
light behind each face. `packages/game-engine/src/face-sheet.ts` defines the eight sprite keys,
cell order and sky colours. The first seven cells are the playable generals. Zhang Jiao occupies
the last cell. The crop keeps the eyes visible within the round HUD mask.
