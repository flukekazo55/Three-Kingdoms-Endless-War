# Roadmap

## Phase 1: Web prototype → vertical slice

**1a. Foundation (done)**
Monorepo, tooling, CI, docs, pure-TS simulation, Guan Yu, Yellow Turban stage, waves, auto attack,
EXP, level-up, boss, victory/defeat, pause/restart, local save, unlocks, debug overlay, unit and e2e tests.

**1b. Vertical slice (next)**: see backlog below.

**1c. Content pass**: Zhao Yun and Zhuge Liang playable, second stage, weapon evolutions, real art and audio.

## Phase 2: Android and iOS (Capacitor)

`apps/mobile` wraps `apps/web/dist`. Native lifecycle → `watchLifecycle`, haptics, safe-area checks on
devices, store builds, and performance tuning on low-end Android.

## Phase 3: Online services

NestJS + PostgreSQL: accounts, cloud save (a `StorageProvider` implementation), leaderboards, and
server-side run validation (the deterministic sim makes replays possible).

## Phase 4: Expansion

More stages and generals, recruitment, army summoning and formations, strategist skills, faction
bonuses, relationships, equipment, talents, achievements. Optional co-op multiplayer.

---

## Initial backlog (ordered)

| #   | Item                                                                                 | Size |
| --- | ------------------------------------------------------------------------------------ | ---- |
| 1   | Playtest-tune early waves: first enemies currently take ~10 s to arrive              | S    |
| 2   | Archer enemy: `ranged` behaviour + hostile projectiles                               | M    |
| 3   | Weapon evolution shipped: Guan Yu’s blade + Battle Banner → Azure Dragon Blade       | M    |
| 4   | Damage numbers and death puff (pooled, quality-gated)                                | S    |
| 5   | Boss mechanics for Zhang Jiao: telegraphed lightning AoE, summons                    | M    |
| 7   | Zhuge Liang: `chain` lightning weapon kind                                           | M    |
| 8   | Stage decor: village houses, bamboo, rocks (static images, culled)                   | M    |
| 9   | Art: Yellow Turban enemies + Zhang Jiao in the general art style; walk/attack frames | L    |
| 10  | Settings menu: mute, quality, joystick side                                          | S    |
| 11  | Render interpolation for high-refresh screens                                        | S    |
| 12  | Gamepad `InputSource`                                                                | S    |
| 13  | Measure on real mobile devices; record numbers in PERFORMANCE_GUIDE                  | S    |
| 14  | Achievements via `Simulation.events`                                                 | M    |
