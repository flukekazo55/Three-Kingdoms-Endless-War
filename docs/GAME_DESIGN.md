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
speed instead of extra swings. Ranged weapons aim at the nearest enemy in any direction.

## Upgrades

- **Weapons** (max 4 owned): only weapons not marked `offered: false` can be picked up. For now that is
  the signature weapons of Guan Yu, Zhao Yun, Liu Bei, Zhang Fei, Zhuge Liang, Huang Zhong and Ma Chao; the rest return once their GIF effects exist. A weapon
  shows its owner's `effect.gif` whoever wields it, so Zhao Yun's spear picked up by Guan Yu still shows the spear thrust.
- **Passives** (max level 5): War Drum (might), Swift Horse (speed), Iron Armor, Jade Seal (max HP),
  Art of War (cooldown), Battle Banner (area), Ginseng (regen), Lodestone (pickup range).
- Three random valid choices per level. If nothing is left to upgrade, the only choice is Field Rations (heal).

## Stage 1: Yellow Turban Rebellion

- Zhang Jiao spawns at 10 minutes (`?duration=` overrides this for testing). Wave starts scale with the timer. Grassland and village.
- Five inns (two-storey buildings with a gold gourd on the roof) stand across the field: one just north of spawn, the others far out in each direction. Scenery never grows over them. Walk into the glowing jade circle in front of one to restore 20 HP per second, on top of passive regeneration. Green sparks rise from the hero while healing. Healing stops when you leave. The circle is a truce: nothing can hurt the hero inside (enemy hits, slams and bolts), and the hero can't attack either (weapons, ultimate and the auto item are held; weapon cooldowns keep running, so they fire on the way out). Enemies crowd the edge waiting, and the stage timer continues.
- Enemies batter the inn while they crowd it: each inn has 800 HP (bar above the roof) and takes 3× the contact damage of every enemy within its circle. Holding one against a dense crowd lasts roughly 20 seconds. A broken inn collapses in dust, darkens and offers no truce and no healing until it rebuilds itself 30 seconds later at full HP.
- Enemies: Yellow Turban Soldier (basic), Zealot (fast, fragile), Armored Rebel (tanky elite,
  resists knockback). Boss: Zhang Jiao, Lord of Heaven (4000 HP). Two skills, data in `EnemyDef.skills`: a **slam** shockwave
  around him (35 damage, 150 px, every 3 s) and a **talisman volley**, a fan of 7 bolts aimed at you from up to
  1000 px away (18 damage each, every 2.2 s), so standing far off is not safe.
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

| General     | Signature                                | Ultimate                                                  | Evolution passive |
| ----------- | ---------------------------------------- | --------------------------------------------------------- | ----------------- |
| Guan Yu     | More weapon damage against nearby groups | Azure Dragon Judgment hits a wide circle                  | Battle Banner     |
| Zhang Fei   | Extra armor at half health or below      | Roar of Changban pushes enemies away and grants immunity  | Iron Armor        |
| Liu Bei     | Heals on kills                           | Peach Garden Oath heals and attracts XP gems              | Ginseng           |
| Zhao Yun    | Faster weapon recovery while moving      | Sevenfold Dragon Thrust deals heavy forward damage        | Swift Horse       |
| Zhuge Liang | Stronger weapon knockback                | Eight Gates Tempest scatters enemies and attracts XP gems | Art of War        |
| Ma Chao     | More weapon damage while moving          | White Lion Stampede sweeps forward and grants immunity    | Swift Horse       |
| Huang Zhong | More weapon damage while still           | Heavenly Falcon Volley hits a long forward fan            | War Drum          |

All defined generals are selectable.
