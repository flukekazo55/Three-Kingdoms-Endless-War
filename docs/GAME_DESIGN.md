# Game Design

## Pitch

Vampire Survivors-style horde survival in a bright, chibi, Chinese-fantasy Three Kingdoms world.
You only move; weapons fire on their own. The first stage spawns its boss at 10 minutes. The run ends when you defeat the boss or die.
Runs unlock new generals.

## Core loop

```
Select general → Enter battlefield → Survive waves (auto attack) → Collect EXP gems
      ↑                                                                       ↓
Unlock content ← Rewards ← Defeat boss ← Level up → Choose 1 of 3 upgrades ←──┘
```

| Step             | Phase 1 status | Notes                                                                                              |
| ---------------- | -------------- | -------------------------------------------------------------------------------------------------- |
| Character select | ✅             | 7 selectable generals                                                                              |
| Movement, camera | ✅             | WASD/arrows, floating joystick; camera follows with smoothing                                      |
| Waves            | ✅             | Wave windows are fractions of stage duration; HP ramps per minute                                  |
| Auto attack      | ✅             | `arc` (melee sweep) and `projectile` (piercing) weapon kinds                                       |
| EXP and level up | ✅             | Gems are magnetised inside pickup radius; level-up pauses the run                                  |
| Upgrades         | ✅             | New weapon / weapon level / passive / heal fallback                                                |
| Hit feedback     | ✅             | Rising damage numbers (sim `enemyHit` event); HP bar over hurt enemies                             |
| Boss             | ✅             | Zhang Jiao spawns when the timer ends; killing him wins. Skills: slam + long-range talisman volley |
| Victory/defeat   | ✅             | End screen with time, level, kills, unlocks                                                        |
| Pause/restart    | ✅             | Esc/P/button; auto-pause on tab hide or blur                                                       |
| Local save       | ✅             | IndexedDB: runs, kills, best time, bosses defeated, unlocks                                        |
| Weapon evolution | ✅             | Max-level weapon plus a matching passive upgrades the weapon in place                              |
| Combat abilities | ✅             | Character signatures, manual ultimates, and an automatic Smoke Bomb                                |

## Generals

All seven generals (**Guan Yu**, **Zhao Yun**, **Liu Bei**, **Zhang Fei**, **Zhuge Liang**, **Huang Zhong**, **Ma Chao**) are offered: each has the hand-animated GIF art (idle, attack, effect, evolved and ultimate). A general without that art stays hidden through `READY` in `game-content/src/characters.ts`. Unlock rules (`defeatBoss`, `totalKills`) still exist in code, ready for future generals.

| General     | Role       | Weapon                       | Attack                                                        |
| ----------- | ---------- | ---------------------------- | ------------------------------------------------------------- |
| Guan Yu     | Warrior    | Green Dragon Crescent Blade  | 360° spin, balanced area damage; high HP and armour           |
| Zhang Fei   | Warrior    | Serpent Spear                | 360° spin, slow but heavy, huge knockback; tankiest           |
| Liu Bei     | Warrior    | Imperial Phoenix Twin Swords | 360° spin, fast and small radius; regen, wide pickup          |
| Ma Chao     | Lancer     | White Lion Spear             | 360° spin with the longest reach; fast mover                  |
| Zhao Yun    | Lancer     | Silver Dragon Spear          | Piercing thrusts at the nearest enemy (`projectile`); fastest |
| Huang Zhong | Archer     | Heavenly Falcon Bow          | Strong piercing arrows at the nearest enemy; fragile          |
| Zhuge Liang | Strategist | Celestial White Feather Fan  | Knockback wind gusts; lightning and formations later          |

Melee (`arc`) weapons all hit a full **360°** around the general, so their level-ups add damage, reach and
speed instead of extra swings. Ma Chao has the longest starting sweep at 142 px, then Guan Yu at 129 px,
Zhang Fei at 116 px, and Liu Bei at 108 px with the shortest cooldown. Ranged weapons aim at the nearest
enemy within their own flight range. Zhao Yun's spear travels about 347 px, Zhuge Liang's gust 366 px,
and Huang Zhong's arrow 594 px before upgrades.

## Upgrades

- **Weapons** (max 4 owned): only weapons not marked `offered: false` can be picked up. For now that is
  the signature weapons of Guan Yu, Zhao Yun, Liu Bei, Zhang Fei, Zhuge Liang, Huang Zhong and Ma Chao; the rest return once their GIF effects exist. A weapon
  shows its owner's `effect.gif` whoever wields it, so Zhao Yun's spear picked up by Guan Yu still shows the spear thrust.
- **Passives** (max level 5): War Drum (might), Swift Horse (speed), Iron Armor, Jade Seal (max HP),
  Art of War (cooldown), Battle Banner (area), Ginseng (regen), Lodestone (pickup range).
