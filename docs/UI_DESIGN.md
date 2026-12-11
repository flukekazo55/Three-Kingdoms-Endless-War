# UI Design

Cute fantasy Chinese UI: rounded lacquer panels with gold trim and jade accents, soft and slightly glossy
materials, cloud-scroll ornaments. Bright, playful and above all **easy to read** mid-fight on a phone. The
look is original: no logos or assets copied from any game. Palette and general rules are in
[ART_DIRECTION.md](ART_DIRECTION.md). The UI is plain DOM (`@tks/game-ui`), so all of this is CSS plus a few
PNG ornaments.

## Design tokens

| Token         | Value                                                                                                                                                         | Use                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Lacquer       | `#22150E` at 88 % opacity                                                                                                                                     | Panel fill                                 |
| Lacquer light | `#3A2418`                                                                                                                                                     | Card fill, inner wells                     |
| Gold          | `#F2C230` to `#B8862A` gradient                                                                                                                               | Borders, titles, selected state            |
| Jade          | `#3CC99A` to `#1F8A66` gradient                                                                                                                               | EXP bar, confirm buttons, character accent |
| Cinnabar      | `#E04A3A` to `#B8322A` gradient                                                                                                                               | HP bar, primary/danger buttons             |
| Ivory text    | `#FFF6E0`                                                                                                                                                     | Body text                                  |
| Radius        | 26 px panels, 18 px buttons and cards, 14 px slots, 999 px bars                                                                                               |                                            |
| Border        | 3 px gold, plus a 1 px inner highlight `#FFE9A0` at 50 %                                                                                                      | The "polished trim" look                   |
| Depth (3D)    | Glossy cap (white highlight on the top half) over a thick coloured lip (`0 6px 0`, the button's own dark shade) and a soft drop shadow; bars are glossy tubes | Buttons, cards, panels, HUD                |
| Touch target  | ≥ 44 px                                                                                                                                                       | Every button                               |
| Font          | Rounded sans for numbers and body; brush-style display face for titles only                                                                                   |                                            |

**Ornaments:** cloud-scroll corner pieces (CSS borders, top corners), a knot motif at panel title
caps, and a faint repeating lattice pattern at 6 % opacity inside large panels. They stay decorative only:
they never sit under text.

## HUD (in battle)

```
┌───────────────────────────────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░  EXP (jade, full width) Lv 7│
│ ╭──╮ ███████████░░░░ 84/120          ╭──────╮      ╭──╮   │
│ │🙂│ HP (cinnabar)                    │ 09:42│      │II│   │
│ ╰──╯ ⚔3 🪭1 ◇2   ☠ 312               ╰──────╯      ╰──╯   │
│portrait  skill icons  kills         stage timer   pause   │
│                                                           │
│                       (play area)                         │
│  ◯ joystick (mobile, appears where the thumb lands)       │
└───────────────────────────────────────────────────────────┘
```

| Element       | Spec                                                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------------------------- |
| EXP bar       | Full width, 10 px (desktop) or 8 px (mobile), jade gradient with moving shine; level badge at the right end.                |
| Mini portrait | 48 px circle, gold ring, the character's face crop. It flashes red when hit.                                                |
| HP bar        | 160 px (desktop) or 120 px (mobile), cinnabar gradient with numbers inside, and a trailing white "damage ghost".            |
| Skill icons   | 32 px rounded squares, gold border, level pips underneath. Weapons on the first row, passives (◇) after them.               |
| Stage timer   | Gold-bordered pill, countdown in large digits. It turns cinnabar and pulses during the last 60 s and during the boss fight. |
| Pause button  | 44 px round, lacquer with a gold "II".                                                                                      |
| Kill counter  | Small skull icon plus a number, ivory.                                                                                      |

Rules: the HUD sits in the top 15 % of the screen, respects safe-area insets and never takes pointer events
except on buttons. Nothing in the HUD animates faster than 1 Hz except the damage flash.

## Panels

All panels share a single frame: a lacquer fill, a gold border, cloud corners, a title on a jade ribbon, and
a sticky action row at the bottom.

### Level-up selection

- Title "Level Up!" on the ribbon, with a soft gold burst behind the panel. The game is paused.
- Three cards (stacked on mobile, side by side on desktop), each showing: a 56 px icon, a name, a **NEW** or
  **Lv 2 → 3** tag, and one line of effect text with the numbers highlighted in gold.
- Weapon cards have a jade rim and passive cards an ivory rim. Keyboard 1/2/3 selects a card.

### Reward popup

- A small centred panel that pops in (scale 0.8 → 1, 200 ms).
- It shows the reward icon in a glowing circle, its name and a "+N" amount, with one **Collect** button.
- It is used for chests, boss drops and the run-end summary (time survived, kills, gold, new best).

### Character selection (main menu)

- A grid of character cards (150 px, three per row on mobile) showing portrait, name and title. The selected
  card gets a gold border and lifts slightly.
- A detail strip shows the larger portrait, the signature weapon icon, a role tag (Warrior, Lancer, Archer,
  Strategist) and base stats as small bars (HP, speed, might).
- The primary **Start** button (jade) is sticky at the bottom.

### Inventory (pause screen)

- Two rows of slots, with weapons (6 slots) above passives (6 slots). Each slot is 48 px with level pips; tap
  a slot to show its description in the panel footer.
- Run stats are shown alongside: level, kills, time.
- Music and Effects volume sliders (0–100 %, steps of 5): they apply live while dragging (Effects plays a sample
  blip so the level can be heard while paused) and are saved in the save data (`musicVolume`, `sfxVolume`) when
  released, so they carry over to the next session.
- Buttons: Resume (jade), Restart, Main Menu.

## Motion

Springy ease (slight overshoot), 150–400 ms. Buttons rise on hover and sink onto their lip on press; cards hop up and tilt a little on hover; panels bounce in. Never loop a `transform` on a button: e2e clicks wait for it to stand still. Honour
`prefers-reduced-motion`: no shine, burst or pulse.

## Status against the current build

**Built** (`packages/game-ui/src/styles.ts`, `game-ui.ts`; icons are resolved in `game-engine/src/ui-model.ts`):

- Design tokens, lattice panels, CSS cloud-scroll corners, the jade title ribbon, chunky buttons and `prefers-reduced-motion`.
- HUD: EXP bar with shine, a portrait with a level badge and hurt flash, an HP bar with a damage ghost, skill
  slots, the kill counter, a timer that turns urgent and a round pause button.
- Level-up cards with an icon, a NEW / Lv tag and gold numbers. Passives use one-character glyphs until they have art.
- Pause screen with the inventory grid (6 + 6 slots) and run stats.
- The run-end screen styled as the reward popup.
- Character select with a role tag and stat bars.
- A loading screen while boot loads the art: the cover art (`game-assets/assets/ui/cover.jpg`, 1672×941, with the logo painted in) and a gold progress bar.
- A title screen showing the same cover art full screen with "Tap to Begin". Portrait screens letterbox it over a blurred copy so the logo and heroes stay in frame. Without `cover.jpg` it falls back to the key visual with the game logo (`game-assets/assets/ui/logo.png`, 1200 px wide, palette PNG ~200 KB, drawn as a DOM `<img>` and not loaded as a texture). Without the file it falls back to a text wordmark.

**Not built:**

- chest rewards (no chests in the game yet),
- per-weapon damage stats (the sim doesn't track them),
- a knot ornament,
- a brush-style title web font (system fonts only, so the game works offline).

## Concept prompt

> Original cute fantasy MMORPG game UI kit for an ancient Chinese chibi action game: rounded dark lacquer
> panels with polished gold trim and jade accents, cloud-scroll corner ornaments, cinnabar HP bar, jade EXP
> bar, round character portrait frame, square skill icon slots with gold borders, pill-shaped stage timer,
> round pause button, level-up card selection panel, reward popup, inventory grid, character selection
> cards, soft glossy toy-like materials, bright playful colours, clean readable layout, mobile friendly,
> flat background. Original design, no logos.

Add the shared negative prompt from [ART_DIRECTION.md](ART_DIRECTION.md#negative-prompt).
