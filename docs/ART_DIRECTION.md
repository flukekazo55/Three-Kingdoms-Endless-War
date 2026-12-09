# Art Direction

## Target look

Bright, friendly fantasy-MMO presentation: **stylised 3D-looking chibi characters rendered to 2D sprites**,
seen from a top-down 3/4 camera. The game's mood takes cues from colourful 2.5D MMORPGs such as TS3 Saga
Online (soft light, rounded shapes, cheerful palette). **No pixel art**, and **nothing copied**: all models,
textures, logos and character designs must be original.

## Characters

- Proportions: head ≈ 40–45 % of total height, compact body, short limbs. Keep the same proportions across the cast.
- Big expressive eyes with highlights, rounded geometry, soft key light from the top-left, gentle rim light.
- Ancient Chinese fantasy armour in saturated colours, detailed hair and accessories.
- Each general has one signature weapon readable at 64 px: Guan Yu's crescent glaive, Zhao Yun's
  spear, Zhuge Liang's feather fan.
- Use traditional iconography (Guan Yu's red face and long beard, green robes) interpreted in our own style.
- Enemies follow simpler silhouettes and faction colour coding: Yellow Turbans = yellow headbands and
  earth tones; elites = grey armour; bosses ≈ 2× scale.

## Environments

Grasslands, villages, temples and palaces, bamboo forests, mountains and rivers. Saturated greens, warm
roofs (red and terracotta), clear sky tones. Ground tiles must tile seamlessly, with low contrast so units stay readable.

## Readability rules

1. Units must read against the ground: a baked soft shadow under every unit and a value contrast of at least 30 %.
2. Player > elite > boss > normal enemy in visual weight; the player is never yellow.
3. Effects are additive and short (< 250 ms), so they never hide enemies.
4. UI: dark lacquer panels, gold borders, cinnabar buttons.

## Palette (current placeholders)

| Use       | Hex       |
| --------- | --------- |
| Grass     | `#86C86A` |
| Gold / UI | `#F2C230` |
| Cinnabar  | `#B8322A` |
| Lacquer   | `#22150E` |
| Shu green | `#2F8F5B` |
| XP blue   | `#3FA9F5` |

## Current art status

- **Real art:** 7 generals (Zhao Yun, Guan Yu, Zhang Fei, Liu Bei, Zhuge Liang, Ma Chao, Huang Zhong) and
  6 signature weapons, from the project's "Master Style V5 – Extreme SD 3D" set. They define the target
  style; new art must match their proportions, lighting and gold-trim detailing.
- **Enemies:** the Yellow Turban Soldier (`999_soldier`, saber composited into his hand) is real art, at 72 px
  versus 100 px for generals so the player stands out.
- **Still placeholders** (drawn in code at boot): Zealot, Armored Rebel, Zhang Jiao, effects, gems, ground.
  Next art priority: Zhang Jiao, then the Zealot and Armored Rebel in the soldier's style.
- Huang Zhong's Heavenly Falcon Bow is not made yet.