- Three random valid choices per level. If nothing is left to upgrade, the only choice is Field Rations (heal).
- The first upgrade costs 5 XP, with a gentler curve for later levels. Armored Rebels drop 6 XP.
  Starting pickup radii are 150–170 px, enough to pull in most close-range kills while leaving distant gems to collect.
  Swift Horse adds 12 px/s of movement speed and Lodestone adds 20 px of pickup radius per level.

## Stage 1: Yellow Turban Rebellion

- Zhang Jiao spawns at 10 minutes (`?duration=` overrides this for testing). Wave starts scale with the timer. Grassland and village.
- Five inns (two-storey buildings with a gold gourd on the roof) stand across the field: one just north of spawn, the others far out in each direction. Scenery never grows over them. Walk into the glowing jade circle in front of one to restore 20 HP per second, on top of passive regeneration. Green sparks rise from the hero while healing. Healing stops when you leave. The circle is a truce: nothing can hurt the hero inside (enemy hits, slams and bolts), and the hero can't attack either (weapons, ultimate and the auto item are held; weapon cooldowns keep running, so they fire on the way out). Enemies crowd the edge waiting, and the stage timer continues.
- Enemies batter the inn while they crowd it: each inn has 800 HP (bar above the roof) and takes 3× the contact damage of every enemy within its circle. Holding one against a dense crowd lasts roughly 20 seconds. A broken inn collapses in dust, darkens and offers no truce and no healing until it rebuilds itself 30 seconds later at full HP.
- Enemies: Yellow Turban Soldier (basic), Zealot (fast, fragile), Armored Rebel (tanky elite,
  resists knockback). Zhang Jiao, Lord of Heaven, spawns with about 7,480 HP at 10 minutes, including
  the stage's HP growth. His `EnemyDef.skills` define a **slam** (35 damage, 150 px, every 3 s) and a
  **talisman volley** (7 bolts aimed at you from up to 1000 px, 18 damage each, every 2.2 s).
- Planned but not yet built: **archers** (ranged, keep their distance), village and bamboo decor, terrain obstacles.

## Meta progression

`SaveData` stores total kills, run count, best time, bosses defeated, and unlocked generals.
Unlock rules are data (`defeatBoss`, `totalKills`). More rule types plug into `isCharacterUnlocked`.

## Tuning knobs (all in `packages/game-content`)

XP curve (`progression`), wave rates and windows, enemy HP/speed/damage, HP growth per minute,
weapon base stats and per-level deltas, passive amounts, and max weapons.

## Open questions

- Business model (premium, ads, or cosmetics) affects meta progression depth. Decide before Phase 2.

## Weapon evolutions and combat abilities

- An owned weapon evolves as soon as it reaches level 8 and its matching passive is owned at any level. Either upgrade order works. The evolved weapon replaces the original in its slot and keeps its remaining attack cooldown. Upgrade cards and weapon tooltips show the recipe.
- Every general has a signature passive and an ultimate that starts ready. Press Space or tap the ability button. Forward ultimates aim in the last movement direction. Timers advance only during active combat. The ultimate's ultimate.gif is drawn exactly the size of what it hits (its edge is the hit edge), and the hero is always drawn on top of every effect so he stays visible.
- The Smoke Bomb automatically pushes enemies back and grants two seconds of contact-damage immunity when at least eight enemies are within 145 px. It recharges in 45 seconds and its status appears in the HUD.

| General     | Move (px/s) | Signature                                | Ultimate range and effect                                            | Evolution passive |
| ----------- | ----------- | ---------------------------------------- | -------------------------------------------------------------------- | ----------------- |
| Guan Yu     | 168         | More weapon damage against nearby groups | Azure Dragon Judgment · 245 px circle with heavy damage              | Battle Banner     |
| Zhang Fei   | 158         | Extra armor at half health or below      | Roar of Changban · 225 px circle with knockback and 4 s of immunity  | Iron Armor        |
| Liu Bei     | 172         | Heals on kills                           | Peach Garden Oath · 205 px circle with healing and gem pull          | Ginseng           |
| Zhao Yun    | 184         | Faster weapon recovery while moving      | Sevenfold Dragon Thrust · 340 px forward arc (68°)                   | Swift Horse       |
| Zhuge Liang | 162         | Stronger weapon knockback                | Eight Gates Tempest · 280 px circle with knockback and gem pull      | Art of War        |
| Ma Chao     | 181         | More weapon damage while moving          | White Lion Stampede · 285 px forward arc (132°) with 2 s of immunity | Swift Horse       |
| Huang Zhong | 164         | More weapon damage while still           | Heavenly Falcon Volley · 410 px forward arc (72°)                    | War Drum          |

All defined generals are selectable.
