# Game Design

## Pitch

Vampire Survivors-style horde survival in a bright, chibi, Chinese-fantasy Three Kingdoms world.
You only move; weapons fire on their own. Each run lasts 15 minutes and ends with a boss.
Runs unlock new generals.

## Core loop

```
Select general → Enter battlefield → Survive waves (auto attack) → Collect EXP gems
      ↑                                                                       ↓
Unlock content ← Rewards ← Defeat boss ← Level up → Choose 1 of 3 upgrades ←──┘
```

| Step             | Phase 1 status | Notes                                                                  |
| ---------------- | -------------- | ---------------------------------------------------------------------- |
| Character select | ✅             | 7 generals with portraits; unlock rules supported, unused for now      |
| Movement, camera | ✅             | WASD/arrows, floating joystick; camera follows with smoothing          |
| Waves            | ✅             | Wave windows are fractions of stage duration; HP ramps per minute      |
| Auto attack      | ✅             | `arc` (melee sweep) and `projectile` (piercing) weapon kinds           |
| EXP and level up | ✅             | Gems are magnetised inside pickup radius; level-up pauses the run      |
| Upgrades         | ✅             | New weapon / weapon level / passive / heal fallback                    |
| Hit feedback     | ✅             | Rising damage numbers (sim `enemyHit` event); HP bar over hurt enemies |
| Boss             | ✅             | Zhang Jiao spawns when the timer ends; killing him wins                |
| Victory/defeat   | ✅             | End screen with time, level, kills, unlocks                            |
| Pause/restart    | ✅             | Esc/P/button; auto-pause on tab hide or blur                           |
| Local save       | ✅             | IndexedDB: runs, kills, best time, bosses defeated, unlocks            |
| Weapon evolution | ⏳             | `WeaponDef.evolution` type defined; logic and data not built           |

## Generals

Only **Guan Yu**, **Zhao Yun**, **Liu Bei**, **Zhang Fei** and **Zhuge Liang** are offered right now: they have the hand-animated GIF art (idle, attack, effect). The other two stay fully defined and tested, but hidden (`READY` in `game-content/src/characters.ts`) until their art is redone. Unlock rules (`defeatBoss`, `totalKills`) still exist in code, ready for future generals.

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
  the signature weapons of Guan Yu, Zhao Yun, Liu Bei, Zhang Fei and Zhuge Liang; the rest return once their GIF effects exist. A weapon
  shows its owner's `effect.gif` whoever wields it, so Zhao Yun's spear picked up by Guan Yu still shows the spear thrust.
- **Passives** (max level 5): War Drum (might), Swift Horse (speed), Iron Armor, Jade Seal (max HP),
  Art of War (cooldown), Battle Banner (area), Ginseng (regen), Lodestone (pickup range).
- Three random valid choices per level. If nothing is left to upgrade, the only choice is Field Rations (heal).

## Stage 1: Yellow Turban Rebellion

- 15 minutes (`?duration=` overrides it for testing). Grassland and village.
- Enemies: Yellow Turban Soldier (basic), Zealot (fast, fragile), Armored Rebel (tanky elite,
  resists knockback). Boss: Zhang Jiao, Lord of Heaven.
- Planned but not yet built: **archers** (ranged, keep their distance), village and bamboo decor, terrain obstacles.

## Meta progression

`SaveData` stores total kills, run count, best time, bosses defeated, and unlocked generals.
Unlock rules are data (`defeatBoss`, `totalKills`). More rule types plug into `isCharacterUnlocked`.

## Tuning knobs (all in `packages/game-content`)

XP curve (`progression`), wave rates and windows, enemy HP/speed/damage, HP growth per minute,
weapon base stats and per-level deltas, passive amounts, and max weapons.

## Open questions

- Business model (premium, ads, or cosmetics) affects meta progression depth. Decide before Phase 2.
- Run length on mobile: 15 minutes may be long. Consider a 10-minute "skirmish" mode.
